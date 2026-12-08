import { ParsedDocumentText } from './ai-extraction-types';
import { normalizeCadText } from './strict-extractor';

/**
 * Extracts structured text with page/sheet markers from PDF, Word (.docx), Excel (.xlsx/.xls/.csv), and Text files.
 */
export async function parseUploadedDocument(file: File): Promise<ParsedDocumentText> {
  const filename = file.name;
  const ext = filename.split('.').pop()?.toLowerCase() || '';

  if (ext === 'pdf') {
    return await parsePdfFile(file);
  } else if (ext === 'docx' || ext === 'doc') {
    return await parseWordFile(file);
  } else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
    return await parseExcelFile(file);
  } else if (ext === 'json') {
    return await parseJsonFile(file);
  } else {
    // Plain text fallback
    return await parsePlainTextFile(file);
  }
}

/**
 * Reconstructs lines of text from PDF text content items by grouping items with similar Y coordinates.
 * Preserves tab/space separators between columns on the same line, and newlines between different lines.
 */
export function formatPdfTextItemsIntoLines(items: any[]): string {
  if (!items || items.length === 0) return '';

  // Sort top-to-bottom (descending Y), then left-to-right (ascending X)
  const sorted = [...items].sort((a: any, b: any) => {
    const yA = a.transform ? a.transform[5] : 0;
    const yB = b.transform ? b.transform[5] : 0;
    const xA = a.transform ? a.transform[4] : 0;
    const xB = b.transform ? b.transform[4] : 0;
    if (Math.abs(yA - yB) > 4) return yB - yA;
    return xA - xB;
  });

  const lines: string[] = [];
  let currentLine: any[] = [];
  let currentY: number | null = null;

  for (const it of sorted) {
    const str = it.str || '';
    if (!str.trim() && !it.hasEOL) continue;
    const y = it.transform ? it.transform[5] : 0;

    if (currentY === null || Math.abs(y - currentY) <= 4) {
      currentLine.push(it);
      if (currentY === null) currentY = y;
    } else {
      if (currentLine.length > 0) {
        currentLine.sort((a, b) => (a.transform?.[4] || 0) - (b.transform?.[4] || 0));
        const lineStr = currentLine.map((t) => t.str || '').join(' ').replace(/[^\S\r\n]+/g, ' ').trim();
        if (lineStr) lines.push(lineStr);
      }
      currentLine = [it];
      currentY = y;
    }
  }

  if (currentLine.length > 0) {
    currentLine.sort((a, b) => (a.transform?.[4] || 0) - (b.transform?.[4] || 0));
    const lineStr = currentLine.map((t) => t.str || '').join(' ').replace(/[^\S\r\n]+/g, ' ').trim();
    if (lineStr) lines.push(lineStr);
  }

  return lines.join('\n');
}

/**
 * Parses PDF file using pdfjs-dist with page-by-page tracking
 */
async function parsePdfFile(file: File): Promise<ParsedDocumentText> {
  try {
    const arrayBuffer = await file.arrayBuffer();

    if (typeof window === 'undefined') {
      const { PDFParse } = (await import('pdf-parse')) as any;
      const parser = new PDFParse({ data: new Uint8Array(arrayBuffer) });
      await parser.load();
      const pdfData = await parser.getText();

      let fullStructured = '';
      let totalWordCount = 0;
      const pages: ParsedDocumentText['pages'] = [];

      if (parser.doc && typeof parser.doc.numPages === 'number') {
        const totalP = parser.doc.numPages;
        for (let i = 1; i <= Math.min(totalP, 100); i++) {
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
          } catch {
            // Fallback to text chunk if single page get fails
          }
        }
      }

      if (pages.length === 0) {
        const pageList = Array.isArray(pdfData.pages) ? pdfData.pages : [];
        if (pageList.length > 0) {
          for (let i = 0; i < Math.min(pageList.length, 100); i++) {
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
          fullStructured = `\n=== PAGE 1 ===\n${full}\n`;
        }
      }

      if (typeof parser.destroy === 'function') {
        try {
          await parser.destroy();
        } catch {}
      }

      return {
        filename: file.name,
        fileType: 'PDF Document',
        totalPagesOrSheets: parser.doc?.numPages || pdfData.total || pages.length,
        totalWords: totalWordCount,
        structuredText: fullStructured.trim(),
        pages,
        rawPreview: pages[0]?.text?.substring(0, 500) || '',
      };
    }

    const pdfjsLib = await import('pdfjs-dist');

    // Configure worker
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.0.379'}/build/pdf.worker.min.mjs`;
    } catch {
      // Fallback without worker
    }

    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;

    const numPages = pdf.numPages;
    const pages: ParsedDocumentText['pages'] = [];
    let fullStructured = '';
    let totalWordCount = 0;

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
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
    }

    return {
      filename: file.name,
      fileType: 'PDF Document',
      totalPagesOrSheets: numPages,
      totalWords: totalWordCount,
      structuredText: fullStructured.trim(),
      pages,
      rawPreview: pages[0]?.text?.substring(0, 500) || '',
    };
  } catch (err: any) {
    console.warn('PDF.js client parse failed, reading as text:', err);
    const raw = await file.text();
    return {
      filename: file.name,
      fileType: 'PDF Document (Raw)',
      totalPagesOrSheets: 1,
      totalWords: raw.split(/\s+/).length,
      structuredText: `=== PAGE 1 ===\n${raw}`,
      pages: [{ pageNumber: 1, text: raw }],
      rawPreview: raw.substring(0, 500),
    };
  }
}

/**
 * Parses Word (.docx) file using mammoth
 */
async function parseWordFile(file: File): Promise<ParsedDocumentText> {
  try {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const rawText = result.value || '';

    // Split text into approximate pages/sections (roughly every 500 words or dual newlines)
    const paragraphs = rawText.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
    const pages: Array<{ pageNumber: number | string; text: string }> = [];
    let currentChunk = '';
    let chunkIdx = 1;
    let fullStructured = '';
    let totalWords = 0;

    for (const para of paragraphs) {
      const cleanPara = para.trim();
      currentChunk += cleanPara + '\n\n';
      const words = cleanPara.split(/\s+/).length;
      totalWords += words;

      if (currentChunk.split(/\s+/).length > 400) {
        pages.push({ pageNumber: `Section ${chunkIdx}`, text: currentChunk.trim() });
        fullStructured += `\n=== SECTION ${chunkIdx} ===\n${currentChunk.trim()}\n`;
        chunkIdx++;
        currentChunk = '';
      }
    }

    if (currentChunk.trim()) {
      pages.push({ pageNumber: `Section ${chunkIdx}`, text: currentChunk.trim() });
      fullStructured += `\n=== SECTION ${chunkIdx} ===\n${currentChunk.trim()}\n`;
    }

    if (pages.length === 0) {
      pages.push({ pageNumber: 1, text: rawText });
      fullStructured = `=== DOCUMENT ===\n${rawText}`;
      totalWords = rawText.split(/\s+/).length;
    }

    return {
      filename: file.name,
      fileType: 'Word Document (.docx)',
      totalPagesOrSheets: pages.length,
      totalWords,
      structuredText: fullStructured.trim(),
      pages,
      rawPreview: pages[0]?.text?.substring(0, 500) || '',
    };
  } catch (err: any) {
    console.error('Mammoth docx parse failed:', err);
    throw new Error(`Failed to parse Word document: ${err.message || 'Corrupted file'}`);
  }
}

/**
 * Parses Excel (.xlsx, .xls, .csv) file using SheetJS (xlsx)
 */
async function parseExcelFile(file: File): Promise<ParsedDocumentText> {
  try {
    const XLSX = await import('xlsx');
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    const pages: Array<{ pageNumber: number | string; text: string }> = [];
    let fullStructured = '';
    let totalWords = 0;

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) continue;

      // Extract as CSV or formatted text
      const csvData = XLSX.utils.sheet_to_csv(sheet);
      if (!csvData || !csvData.trim()) continue;

      // Also get cell range
      const range = sheet['!ref'] || 'A1';
      const words = csvData.split(/\s+/).length;
      totalWords += words;

      const sheetHeader = `Sheet: "${sheetName}" (Range: ${range})`;
      pages.push({
        pageNumber: sheetHeader,
        text: csvData,
      });

      fullStructured += `\n=== SHEET: ${sheetName} (Cells: ${range}) ===\n${csvData}\n`;
    }

    if (pages.length === 0) {
      pages.push({ pageNumber: 'Sheet 1', text: 'Empty Workbook' });
      fullStructured = '=== SHEET 1 ===\nEmpty Workbook';
    }

    return {
      filename: file.name,
      fileType: 'Excel Spreadsheet (.xlsx)',
      totalPagesOrSheets: workbook.SheetNames.length,
      totalWords,
      structuredText: fullStructured.trim(),
      pages,
      rawPreview: pages[0]?.text?.substring(0, 500) || '',
    };
  } catch (err: any) {
    console.error('XLSX parse failed:', err);
    throw new Error(`Failed to parse Excel spreadsheet: ${err.message || 'Corrupted file'}`);
  }
}

/**
 * Parses JSON file
 */
async function parseJsonFile(file: File): Promise<ParsedDocumentText> {
  const text = await file.text();
  let totalWords = text.split(/\s+/).length;
  return {
    filename: file.name,
    fileType: 'JSON Data Document',
    totalPagesOrSheets: 1,
    totalWords,
    structuredText: `=== JSON DATA ===\n${text}`,
    pages: [{ pageNumber: 1, text }],
    rawPreview: text.substring(0, 500),
  };
}

/**
 * Parses Plain Text file (.txt, .md, etc.)
 */
async function parsePlainTextFile(file: File): Promise<ParsedDocumentText> {
  const text = await file.text();
  const totalWords = text.split(/\s+/).length;
  return {
    filename: file.name,
    fileType: 'Text Document',
    totalPagesOrSheets: 1,
    totalWords,
    structuredText: `=== TEXT DOCUMENT ===\n${text}`,
    pages: [{ pageNumber: 1, text }],
    rawPreview: text.substring(0, 500),
  };
}
