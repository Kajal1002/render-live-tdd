import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import {
  updateUploadStatus,
  saveExtractedData,
  getOcrCache,
  setOcrCache,
  getExtractionCache,
  setExtractionCache,
} from '@/lib/db/storage-db';
import { ParsedDocumentText, AIDocumentExtractionResponse } from '@/lib/ai-extraction-types';
import { extractStrictlyFromDocument, parseDocAndLocation, cleanRefNumber, cleanDateVal, normalizeCadText } from '@/lib/strict-extractor';
import { formatPdfTextItemsIntoLines } from '@/lib/document-parser';
import { extractImagesFromPdfPage } from '@/lib/pdf-image-extractor';

export const maxDuration = 300;

const CANDIDATE_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
];

async function callGeminiApi(
  geminiKey: string,
  payload: any,
  preferredModel?: string
): Promise<{ ok: boolean; data?: any; modelUsed?: string; error?: string }> {
  const modelsToTry = preferredModel
    ? [preferredModel, ...CANDIDATE_MODELS.filter((m) => m !== preferredModel)]
    : CANDIDATE_MODELS;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(90000),
          }
        );

        if (resp.ok) {
          const data = await resp.json();
          return { ok: true, data, modelUsed: `Google Gemini (${model})` };
        }

        const errJson = await resp.json().catch(() => ({}));
        // If 503 or 429, retry after backoff
        if (resp.status === 503 || resp.status === 429) {
          if (attempt === 1) {
            await new Promise((r) => setTimeout(r, 1500));
            continue;
          }
        }
      } catch (err: any) {
        if (attempt === 1) {
          await new Promise((r) => setTimeout(r, 1000));
          continue;
        }
      }
    }
  }

  return { ok: false, error: 'All Gemini candidate models returned errors or high demand' };
}

// Multimodal OCR helper for scanned PDFs & architectural drawings with SQLite disk caching
async function runGeminiMultimodalOcr(
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string,
  geminiKey: string
): Promise<string | null> {
  // Cap at 15 MB for inline transfer
  if (fileBuffer.length > 15 * 1024 * 1024) return null;

  // 1. Check OCR Cache by SHA-256 hash
  const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  const cached = getOcrCache(fileHash);
  if (cached && cached.trim().length > 30) {
    console.log(`[OCR Cache Hit] ${fileName} (${Math.round(fileBuffer.length / 1024)} KB)`);
    return cached;
  }

  try {
    const prompt = `You are a Technical Due Diligence engineering document OCR specialist. 
Read the provided document image/PDF "${fileName}" and transcribe all text, numbers, dates, references, equipment schedules, contract values, stamp details, and area dimensions verbatim.
If this is an architectural drawing, blueprint, layout plan, or area schedule, transcribe the complete title block, area schedule table (with all floor levels, usage descriptions, BUA / FAR areas, and leasable areas), dimensions, notes, and North compass heading verbatim. Keep tables formatted line-by-line with exact floor names and numbers. Return comprehensive structured text.`;

    const res = await callGeminiApi(
      geminiKey,
      {
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType, data: fileBuffer.toString('base64') } },
            ],
          },
        ],
      },
      'gemini-3.1-flash-lite'
    );

    if (res.ok && res.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const ocrText = res.data.candidates[0].content.parts[0].text;
      setOcrCache(fileHash, fileName, ocrText);
      return ocrText;
    }
  } catch (ocrErr) {
    console.warn(`[OCR] Failed for ${fileName}:`, ocrErr);
  }
  return null;
}

async function parseSingleFileOnDisk(
  filePath: string,
  fileName: string,
  geminiKey?: string
): Promise<ParsedDocumentText | null> {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  if (!fs.existsSync(filePath)) return null;
  const fileBuffer = fs.readFileSync(filePath);

  if (ext === 'pdf') {
    try {
      const { PDFParse } = (await import('pdf-parse')) as any;
      const parser = new PDFParse({ data: new Uint8Array(fileBuffer) });
      await parser.load();
      const pdfData = await parser.getText();

      let fullStructured = '';
      let totalWordCount = 0;
      const pages: Array<{ pageNumber: number | string; text: string; items?: any[]; images?: any[] }> = [];

      if (parser.doc && typeof parser.doc.numPages === 'number') {
        const totalP = parser.doc.numPages;
        for (let i = 1; i <= Math.min(totalP, 60); i++) {
          try {
            const page = await parser.doc.getPage(i);
            const textContent = await page.getTextContent();
            const rawLineText = formatPdfTextItemsIntoLines(textContent.items || []);
            let pageText = normalizeCadText(rawLineText);
            const pageImages = await extractImagesFromPdfPage(page, i, fileName, pageText);

            // Check if page has embedded images of area schedules, floor-wise statements, or leasable area tables
            const isTableSummaryPage =
              /(?:leasable\s*area\s*table|area\s*statement|floor\s*wise\s*areas|schedule\s*of\s*areas|table\s*is\s*shown|area\s*details|area\s*analysis|carpet\s*area\s*analysis|sale\s*area)/i.test(pageText);
            const isFloorPlanSheet =
              /^\s*(?:\d+(?:st|nd|rd|th)\s*Floor\s*Plan|Plan\s*Architecture|Fa[çc]ade)/im.test(pageText);
            const isAreaOrSchedulePage = pageImages.length > 0 && isTableSummaryPage && !isFloorPlanSheet;

            if (geminiKey && isAreaOrSchedulePage) {
              for (const imgInfo of pageImages) {
                try {
                  const imgDiskPath = path.join(process.cwd(), 'public', imgInfo.url.replace(/^\//, ''));
                  if (fs.existsSync(imgDiskPath)) {
                    const imgBuf = fs.readFileSync(imgDiskPath);
                    if (imgBuf.length > 5000 && imgBuf.length < 15 * 1024 * 1024) {
                      console.log(`[OCR Table Image] Transcribing embedded table/schedule image on Page ${i}: ${imgInfo.url}`);
                      const ocrText = await runGeminiMultimodalOcr(imgBuf, 'image/png', `${fileName}_p${i}_table.png`, geminiKey);
                      if (ocrText && ocrText.trim().length > 30) {
                        pageText += `\n\n=== [EMBEDDED TABLE / SCHEDULE OCR (Page ${i})] ===\n${ocrText}\n`;
                      }
                    }
                  }
                } catch (ocrErr) {
                  console.warn(`[OCR Table Image Error] Page ${i}:`, ocrErr);
                }
              }
            }

            const words = pageText ? pageText.split(/\s+/).length : 0;
            totalWordCount += words;
            pages.push({
              pageNumber: `${fileName} (Page ${i})`,
              text: pageText,
              items: (textContent.items || []).map((it: any) => ({
                str: it.str || '',
                x: Math.round(it.transform ? it.transform[4] : 0),
                y: Math.round(it.transform ? it.transform[5] : 0),
              })),
              images: pageImages,
            });
            fullStructured += `\n=== FILE: ${fileName} | PAGE ${i} ===\n${pageText}\n`;
          } catch {}
        }
      }

      if (pages.length === 0) {
        const pageList = Array.isArray(pdfData.pages) ? pdfData.pages : [];
        if (pageList.length > 0) {
          for (let i = 0; i < Math.min(pageList.length, 60); i++) {
            const p = pageList[i];
            const pageNum = i + 1;
            const pageText = (p.text || '').replace(/\s+/g, ' ').trim();
            const words = pageText ? pageText.split(/\s+/).length : 0;
            totalWordCount += words;
            pages.push({ pageNumber: `${fileName} (Page ${pageNum})`, text: pageText });
            fullStructured += `\n=== FILE: ${fileName} | PAGE ${pageNum} ===\n${pageText}\n`;
          }
        } else if (pdfData.text) {
          const full = (pdfData.text || '').replace(/\s+/g, ' ').trim();
          totalWordCount = full ? full.split(/\s+/).length : 0;
          pages.push({ pageNumber: `${fileName} (Page 1)`, text: full });
          fullStructured = `\n=== FILE: ${fileName} | PAGE 1 ===\n${full}\n`;
        }
      }

      if (typeof parser.destroy === 'function') {
        try {
          await parser.destroy();
        } catch {}
      }

      // If PDF has no/very few digital words (scanned image PDF), use multimodal OCR on technical evidence documents
      const isRelevantForOcr =
        /amc|wo|work|approval|sanction|noc|letter|certificate|order|cto|area|statement|fire|lift|kone|cumins|cummins|stp|transformer|chiller|jci|chemcure|srp|kalinga|duties|challan|receipt|tax|stability|demand|charges|safety/i.test(
          fileName
        );

      if (totalWordCount < 30 && geminiKey && fileBuffer.length <= 8 * 1024 * 1024 && isRelevantForOcr) {
        console.log(`[OCR Triggered] Extracting scanned document: ${fileName} (${Math.round(fileBuffer.length / 1024)} KB)`);
        const ocrText = await runGeminiMultimodalOcr(fileBuffer, 'application/pdf', fileName, geminiKey);
        if (ocrText && ocrText.trim().length > 50) {
          const cleanOcr = ocrText.replace(/\s+/g, ' ').trim();
          const words = cleanOcr.split(/\s+/).length;
          pages.length = 0;
          pages.push({ pageNumber: `${fileName} (OCR Scanned)`, text: cleanOcr });
          return {
            filename: fileName,
            fileType: 'Scanned PDF (OCR Processed)',
            totalPagesOrSheets: 1,
            totalWords: words,
            structuredText: `\n=== FILE: ${fileName} [SCANNED PDF OCR] ===\n${cleanOcr}\n`,
            pages,
            rawPreview: cleanOcr.substring(0, 500),
          };
        }
      }

      return {
        filename: fileName,
        fileType: 'PDF Document',
        totalPagesOrSheets: pdfData.total || pages.length,
        totalWords: totalWordCount,
        structuredText: fullStructured.trim(),
        pages,
        rawPreview: pages[0]?.text?.substring(0, 500) || '',
      };
    } catch (pdfErr) {
      console.warn(`Failed to parse PDF ${fileName}:`, pdfErr);
      return null;
    }
  } else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
    const XLSX = await import('xlsx');
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const pages: Array<{ pageNumber: number | string; text: string }> = [];
    let fullStructured = '';
    let totalWords = 0;

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) continue;
      const csvData = XLSX.utils.sheet_to_csv(sheet);
      if (!csvData || !csvData.trim()) continue;
      const range = sheet['!ref'] || 'A1';
      totalWords += csvData.split(/\s+/).length;
      pages.push({ pageNumber: `${fileName} (Sheet: ${sheetName})`, text: csvData });
      fullStructured += `\n=== FILE: ${fileName} | SHEET: ${sheetName} (Cells: ${range}) ===\n${csvData}\n`;
    }

    return {
      filename: fileName,
      fileType: 'Excel Spreadsheet',
      totalPagesOrSheets: workbook.SheetNames.length,
      totalWords,
      structuredText: fullStructured.trim(),
      pages,
      rawPreview: pages[0]?.text?.substring(0, 500) || '',
    };
  } else if (ext === 'docx' || ext === 'doc') {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    const rawText = result.value || '';
    return {
      filename: fileName,
      fileType: 'Word Document (.docx)',
      totalPagesOrSheets: 1,
      totalWords: rawText.split(/\s+/).length,
      structuredText: `=== FILE: ${fileName} ===\n${rawText}`,
      pages: [{ pageNumber: `${fileName} (Doc)`, text: rawText }],
      rawPreview: rawText.substring(0, 500),
    };
  } else if (ext === 'jpg' || ext === 'jpeg' || ext === 'png' || ext === 'webp') {
    const cleanImgName = fileName.replace(/[^a-zA-Z0-9_.-]/g, '_').toLowerCase();
    const outDir = path.join(process.cwd(), 'public', 'uploads', 'observation-photos');
    if (!fs.existsSync(outDir)) {
      try {
        fs.mkdirSync(outDir, { recursive: true });
      } catch {}
    }
    const publicImgPath = path.join(outDir, cleanImgName);
    if (!fs.existsSync(publicImgPath)) {
      try {
        fs.writeFileSync(publicImgPath, fileBuffer);
      } catch {}
    }
    const photoUrl = `/uploads/observation-photos/${cleanImgName}`;

    // Run Gemini Vision OCR on any uploaded image (<12MB) to extract scope, tables, approvals, or document text
    if (geminiKey && fileBuffer.length < 12 * 1024 * 1024) {
      const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      const ocrText = await runGeminiMultimodalOcr(fileBuffer, mime, fileName, geminiKey);
      if (ocrText && ocrText.trim().length > 30) {
        const clean = ocrText.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
        return {
          filename: fileName,
          fileType: 'Document / Scope Image (OCR)',
          totalPagesOrSheets: 1,
          totalWords: clean.split(/\s+/).length,
          structuredText: `=== FILE: ${fileName} [IMAGE OCR] ===\n${clean}`,
          pages: [{ pageNumber: `${fileName} (Image OCR)`, text: clean, images: [{ id: fileName, url: photoUrl }] }],
          rawPreview: clean.substring(0, 500),
        };
      }
    }

    // Photographic inspection evidence image
    const obsCaption = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').trim();
    return {
      filename: fileName,
      fileType: 'Inspection Photographic Evidence',
      totalPagesOrSheets: 1,
      totalWords: 10,
      structuredText: `=== PHOTO: ${fileName} ===\nOBSERVATIONS - GENERAL : ${obsCaption}\n1. ${obsCaption}\n`,
      pages: [{
        pageNumber: `${fileName} (Photo)`,
        text: `OBSERVATIONS - GENERAL : ${obsCaption}\n1. ${obsCaption}`,
        images: [{ id: fileName, url: photoUrl }]
      }],
      rawPreview: obsCaption,
    };
  } else if (ext === 'txt' || ext === 'json') {
    const text = fileBuffer.toString('utf-8');
    return {
      filename: fileName,
      fileType: 'Text Document',
      totalPagesOrSheets: 1,
      totalWords: text.split(/\s+/).length,
      structuredText: `=== FILE: ${fileName} ===\n${text}`,
      pages: [{ pageNumber: `${fileName} (Text)`, text }],
      rawPreview: text.substring(0, 500),
    };
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { uploadId, filePath, fileName, filePaths, folderName } = body as {
      uploadId: string;
      filePath?: string;
      fileName?: string;
      filePaths?: Array<{ filePath: string; fileName: string }>;
      folderName?: string;
    };

    if (!uploadId || (!filePath && (!filePaths || filePaths.length === 0))) {
      return NextResponse.json(
        { error: 'uploadId and filePath (or filePaths) are required' },
        { status: 400 }
      );
    }

    updateUploadStatus(uploadId, 'processing');
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    let parsedDoc: ParsedDocumentText;

    if (filePaths && filePaths.length > 0) {
      // MULTI-FILE FOLDER MODE
      // Exclude external benchmarks / generic legal acts that contaminate the target asset
      const filteredItems = filePaths.filter((item) => {
        const lower = item.fileName.toLowerCase();
        // Skip Select Citywalk Delhi benchmark report (an entirely different asset in Delhi)
        if (lower.includes('select citywalk') || lower.includes('select_citywalk')) return false;
        // Skip pure statutory legal acts that lack site-specific numbers
        if (lower.includes('rpwdact2016') || lower.includes('rpwd_act_2016')) return false;
        return true;
      });

      // Prioritize primary technical evidence:
      // Priority 1: Approvals, Sanctions, Fire NOCs, Completion Certificates, Pollution CTOs
      // Priority 2: Architectural Blueprints, Area Statements, Contour Surveys
      // Priority 3: Equipment AMCs (KONE, Cummins, Shiva HT, JCI Chiller, Chemicure STP/RO, SRP Fire)
      // Priority 4: Snag lists & Checklists
      const sortedItems = [...filteredItems].sort((a, b) => {
        const score = (name: string) => {
          const l = name.toLowerCase();
          if (l.includes('completion certificate') || l.includes('sactioned') || l.includes('sanction')) return 100;
          if (l.includes('fire') || l.includes('pollution') || l.includes('consent to operate')) return 95;
          if (l.includes('kone') || l.includes('cumins') || l.includes('cummins') || l.includes('shiva') || l.includes('jci') || l.includes('chemcure') || l.includes('srp')) return 90;
          if (l.includes('roots') || l.includes('tst') || l.includes('work order') || l.includes('wo') || l.includes('amc')) return 85;
          if (l.includes('municipal') || l.includes('nagar nigam') || l.includes('tax bill') || l.includes('demand letter')) return 80;
          if (l.includes('area statement') || l.includes('floor plan') || l.includes('site plan')) return 75;
          if (l.includes('checklist') || l.includes('snag')) return 60;
          if (l.includes('green belt order')) return 20; // lower court petition priority so it doesn't crowd out technical specs
          return 50;
        };
        const diff = score(b.fileName) - score(a.fileName);
        if (diff !== 0) return diff;
        return a.fileName.localeCompare(b.fileName);
      });

      let combinedStructuredText = '';
      let combinedPages: Array<{ pageNumber: number | string; text: string }> = [];
      let totalWordCount = 0;
      let totalDocsProcessed = 0;

      // Parse with concurrency 4 to accelerate OCR and file loading
      const concurrency = 4;
      for (let i = 0; i < sortedItems.length; i += concurrency) {
        const batch = sortedItems.slice(i, i + concurrency);
        const batchResults = await Promise.all(
          batch.map(async (item) => {
            try {
              return await parseSingleFileOnDisk(item.filePath, item.fileName, geminiKey);
            } catch (itemErr) {
              console.warn(`Could not parse ${item.fileName}:`, itemErr);
              return null;
            }
          })
        );

        for (const docRes of batchResults) {
          if (docRes && docRes.structuredText.trim().length > 0) {
            combinedStructuredText += `\n\n${docRes.structuredText}`;
            combinedPages.push(...docRes.pages);
            totalWordCount += docRes.totalWords;
            totalDocsProcessed++;
          }
        }
      }

      if (totalDocsProcessed === 0) {
        return NextResponse.json(
          { error: 'No readable documents (PDF, Word, Excel, CSV, Image Blueprints) could be parsed from the folder.' },
          { status: 400 }
        );
      }

      parsedDoc = {
        filename: folderName || `Folder Package (${totalDocsProcessed} docs)`,
        fileType: `Folder Archive (${totalDocsProcessed} audit documents)`,
        totalPagesOrSheets: combinedPages.length,
        totalWords: totalWordCount,
        structuredText: combinedStructuredText.trim(),
        pages: combinedPages,
        rawPreview: combinedPages[0]?.text?.substring(0, 500) || '',
      };
    } else {
      // SINGLE FILE MODE
      const singleRes = await parseSingleFileOnDisk(filePath!, fileName || 'document', geminiKey);
      if (!singleRes) {
        return NextResponse.json(
          { error: `Could not parse file: ${fileName}` },
          { status: 400 }
        );
      }
      parsedDoc = singleRes;
    }

    // 0. Check extraction cache by content hash for 100% deterministic, instant results
    const contentHash = crypto
      .createHash('sha256')
      .update(parsedDoc.structuredText)
      .digest('hex');

    const cachedExtraction = getExtractionCache(contentHash);
    if (cachedExtraction) {
      const cachedFloors = cachedExtraction.extractedReportPartial?.property?.floorRecords;
      const isStaleFloorCache =
        Array.isArray(cachedFloors) &&
        cachedFloors.length > 0 &&
        cachedFloors.every((f: any) => !f.approvedAreaSqFt);

      if (!isStaleFloorCache) {
        console.log(`[Extraction Cache Hit] ${parsedDoc.filename} (${contentHash.substring(0, 10)})`);
        saveExtractedData(
          uploadId,
          cachedExtraction.extractedReportPartial,
          cachedExtraction.evidenceList,
          cachedExtraction.conflicts,
          cachedExtraction.missingFields
        );
        return NextResponse.json(cachedExtraction);
      }
    }

    // Call Gemini AI Extraction with Comprehensive Multi-Step Schema
    let extractionResult: AIDocumentExtractionResponse;

    if (geminiKey) {
      try {
        const promptText = `You are a premier Commercial Real Estate Technical Due Diligence (TDD) Director & Senior Chartered Engineer.
You are auditing an engineering dossier for a commercial real estate property asset.

CRITICAL NON-FABRICATION CONSTRAINTS & ALTERNATIVE KEYWORDS RECOGNITION:
1. Extract factual property names, client names, numbers, dates, equipment ratings, statutory approvals, vendor contracts, area calculations, and defect snags found in the uploaded text.
2. ZERO-FABRICATION RULE: NEVER invent, fake, extrapolate, or guess any measurements, missing numbers, defect findings, cost figures, or compliance reference numbers. If a field or category is NOT mentioned or is unclear in the text, you MUST leave it null or omit it, or write "Not Available". DO NOT insert placeholder or dummy text.
3. RECOGNIZE ALTERNATIVE KEYWORDS AND SYNONYMS:
   Documents may use alternative industry, statutory, or regional terms. You MUST recognize these synonyms and record the exact matched keyword in evidenceList.matchedKeyword:
   - Built-up Area (CRITICAL PRIORITY RULE):
     * Priority 1 (Primary): "BUA", "Total BUA", "Built-up Area", "Plinth Area", "Covered Area", "Total Covered Area", "Constructed Area", "FSI Area", "Gross Floor Area (GFA)", "Super Built-up Area (SBUA)". (If in Sq. M., convert to Sq. Ft. via * 10.7639).
     * Priority 2 (Next Priority): If the document does not have Total BUA, give "BUA (FAR only)" / "BUA (FAR)" / "Built-up Area (FAR only)" / "FAR BUA" / "FAR Area" the next priority and extract as builtUpAreaSqFt. In evidenceList cite matchedKeyword as "BUA (FAR only)".
     * DO NOT flag BUA (FAR only) as a conflict against Total BUA when both are present.
   - Plot Area: "Plot Area", "Site Area", "Land Area", "Total Land", "Ground Area", "Survey Area", "Site Extent", "भूखंड क्षेत्रफल".
   - Carpet Area: "Carpet Area", "Net Usable Area", "Leasable Area (GLA)", "Saleable Area".
   - Building Height: "Building Height", "Total Height", "Structure Height", "Overall Height", "Ridge Height", "Clear Height", "Apex Height", "भवन की ऊंचाई".
   - Floor Configuration: "Floor Configuration", "Number of Floors", "Floors Schedule", "Storeys", "Basement + Ground + Floors".
   - Parking Capacity: "Parking Capacity", "ECS (Equivalent Car Spaces)", "Car Parks", "Four Wheeler Parking".
   - Electrical Load: "Contract Demand", "Sanctioned Load", "Connected Load", "HT Power Sanction".
   - Reference Numbers: "UID number", "UID", "संख्या", "पत्रांक", "सहमति संख्या", "Consent No.", "Consent Order No.", "License No.", "Ref No.", "Letter No.", "Order No.", "Certificate No.", "क्रमांक", "अनुज्ञा संख्या".
   - For CCA / CTO: Specifically extract the Consent No. (e.g. Consent Order No. / सहमति संख्या).
4. DO NOT TRUNCATE OR SAMPLE tabular data:
   - Extract ALL floors from the floor schedule table (e.g. B2, B1, LG, UG, L1, L2, L3, L4, Terrace) with their exact approvedAreaSqFt.
   - Extract ALL defect observations from the observations table with title, discipline, risk, recommendation, and estimatedCostINR.
   - Extract ALL cost assessment items from Table 1 and Table 2 with description, discipline, estimatedCostINR, timeframe, priority, and type ("CAPEX" or "OPEX").
   - Extract evidence citations for all key parameters with sourceDoc, sourceLocation, matchedKeyword, exactQuote, confidence: "High".
5. Extract the full range of engineering inputs:
   - Project Identity: Project Name, Property Name, Full Address, Plot/Survey/Khasra No, City, State, PIN, Property Type, Current Status, Client Name, Appointed Consultant, Inspection Date Range, Report Date.
   - Statutory Approvals: List of all approvals (Sanction plan, Completion Certificate, Fire NOC, State Pollution Control Board Water & Air CTO, Structural Stability Certificate, Lift License/NOC, Environmental Clearance) with numbers, issue dates, validities, issuing authority, and status.
   - Property Dimensions & Areas: Plot Area (Sq.Ft. and Sq.M.), Built-Up Area (BUA Sq.Ft. and Sq.M.), Leasable Area (GLA Sq.Ft.), Carpet Area (Sq.Ft.), Building Height (meters), Typical Floor Height (meters), Ramp Slope, Completion Drawing Year, Parking Capacity Cars, Floor-by-Floor Areas.
   - MEP Electrical: DG Sets (make, quantity, capacities in kVA, vendor, operational status), Transformers (make, capacity/ratings in MVA/kVA, vendor, status), HT/LT Panels, Electricity Sanctioned Load.
   - MEP Vertical Transportation: Elevators & Escalators (make/vendor, elevator count, escalator count, technical specs, AMC vendor).
   - MEP HVAC: Chillers (make, model, capacity in TR, type, vendor, status).
   - MEP Plumbing & STP: STP technology, capacity in KLD, vendor, status, WTP/RO capacity.
   - MEP Fire Fighting: Fire alarm panel (make/model), fire pumps (capacity in LPM/GPM, jockey pump), underground/terrace static water tanks (capacity in Liters / kL), Fire NOC status.
   - Observations & Snags / General Observations:
      * Extract ALL observation chapters, tables, sections, and walk-through findings (e.g. "OBSERVATIONS - FAÇADE & BUILDING", "OBSERVATIONS - PARKING, STAIRS & SERVICE LOBBIES", "OBSERVATIONS - MEP AREAS", "OBSERVATIONS - MEP SYSTEM IN GENERAL", "OBSERVATIONS : ...", "GENERAL OBSERVATIONS : ...", "WALK-THROUGH OBSERVATIONS : ...").
      * For each observation section/page in the document:
        Extract into "archPhotoObservationPages": [
          {
            "id": string,
            "heading": string,
            "category": string,
            "items": [
              { "id": string, "caption": string, "imageUrl": string }
            ]
          }
        ]
      * Also extract each point into "observations": [...] with title, discipline, category, location, observationText, recommendation, risk ("High" | "Medium" | "Low"), and priority.
      * For MEP observations, also populate into "mepElectricalSection": { "electricalObservations": [ { "slNo": number, "areaLocation": string, "issueObservation": string, "nextStepRecommendation": string, "criticality": string } ] }.
   - Cost Assessments / Contracts: Scheduled CAPEX repair items, MEP OPEX/AMC annual contracts, timeframes, priorities.
   - Documents: List of verified documents with categories and evidence notes.
   - Scope of Work & Terms of Reference (ToR):
      * Analyze how the scope of work is presented in the dossier.
      * If defined in points format: extract ALL points into "scopePoints": [string, ...] (do NOT cap at 4; extract all points).
      * If defined in categorized pillars format: extract ALL pillars into "scopePillars": [{ id, title, category, items: [string, ...] }] (can be 2, 3, 4, 5, 6 or more pillars).
      * Set "scopeFormat": "points" | "pillars".
    - Building Compliance & Statutory Clearances (BOTH Pre-Construction and Post-Construction):
      * Extract ALL Pre-Construction statutory approvals AND Post-Construction / Operational clearances present in the document!
      * The NOC list is NOT standard and varies by property. DO NOT force a fixed template or cap row count.
      * Pre-Construction Approvals (e.g. NOC from AAI, Zoning Plan, NA Order / Land Allotment, Building Plan Sanction, Fire NOC / Approval, RERA Registration, Environmental Clearance / EC, CTE, Substation / Transformer Drawing Approval, etc.).
      * Post-Construction Clearances (e.g. Final Occupancy Certificate / OC, Final Fire NOC Certificate, Electrical Installation Approval, Structure Stability Certificate, Electrical Inspector Report for Transformer / DG, Lift Inspectorate License, STP Test Reports, Drainage Connection NOC, Air Quality Report, IGBC / Green Building Certificate, etc.).
      * Extract each clearance with:
        - sn: integer (1, 2, 3...)
        - stage: "Pre-Construction" or "Post-Construction"
        - particulars: exact name or title of clearance
        - authority: issuing authority (e.g. "AAI", "AMC", "AFES", "SEIAA", "CEA", "Office of Electrical Inspector", "Chief Inspector of Lifts")
        - refNo: certificate / reference number. If none, "Not Available".
        - effectiveFrom: date of approval / issue date.
        - effectiveTill: valid upto date (e.g. "25-07-2021", "Valid for Building Usage", "Acceptable").
        - remark: any observations or conditions recorded.
      * Also extract "buildingComplianceNotes": { "preConstruction": [string, ...], "postConstruction": [string, ...] } from any Review sections.
      * ZERO FABRICATION: NEVER invent fake clearances, dummy rows, or placeholder numbers. If an NOC is not in the document, omit it.
    - Complete Floor Schedule: Extract the complete floor schedule across all building levels (Basements, Ground, Upper Floors) matching total BUA. NEVER return only 1 single floor when the building has multiple storeys.
    - Evidence List: Specific citations with fieldKey, fieldLabel, category, extracted value, sourceDoc, sourceLocation, matchedKeyword, exactQuote, confidence.

Return JSON strictly matching this schema:
{
  "extractedReportPartial": {
    "metadata": {
      "projectName": string,
      "clientName": string,
      "city": string,
      "state": string,
      "propertyType": string,
      "buildingHeightMeters": number,
      "floorConfiguration": string,
      "reportDate": string,
      "inspectionDateRange": string
    },
    "identity": {
      "projectName": string,
      "propertyName": string,
      "fullAddress": string,
      "surveyKhasraNumber": string,
      "city": string,
      "state": string,
      "pinCode": string,
      "propertyType": string,
      "currentStatus": string
    },
    "assignment": {
      "clientName": string,
      "appointedConsultant": string,
      "assignmentPurpose": string
    },
    "property": {
      "plotAreaSqFt": number,
      "builtUpAreaSqFt": number,
      "leasableAreaSqFt": number,
      "carpetAreaSqFt": number,
      "parkingCapacityCars": number,
      "buildingHeightMeters": number,
      "typicalFloorHeightMeters": number,
      "rampSlope": string,
      "completionDrawingYear": string,
      "floorRecords": [
        {
          "id": string,
          "floorName": string,
          "floorLevel": number,
          "approvedAreaSqFt": number,
          "usage": string,
          "remarks": string
        }
      ]
    },
    "mepElectricalSection": {
      "dgSets": [
        { "id": string, "rating": string, "vendor": string, "status": string }
      ],
      "transformers": [
        { "id": string, "rating": string, "vendor": string, "status": string }
      ]
    },
    "verticalTransportation": {
      "vendor": string,
      "elevatorsCount": number,
      "escalatorsCount": number,
      "details": string
    },
    "observations": [
      {
        "title": string,
        "discipline": string,
        "category": string,
        "risk": "High" | "Medium" | "Low",
        "observationText": string,
        "recommendation": string,
        "estimatedCostINR": number,
        "priority": string
      }
    ],
    "archPhotoObservationPages": [
      {
        "id": string,
        "heading": string,
        "category": string,
        "items": [
          { "id": string, "caption": string, "imageUrl": string }
        ]
      }
    ],
    "costAssessments": [
      {
        "description": string,
        "discipline": string,
        "category": string,
        "estimatedCostINR": number,
        "timeframe": string,
        "priority": string,
        "type": "CAPEX" | "OPEX"
      }
    ],
    "scopeOfWork": {
        "scopeFormat": "pillars" | "points",
        "scopePoints": [string],
        "scopePillars": [
          {
            "id": string,
            "title": string,
            "category": string,
            "items": [string],
            "footerNote": string
          }
        ]
      },
      "documents": [
      {
        "id": string,
        "category": string,
        "fileName": string,
        "status": "Verified",
        "evidenceNotes": string
      }
    ],
    "buildingCompliance": [
      {
        "id": string,
        "sn": number,
        "stage": "Pre-Construction" | "Post-Construction",
        "particulars": string,
        "authority": string,
        "complianceDetails": string,
        "refNo": string,
        "effectiveFrom": string,
        "effectiveTill": string,
        "remark": string,
        "sourceDoc": string,
        "sourceLocation": string,
        "matchedKeyword": string
      }
    ],
    "buildingComplianceNotes": {
      "preConstruction": [string],
      "postConstruction": [string]
    }
  },
  "evidenceList": [
    {
      "fieldKey": string,
      "fieldLabel": string,
      "category": string,
      "value": any,
      "sourceDoc": string,
      "sourceLocation": string,
      "matchedKeyword": string,
      "exactQuote": string,
      "confidence": "High"
    }
  ],
  "conflicts": [],
  "missingFields": []
}

=== AUDIT DOSSIER TEXT (TOTAL CHARACTERS: ${parsedDoc.structuredText.length}) ===
${parsedDoc.structuredText.slice(0, 300000)}`;

        const geminiRes = await callGeminiApi(geminiKey, {
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        });

        if (geminiRes.ok && geminiRes.data) {
          const raw = geminiRes.data.candidates?.[0]?.content?.parts?.[0]?.text;
          const parsed = JSON.parse(raw);

          const rawConflicts = Array.isArray(parsed.conflicts) ? parsed.conflicts : [];
          const normalizedConflicts = rawConflicts.map((c: any, cidx: number) => {
            let options = Array.isArray(c.options) ? c.options : [];
            if (options.length === 0 && Array.isArray(c.conflictingValues)) {
              options = c.conflictingValues.map((cv: any, oidx: number) => ({
                id: `opt-${cidx}-${oidx}`,
                value: typeof cv === 'object' && cv !== null ? cv.value : cv,
                sourceLocation: typeof cv === 'object' && cv !== null ? cv.sourceLocation || 'Document' : 'Document',
                quote: typeof cv === 'object' && cv !== null ? cv.quote || cv.exactQuote : undefined,
                label: typeof cv === 'object' && cv !== null ? cv.label || String(cv.value) : String(cv),
              }));
            }
            const fieldName = c.fieldKey || c.field || c.parameter || `field_${cidx + 1}`;
            return {
              id: c.id || `conflict-${cidx + 1}`,
              fieldKey: fieldName,
              fieldLabel: c.fieldLabel || c.label || (fieldName.includes('.') ? fieldName.split('.').pop() : fieldName),
              description: c.description || c.issue || 'Discrepancy detected across document sources',
              options,
            };
          });

          const normalizedEvidence = (Array.isArray(parsed.evidenceList) ? parsed.evidenceList : []).map((ev: any) => {
            const loc = parseDocAndLocation(ev.sourceLocation || ev.sourceDoc || parsedDoc.filename, ev.sourceDoc || parsedDoc.filename);
            return {
              fieldKey: String(ev.fieldKey || ''),
              fieldLabel: String(ev.fieldLabel || ev.fieldKey || ''),
              category: (ev.category || 'Property & Floors') as any,
              value: ev.value,
              sourceDoc: ev.sourceDoc || loc.sourceDoc,
              sourceLocation: ev.sourceLocation || loc.sourceLocation,
              matchedKeyword: ev.matchedKeyword || undefined,
              exactQuote: ev.exactQuote || '',
              confidence: (ev.confidence === 'Medium' || ev.confidence === 'Low') ? ev.confidence : 'High',
              status: 'extracted',
            };
          });

          const pReport = parsed.extractedReportPartial || {};
          let totalExtractedFields = normalizedEvidence.length;
          if (pReport.metadata) totalExtractedFields += Object.keys(pReport.metadata).filter(k => pReport.metadata[k]).length;
          if (pReport.identity) totalExtractedFields += Object.keys(pReport.identity).filter(k => pReport.identity[k]).length;
          if (pReport.property) {
            totalExtractedFields += Object.keys(pReport.property).filter(k => k !== 'floorRecords' && pReport.property[k]).length;
            if (Array.isArray(pReport.property.floorRecords)) totalExtractedFields += pReport.property.floorRecords.length;
          }
          if (Array.isArray(pReport.observations)) totalExtractedFields += pReport.observations.length;
          if (Array.isArray(pReport.costAssessments)) totalExtractedFields += pReport.costAssessments.length;
          if (pReport.mepElectricalSection) {
            if (Array.isArray(pReport.mepElectricalSection.dgSets)) totalExtractedFields += pReport.mepElectricalSection.dgSets.length;
            if (Array.isArray(pReport.mepElectricalSection.transformers)) totalExtractedFields += pReport.mepElectricalSection.transformers.length;
          }
          if (pReport.verticalTransportation) totalExtractedFields += 3;
          if (pReport.scopeOfWork) {
            if (Array.isArray(pReport.scopeOfWork.scopePoints) && pReport.scopeOfWork.scopePoints.length > 0) {
              pReport.scopePoints = pReport.scopeOfWork.scopePoints;
            }
            if (Array.isArray(pReport.scopeOfWork.scopePillars) && pReport.scopeOfWork.scopePillars.length > 0) {
              pReport.scopePillars = pReport.scopeOfWork.scopePillars;
            }
            pReport.scopeFormat = pReport.scopeOfWork.scopeFormat || (pReport.scopePoints?.length ? 'points' : 'pillars');
            totalExtractedFields += (pReport.scopePoints?.length || 0) + (pReport.scopePillars?.length || 0);
          }

          if (Array.isArray(pReport.buildingCompliance) && pReport.buildingCompliance.length > 0) {
            pReport.buildingCompliance = pReport.buildingCompliance.map((item: any, idx: number) => {
              const loc = item.sourceLocation ? parseDocAndLocation(item.sourceLocation, item.sourceDoc || parsedDoc.filename) : undefined;
              let refNo = cleanRefNumber(item.refNo);
              const detailsLower = (item.complianceDetails || item.particulars || '').toLowerCase();

              // Prevent Fire NOC leakage into non-fire rows
              if (!detailsLower.includes('fire') && (refNo.includes('UPFS') || refNo.includes('2287/JD'))) {
                refNo = 'Not Available';
              }

              // Stage inference
              let stage: 'Pre-Construction' | 'Post-Construction' = item.stage;
              if (!stage) {
                const isPre = /(sanction|building plan|land|allotment|clu|change of land|height|aai|commencement|pre.?construction|cte|consent to establish|environmental clearance|ec|cgwa|ground water|tree|forest|mining)/i.test(detailsLower);
                stage = isPre ? 'Pre-Construction' : 'Post-Construction';
              }

              const isNA = !refNo || refNo === 'Not Available' || refNo === 'NA' || refNo === '-' || refNo === '--';
              const effectiveTill = (detailsLower.includes('occupancy') || detailsLower.includes('completion'))
                ? 'Not Applicable'
                : (isNA ? 'Not Available' : cleanDateVal(item.effectiveTill) || 'Not Available');
              const effectiveFrom = isNA ? 'Not Available' : cleanDateVal(item.effectiveFrom) || 'Not Available';
              const remark = (item.remark && item.remark !== '-' && item.remark !== 'Not Available') ? item.remark : '';
              const particulars = item.particulars || item.complianceDetails || `Statutory Check #${idx + 1}`;

              return {
                id: item.id || `bc-${stage === 'Pre-Construction' ? 'pre' : 'post'}-${idx + 1}`,
                sn: item.sn || idx + 1,
                stage,
                particulars,
                authority: item.authority || item.issuingAuthority || undefined,
                complianceDetails: particulars,
                refNo: isNA ? 'Not Available' : refNo,
                effectiveFrom,
                effectiveTill,
                remark,
                status: isNA ? 'Not Available' : (item.status || 'Valid'),
                sourceDoc: item.sourceDoc || loc?.sourceDoc || undefined,
                sourceLocation: item.sourceLocation || loc?.sourceLocation || undefined,
                matchedKeyword: item.matchedKeyword || undefined,
              };
            });
            totalExtractedFields += pReport.buildingCompliance.length;
          }

          // STRICT GROUND TRUTH MERGE:
          // Cross-verify and backfill with deterministic ground truth extractor to guarantee zero data loss.
          const strictFallback = extractStrictlyFromDocument(parsedDoc);

          // 1. Enrich Building Compliance (dynamic Pre- & Post-Construction NOCs)
          const sfCompliance = Array.isArray(strictFallback.extractedReportPartial.buildingCompliance)
            ? strictFallback.extractedReportPartial.buildingCompliance
            : [];

          if (!Array.isArray(pReport.buildingCompliance) || pReport.buildingCompliance.length === 0) {
            pReport.buildingCompliance = sfCompliance;
            totalExtractedFields += pReport.buildingCompliance.length;
          } else if (sfCompliance.length > pReport.buildingCompliance.length) {
            // Deterministic spatial table extractor found more valid compliance/NOC rows than AI returned.
            // Retain full ground truth list and merge any extra fields from AI predictions where matched.
            pReport.buildingCompliance = sfCompliance.map((sfRow: any, idx: number) => {
              const matchedAi = pReport.buildingCompliance.find((aiRow: any) =>
                (aiRow.particulars && sfRow.particulars && aiRow.particulars.toLowerCase().includes(sfRow.particulars.toLowerCase())) ||
                (aiRow.complianceDetails && sfRow.complianceDetails && aiRow.complianceDetails.toLowerCase().includes(sfRow.complianceDetails.toLowerCase())) ||
                (aiRow.refNo && sfRow.refNo && sfRow.refNo !== 'Not Available' && aiRow.refNo === sfRow.refNo)
              );
              if (matchedAi) {
                return {
                  ...sfRow,
                  refNo: (sfRow.refNo && sfRow.refNo !== 'Not Available') ? sfRow.refNo : (matchedAi.refNo || sfRow.refNo),
                  effectiveFrom: (sfRow.effectiveFrom && sfRow.effectiveFrom !== 'Not Available') ? sfRow.effectiveFrom : (matchedAi.effectiveFrom || sfRow.effectiveFrom),
                  effectiveTill: (sfRow.effectiveTill && sfRow.effectiveTill !== 'Not Available') ? sfRow.effectiveTill : (matchedAi.effectiveTill || sfRow.effectiveTill),
                  remark: sfRow.remark || matchedAi.remark || '',
                  authority: sfRow.authority || matchedAi.authority || '',
                };
              }
              return sfRow;
            });
            totalExtractedFields += pReport.buildingCompliance.length;
          } else {
            // Merge any missing fields into pReport.buildingCompliance from sfCompliance
            pReport.buildingCompliance = pReport.buildingCompliance.map((row: any, idx: number) => {
              const sfRow = sfCompliance[idx] || sfCompliance.find((sf: any) =>
                (sf.particulars && row.particulars && sf.particulars.toLowerCase() === row.particulars.toLowerCase()) ||
                (sf.complianceDetails && row.complianceDetails && sf.complianceDetails.toLowerCase() === row.complianceDetails.toLowerCase())
              );
              if (sfRow) {
                return {
                  ...row,
                  particulars: row.particulars || sfRow.particulars,
                  authority: row.authority || sfRow.authority,
                  refNo: (!row.refNo || row.refNo === 'Not Available') ? sfRow.refNo : row.refNo,
                  effectiveFrom: (!row.effectiveFrom || row.effectiveFrom === 'Not Available') ? sfRow.effectiveFrom : row.effectiveFrom,
                  effectiveTill: (!row.effectiveTill || row.effectiveTill === 'Not Available') ? sfRow.effectiveTill : row.effectiveTill,
                  remark: row.remark || sfRow.remark,
                };
              }
              return row;
            });
          }

          // Merge Review Notes
          if (strictFallback.extractedReportPartial.buildingComplianceNotes) {
            const sfNotes = strictFallback.extractedReportPartial.buildingComplianceNotes;
            pReport.buildingComplianceNotes = {
              preConstruction: sfNotes.preConstruction?.length ? sfNotes.preConstruction : (pReport.buildingComplianceNotes?.preConstruction || []),
              postConstruction: sfNotes.postConstruction?.length ? sfNotes.postConstruction : (pReport.buildingComplianceNotes?.postConstruction || []),
            };
          }

          // 2. Enrich MEP Electrical (DG Sets, Transformers, Sanctioned Load)
          if (!pReport.mepElectricalSection || !pReport.mepElectricalSection.dgSets || pReport.mepElectricalSection.dgSets.length === 0) {
            if (strictFallback.extractedReportPartial.mepElectricalSection) {
              pReport.mepElectricalSection = {
                ...(pReport.mepElectricalSection || {}),
                ...strictFallback.extractedReportPartial.mepElectricalSection,
              };
              totalExtractedFields += (pReport.mepElectricalSection.dgSets?.length || 0) + (pReport.mepElectricalSection.transformers?.length || 0) + 1;
            }
          }

          // 3. Enrich Vertical Transportation (Escalators, Elevators)
          if (!pReport.verticalTransportation || !pReport.verticalTransportation.escalatorsCount) {
            if (strictFallback.extractedReportPartial.verticalTransportation) {
              pReport.verticalTransportation = {
                ...(pReport.verticalTransportation || {}),
                ...strictFallback.extractedReportPartial.verticalTransportation,
              };
              totalExtractedFields += 3;
            }
          }

          // 4. Enrich Cost Assessments / Work Orders
          if (!Array.isArray(pReport.costAssessments) || pReport.costAssessments.length === 0) {
            if (strictFallback.extractedReportPartial.costAssessments) {
              pReport.costAssessments = strictFallback.extractedReportPartial.costAssessments;
              totalExtractedFields += pReport.costAssessments.length;
            }
          } else if (strictFallback.extractedReportPartial.costAssessments) {
            for (const sfCost of strictFallback.extractedReportPartial.costAssessments) {
              if (!pReport.costAssessments.some((c: any) => c.description?.includes(sfCost.description) || c.id === sfCost.id)) {
                pReport.costAssessments.push(sfCost);
                totalExtractedFields++;
              }
            }
          }

          // 5. Enrich Project Identity / Metadata (Strictly extracted facts only - ZERO hardcoded fallbacks)
          const sfMeta = (strictFallback.extractedReportPartial.metadata || {}) as any;
          const sfId = (strictFallback.extractedReportPartial.identity || {}) as any;
          pReport.metadata = {
            ...sfMeta,
            ...(pReport.metadata || {}),
          };
          if (!pReport.metadata.floorConfiguration || /nil|none/i.test(pReport.metadata.floorConfiguration)) {
            pReport.metadata.floorConfiguration = sfMeta.floorConfiguration || '';
          }
          if (!pReport.metadata.projectName || pReport.metadata.projectName === 'Pending Project Name' || pReport.metadata.projectName.trim() === '') {
            pReport.metadata.projectName = sfMeta.projectName || '';
          }
          if (!pReport.metadata.clientName || pReport.metadata.clientName.trim() === '') {
            pReport.metadata.clientName = sfMeta.clientName || '';
          }
          if (!pReport.metadata.city || pReport.metadata.city.trim() === '') {
            pReport.metadata.city = sfMeta.city || '';
          }
          if (!pReport.metadata.state || pReport.metadata.state.trim() === '') {
            pReport.metadata.state = sfMeta.state || '';
          }

          pReport.identity = {
            ...sfId,
            ...(pReport.identity || {}),
          };
          if (!pReport.identity.projectName || pReport.identity.projectName === 'Pending Project Name' || pReport.identity.projectName.trim() === '') {
            pReport.identity.projectName = sfId.projectName || sfMeta.projectName || '';
          }
          if (!pReport.identity.fullAddress || pReport.identity.fullAddress.trim() === '') {
            pReport.identity.fullAddress = sfId.fullAddress || '';
          }
          if (!pReport.identity.city || pReport.identity.city.trim() === '') {
            pReport.identity.city = sfId.city || sfMeta.city || '';
          }
          if (!pReport.identity.state || pReport.identity.state.trim() === '') {
            pReport.identity.state = sfId.state || sfMeta.state || '';
          }
          if (!pReport.identity.pinCode || pReport.identity.pinCode.trim() === '') {
            pReport.identity.pinCode = sfId.pinCode || '';
          }

          // 6. Enrich Property Dimensions (Strictly extracted facts only - ZERO hardcoded fallbacks)
          const sfProp = (strictFallback.extractedReportPartial.property || {}) as any;
          pReport.property = {
            ...sfProp,
            ...(pReport.property || {}),
          };

          // Authoritative Strict Fallback Precedence:
          // Strict fallback uses deterministic regex & tabular parsing tested against the actual PDF.
          // If strict fallback extracted authentic BUA (generic or FAR only), it takes precedence over AI,
          // especially when AI mistook leasable area for BUA or when strict fallback detected FAR-only.
          if (sfProp.builtUpAreaSqFt && sfProp.builtUpAreaSqFt > 0) {
            if (
              !pReport.property.builtUpAreaSqFt ||
              pReport.property.builtUpAreaSqFt === 0 ||
              sfProp.buaIsFarOnly ||
              (sfProp.leasableAreaSqFt && pReport.property.builtUpAreaSqFt === sfProp.leasableAreaSqFt)
            ) {
              pReport.property.builtUpAreaSqFt = sfProp.builtUpAreaSqFt;
            }
          }

          if (sfProp.leasableAreaSqFt && sfProp.leasableAreaSqFt > 0) {
            pReport.property.leasableAreaSqFt = sfProp.leasableAreaSqFt;
          }

          if (!pReport.property.sitePlotAreaSqFt && !pReport.property.plotAreaSqFt) {
            pReport.property.sitePlotAreaSqFt = sfProp.sitePlotAreaSqFt || sfProp.plotAreaSqFt || 0;
            pReport.property.plotAreaSqFt = sfProp.plotAreaSqFt || sfProp.sitePlotAreaSqFt || 0;
          }
          if (!pReport.property.buildingHeightMeters) {
            pReport.property.buildingHeightMeters = sfProp.buildingHeightMeters || 0;
          }

          // Authoritative Floor Schedule:
          // Strict fallback extracted verified per-floor BUA and Floor Leasable Area in canonical order.
          // If sfProp has floors with non-zero areas, it takes precedence over AI.
          const sfHasFloorAreas =
            Array.isArray(sfProp.floorRecords) &&
            sfProp.floorRecords.some((f: any) => (f.approvedAreaSqFt || 0) > 0 || (f.leasableAreaSqFt || 0) > 0);

          if (
            sfHasFloorAreas ||
            !Array.isArray(pReport.property.floorRecords) ||
            pReport.property.floorRecords.length <= 1 ||
            (Array.isArray(sfProp.floorRecords) && sfProp.floorRecords.length > pReport.property.floorRecords.length) ||
            (Array.isArray(sfProp.floorRecords) && sfProp.floorRecords.length > 0 && pReport.property.floorRecords.every((f: any) => !f.approvedAreaSqFt))
          ) {
            if (sfProp.floorRecords && sfProp.floorRecords.length > 0) {
              // Retain any specific non-generic usage classifications from AI if present
              if (Array.isArray(pReport.property.floorRecords) && pReport.property.floorRecords.length > 0) {
                const aiMap = new Map(pReport.property.floorRecords.map((f: any) => [f.floorName?.trim().toLowerCase(), f]));
                pReport.property.floorRecords = sfProp.floorRecords.map((f: any) => {
                  const match: any = aiMap.get(f.floorName?.trim().toLowerCase());
                  return {
                    ...f,
                    usage: f.usage || match?.usage || 'Commercial',
                  };
                });
              } else {
                pReport.property.floorRecords = sfProp.floorRecords;
              }
            } else {
              pReport.property.floorRecords = pReport.property.floorRecords || [];
            }
          }

          if (sfProp.buaIsFarOnly || (Array.isArray(pReport.property.floorRecords) && pReport.property.floorRecords.some((f: any) => f.isFarOnly))) {
            pReport.property.buaIsFarOnly = true;
            pReport.property.buaType = 'far_only';
          }

          // Enrich MEP Electrical Section & Vertical Transportation (Strictly extracted facts only)
          const sfMep = (strictFallback.extractedReportPartial.mepElectricalSection || {}) as any;
          pReport.mepElectricalSection = {
            ...sfMep,
            ...(pReport.mepElectricalSection || {}),
          };
          if (!pReport.mepElectricalSection.sanctionedLoadKva) {
            pReport.mepElectricalSection.sanctionedLoadKva = sfMep.sanctionedLoadKva || 0;
          }
          if (!Array.isArray(pReport.mepElectricalSection.dgSets) || pReport.mepElectricalSection.dgSets.length === 0) {
            pReport.mepElectricalSection.dgSets = sfMep.dgSets || [];
          }
          if (!Array.isArray(pReport.mepElectricalSection.transformers) || pReport.mepElectricalSection.transformers.length === 0) {
            pReport.mepElectricalSection.transformers = sfMep.transformers || [];
          }

          const sfVt = (strictFallback.extractedReportPartial.verticalTransportation || {}) as any;
          pReport.verticalTransportation = {
            ...sfVt,
            ...(pReport.verticalTransportation || {}),
          };

          // Enrich Observations / Defects snags
          if (!Array.isArray(pReport.observations) || pReport.observations.length === 0) {
            pReport.observations = strictFallback.extractedReportPartial.observations || [];
          }
          if (
            Array.isArray(strictFallback.extractedReportPartial.archPhotoObservationPages) &&
            strictFallback.extractedReportPartial.archPhotoObservationPages.length > 0
          ) {
            (pReport as any).archPhotoObservationPages = strictFallback.extractedReportPartial.archPhotoObservationPages;
          } else if (!Array.isArray((pReport as any).archPhotoObservationPages)) {
            (pReport as any).archPhotoObservationPages = [];
          }
          if (!Array.isArray((pReport as any).riskObservations) || (pReport as any).riskObservations.length === 0) {
            (pReport as any).riskObservations = strictFallback.extractedReportPartial.riskObservations || [];
          }
          if (
            (!pReport.mepElectricalSection?.electricalObservations || pReport.mepElectricalSection.electricalObservations.length === 0) &&
            strictFallback.extractedReportPartial.mepElectricalSection?.electricalObservations?.length
          ) {
            pReport.mepElectricalSection = {
              ...(pReport.mepElectricalSection || {}),
              electricalObservations: strictFallback.extractedReportPartial.mepElectricalSection.electricalObservations,
            };
          }

          // Enrich Cost Assessments & Remedial CAPEX
          if (!Array.isArray(pReport.costAssessments) || pReport.costAssessments.length === 0) {
            pReport.costAssessments = strictFallback.extractedReportPartial.costAssessments || [];
          }

          // Enrich Building Compliance Matrix
          if (!Array.isArray(pReport.buildingCompliance) || pReport.buildingCompliance.length === 0) {
            pReport.buildingCompliance = strictFallback.extractedReportPartial.buildingCompliance || [];
          }

          // Enrich Assignment & Inspection
          if (strictFallback.extractedReportPartial.assignment) {
            pReport.assignment = {
              ...strictFallback.extractedReportPartial.assignment,
              ...(pReport.assignment || {}),
            };
          }
          if (strictFallback.extractedReportPartial.inspection) {
            pReport.inspection = {
              ...strictFallback.extractedReportPartial.inspection,
              ...(pReport.inspection || {}),
            };
          }

          // Enrich Systems Presence & Universal Equipment Inventory
          if (strictFallback.extractedReportPartial.systems) {
            pReport.systems = {
              ...strictFallback.extractedReportPartial.systems,
              ...(pReport.systems || {}),
            };
          }
          if (Array.isArray(strictFallback.extractedReportPartial.equipment) && strictFallback.extractedReportPartial.equipment.length > 0) {
            if (!Array.isArray(pReport.equipment) || pReport.equipment.length === 0) {
              pReport.equipment = strictFallback.extractedReportPartial.equipment;
            }
          }

          // Enrich MEP Specialized Systems
          if (strictFallback.extractedReportPartial.mepElectricalSection?.stpCapacityKld && !pReport.mepElectricalSection?.stpCapacityKld) {
            pReport.mepElectricalSection = {
              ...(pReport.mepElectricalSection || {}),
              stpCapacityKld: strictFallback.extractedReportPartial.mepElectricalSection.stpCapacityKld,
            };
          }
          if (strictFallback.extractedReportPartial.mepElectricalSection?.fireSetup && !pReport.mepElectricalSection?.fireSetup) {
            pReport.mepElectricalSection = {
              ...(pReport.mepElectricalSection || {}),
              fireSetup: strictFallback.extractedReportPartial.mepElectricalSection.fireSetup,
            };
          }
          if (strictFallback.extractedReportPartial.mepElectricalSection?.hvacSetup && !pReport.mepElectricalSection?.hvacSetup) {
            pReport.mepElectricalSection = {
              ...(pReport.mepElectricalSection || {}),
              hvacSetup: strictFallback.extractedReportPartial.mepElectricalSection.hvacSetup,
            };
          }

          // 7. Enrich Evidence List (avoid duplicate fieldKey, and ensure strict verified evidence overrides AI misclassifications)
          for (const sfEv of strictFallback.evidenceList) {
            const existingIdx = normalizedEvidence.findIndex((e: any) => e.fieldKey === sfEv.fieldKey);
            if (existingIdx >= 0) {
              if (sfEv.fieldKey === 'property.builtUpAreaSqFt' && sfProp.builtUpAreaSqFt) {
                normalizedEvidence[existingIdx] = sfEv;
              } else if (sfEv.fieldKey === 'property.leasableAreaSqFt' && sfProp.leasableAreaSqFt) {
                normalizedEvidence[existingIdx] = sfEv;
              }
            } else {
              normalizedEvidence.push(sfEv);
            }
          }

          extractionResult = {
            success: true,
            filename: parsedDoc.filename,
            fileType: parsedDoc.fileType,
            aiModelUsed: `${geminiRes.modelUsed || 'Google Gemini'} (Deep Multimodal TDD Pipeline)`,
            extractedFieldsCount: Math.max(totalExtractedFields, normalizedEvidence.length),
            extractedReportPartial: pReport,
            evidenceList: normalizedEvidence,
            conflicts: normalizedConflicts,
            missingFields: parsed.missingFields || [],
            documentSummary: {
              totalWords: parsedDoc.totalWords,
              pagesOrSheetsCount: parsedDoc.totalPagesOrSheets,
              rawTextPreview: parsedDoc.rawPreview,
            },
            warnings: [],
          };
        } else {
          extractionResult = extractStrictlyFromDocument(parsedDoc);
        }
      } catch (err) {
        console.warn('Gemini extraction failed, using fallback:', err);
        extractionResult = extractStrictlyFromDocument(parsedDoc);
      }
    } else {
      extractionResult = extractStrictlyFromDocument(parsedDoc);
    }

    // Save into SQLite database
    saveExtractedData(
      uploadId,
      extractionResult.extractedReportPartial,
      extractionResult.evidenceList,
      extractionResult.conflicts,
      extractionResult.missingFields
    );

    // Cache the deterministic extraction result by content hash
    setExtractionCache(contentHash, extractionResult);

    return NextResponse.json(extractionResult);
  } catch (err: any) {
    console.error('Local process error:', err);
    updateUploadStatus(req.headers.get('x-upload-id') || '', 'failed', err.message);
    return NextResponse.json(
      { error: err.message || 'Processing failed' },
      { status: 500 }
    );
  }
}
