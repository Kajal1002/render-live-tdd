import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import { downloadFileFromB2, isB2Configured } from '@/lib/storage/b2';
import { getDbPool } from '@/lib/db/mysql';
import { ParsedDocumentText } from '@/lib/ai-extraction-types';
import { extractStrictlyFromDocument, normalizeCadText } from '@/lib/strict-extractor';
import { formatPdfTextItemsIntoLines } from '@/lib/document-parser';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { uploadId, storageKey, fileName } = body as {
      uploadId: string;
      storageKey: string;
      fileName: string;
    };

    if (!uploadId || !storageKey) {
      return NextResponse.json(
        { error: 'uploadId and storageKey are required' },
        { status: 400 }
      );
    }

    const db = getDbPool();
    if (db) {
      await db.execute(
        'UPDATE document_uploads SET status = ? WHERE id = ?',
        ['processing', uploadId]
      ).catch(() => {});
    }

    if (!isB2Configured()) {
      return NextResponse.json(
        { error: 'Backblaze B2 is not configured in backend environment.' },
        { status: 500 }
      );
    }

    // 1. Download file buffer directly from Backblaze B2
    const fileBuffer = await downloadFileFromB2(storageKey);

    // 2. Parse text from buffer server-side
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    let parsedDoc: ParsedDocumentText;

    if (ext === 'pdf') {
      try {
        const { PDFParse } = (await import('pdf-parse')) as any;
        const parser = new PDFParse({ data: new Uint8Array(fileBuffer) });
        await parser.load();
        const pdfData = await parser.getText();

        let fullStructured = '';
        let totalWordCount = 0;
        const pages: Array<{ pageNumber: number | string; text: string; items?: any[] }> = [];

        if (parser.doc && typeof parser.doc.numPages === 'number') {
          const totalP = parser.doc.numPages;
          for (let i = 1; i <= Math.min(totalP, 60); i++) {
            try {
              const page = await parser.doc.getPage(i);
              const textContent = await page.getTextContent();
              const rawLineText = formatPdfTextItemsIntoLines(textContent.items || []);
              const pageText = normalizeCadText(rawLineText);
              const words = pageText ? pageText.split(/\s+/).length : 0;
              totalWordCount += words;
              pages.push({
                pageNumber: i,
                text: pageText,
                items: (textContent.items || []).map((it: any) => ({
                  str: it.str || '',
                  x: Math.round(it.transform ? it.transform[4] : 0),
                  y: Math.round(it.transform ? it.transform[5] : 0),
                })),
              });
              fullStructured += `\n=== PAGE ${i} ===\n${pageText}\n`;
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
              pages.push({ pageNumber: pageNum, text: pageText });
              fullStructured += `\n=== PAGE ${pageNum} ===\n${pageText}\n`;
            }
          } else if (pdfData.text) {
            const full = (pdfData.text || '').replace(/\s+/g, ' ').trim();
            totalWordCount = full ? full.split(/\s+/).length : 0;
            pages.push({ pageNumber: 1, text: full });
            fullStructured += `\n=== PAGE 1 ===\n${full}\n`;
          }
        }

        if (typeof parser.destroy === 'function') {
          try {
            await parser.destroy();
          } catch {}
        }

        parsedDoc = {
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
        throw new Error(`Failed to parse PDF ${fileName}: ${pdfErr instanceof Error ? pdfErr.message : String(pdfErr)}`);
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
        const sheetHeader = `Sheet: "${sheetName}" (Range: ${range})`;
        pages.push({ pageNumber: sheetHeader, text: csvData });
        fullStructured += `\n=== SHEET: ${sheetName} (Cells: ${range}) ===\n${csvData}\n`;
      }

      parsedDoc = {
        filename: fileName,
        fileType: 'Excel Spreadsheet (.xlsx)',
        totalPagesOrSheets: workbook.SheetNames.length,
        totalWords,
        structuredText: fullStructured.trim(),
        pages,
        rawPreview: pages[0]?.text?.substring(0, 500) || '',
      };
    } else {
      // Plain text or fallback
      const text = fileBuffer.toString('utf-8');
      parsedDoc = {
        filename: fileName,
        fileType: 'Text Document',
        totalPagesOrSheets: 1,
        totalWords: text.split(/\s+/).length,
        structuredText: text,
        pages: [{ pageNumber: 1, text }],
        rawPreview: text.substring(0, 500),
      };
    }

    // 3. Extract with Gemini AI (fallback to deterministic)
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    let extractionResult: any;

    if (geminiKey) {
      try {
        const candidateModels = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
        let res: Response | null = null;
        let usedModel = 'Google Gemini 3.5 Flash';

        const promptText = `You are an expert Technical Due Diligence (TDD) engineering audit document extractor.
CRITICAL NON-FABRICATION CONSTRAINTS:
1. Extract ONLY facts, numbers, dates, and defect observations that are EXPLICITLY written in the provided document text.
2. NEVER invent, fake, extrapolate, or guess any measurements, missing numbers, defect findings, cost figures, or compliance status.
3. If a field or category is NOT mentioned or is unclear in the text, you MUST leave it null or omit it. DO NOT insert placeholder or dummy text.
4. For every extracted piece of information, cite the exact sourceLocation and exactQuote.
5. PRIORITY RULE FOR BUILT-UP AREA:
   - Priority 1 (Primary): Extract total built-up area (BUA, Total BUA, Covered Area, Plinth Area, Gross Floor Area, Super Built-up Area).
   - Priority 2 (Next Priority): If the document does not state Total BUA, give "BUA (FAR only)" / "BUA (FAR)" / "Built-up Area (FAR only)" / "FAR BUA" / "FAR Area" the next priority and extract as builtUpAreaSqFt. In evidenceList cite matchedKeyword as "BUA (FAR only)".
   - DO NOT flag BUA (FAR only) as a conflict against Total BUA when both are present.
6. In "conflicts", record any contradictory numbers across pages.
7. In "missingFields", list standard TDD fields that are NOT found.

Return JSON strictly matching this schema:
{
  "extractedReportPartial": {
    "metadata": { "projectName": string, "clientName": string, "city": string, "state": string, "propertyType": string, "buildingHeightMeters": number, "floorConfiguration": string, "reportDate": string },
    "identity": { "projectName": string, "propertyName": string, "fullAddress": string, "city": string, "state": string, "propertyType": string },
    "property": { "sitePlotAreaSqFt": number, "builtUpAreaSqFt": number, "floorRecords": [] },
    "observations": [ { "title": string, "category": string, "riskLevel": string, "observationText": string, "recommendation": string, "estimatedCostINR": number } ],
    "costAssessments": []
  },
  "evidenceList": [ { "fieldKey": string, "fieldLabel": string, "category": string, "value": any, "sourceLocation": string, "exactQuote": string, "confidence": "High" } ],
  "conflicts": [],
  "missingFields": []
}

=== UPLOADED DOCUMENT CONTENT (FILE: ${parsedDoc.filename}) ===
${parsedDoc.structuredText.slice(0, 45000)}`;

        for (const model of candidateModels) {
          try {
            const resp = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: promptText }] }],
                  generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
                }),
              }
            );
            if (resp.ok) {
              res = resp;
              usedModel = `Google Gemini (${model})`;
              break;
            }
          } catch (e) {}
        }

        if (res) {
          const geminiData = await res.json();
          const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          const parsed = JSON.parse(raw);
          const strictFallback = extractStrictlyFromDocument(parsedDoc);
          const pReport = parsed.extractedReportPartial || {};

          const sfCompliance = Array.isArray(strictFallback.extractedReportPartial.buildingCompliance)
            ? strictFallback.extractedReportPartial.buildingCompliance
            : [];
          if (!Array.isArray(pReport.buildingCompliance) || pReport.buildingCompliance.length === 0) {
            pReport.buildingCompliance = sfCompliance;
          } else if (sfCompliance.length > pReport.buildingCompliance.length) {
            pReport.buildingCompliance = sfCompliance.map((sfRow: any) => {
              const matchedAi = pReport.buildingCompliance.find((aiRow: any) =>
                (aiRow.particulars && sfRow.particulars && aiRow.particulars.toLowerCase().includes(sfRow.particulars.toLowerCase())) ||
                (aiRow.complianceDetails && sfRow.complianceDetails && aiRow.complianceDetails.toLowerCase().includes(sfRow.complianceDetails.toLowerCase())) ||
                (aiRow.refNo && sfRow.refNo && sfRow.refNo !== 'Not Available' && aiRow.refNo === sfRow.refNo)
              );
              return matchedAi ? { ...sfRow, ...matchedAi, particulars: sfRow.particulars, authority: sfRow.authority || matchedAi.authority } : sfRow;
            });
          }
          if (strictFallback.extractedReportPartial.buildingComplianceNotes) {
            pReport.buildingComplianceNotes = strictFallback.extractedReportPartial.buildingComplianceNotes;
          }

          // Fallback property dimensions (BUA / BUA FAR only)
          const sfProp = (strictFallback.extractedReportPartial.property || {}) as any;
          if (!pReport.property?.builtUpAreaSqFt && sfProp.builtUpAreaSqFt) {
            pReport.property = {
              ...sfProp,
              ...(pReport.property || {}),
              builtUpAreaSqFt: sfProp.builtUpAreaSqFt,
            };
            if (Array.isArray(parsed.evidenceList) && !parsed.evidenceList.some((e: any) => e.fieldKey === 'property.builtUpAreaSqFt')) {
              const sfBuaEv = strictFallback.evidenceList.find((e) => e.fieldKey === 'property.builtUpAreaSqFt');
              if (sfBuaEv) parsed.evidenceList.push(sfBuaEv);
            }
          }

          extractionResult = {
            success: true,
            filename: parsedDoc.filename,
            fileType: parsedDoc.fileType,
            aiModelUsed: `${usedModel} (Backblaze B2 Cloud Processing)`,
            extractedFieldsCount: parsed.evidenceList?.length || 0,
            extractedReportPartial: pReport,
            evidenceList: parsed.evidenceList || [],
            conflicts: parsed.conflicts || [],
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
        extractionResult = extractStrictlyFromDocument(parsedDoc);
      }
    } else {
      extractionResult = extractStrictlyFromDocument(parsedDoc);
    }

    // 4. Update MySQL database record with results
    if (db) {
      try {
        await db.execute(
          `UPDATE document_uploads 
           SET status = ?, 
               extracted_data = ?, 
               evidence_list = ?, 
               conflicts = ?, 
               missing_fields = ?
           WHERE id = ?`,
          [
            'extracted',
            JSON.stringify(extractionResult.extractedReportPartial || {}),
            JSON.stringify(extractionResult.evidenceList || []),
            JSON.stringify(extractionResult.conflicts || []),
            JSON.stringify(extractionResult.missingFields || []),
            uploadId,
          ]
        );
      } catch (dbSaveErr) {
        console.warn('Failed to update MySQL extracted record:', dbSaveErr);
      }
    }

    return NextResponse.json(extractionResult);
  } catch (err: any) {
    console.error('Process upload error:', err);
    return NextResponse.json(
      { error: err.message || 'Processing failed' },
      { status: 500 }
    );
  }
}
