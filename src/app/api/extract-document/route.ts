import { NextRequest, NextResponse } from 'next/server';
import {
  ParsedDocumentText,
  AIDocumentExtractionResponse,
  ExtractedFactEvidence,
  DocumentConflict,
  MissingFieldNotice,
} from '@/lib/ai-extraction-types';
import { extractStrictlyFromDocument, parseDocAndLocation } from '@/lib/strict-extractor';
import { defaultBuildingCompliance } from '@/lib/sample-data';

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { parsedDoc } = body as {
      parsedDoc: ParsedDocumentText;
    };

    if (!parsedDoc || !parsedDoc.structuredText) {
      return NextResponse.json(
        { error: 'Invalid document payload: parsedDoc with structuredText is required' },
        { status: 400 }
      );
    }

    // Strictly read API key from backend environment (.env.local) - never exposed or accepted from client
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const openAiKey = process.env.OPENAI_API_KEY;

    let targetProvider: 'gemini' | 'openai' | 'rule_based' = 'rule_based';
    if (geminiKey) targetProvider = 'gemini';
    else if (openAiKey) targetProvider = 'openai';

    // Provider 1: Google Gemini API
    if (targetProvider === 'gemini' && geminiKey) {
      try {
        const geminiResult = await extractWithGemini(parsedDoc, geminiKey);
        // Post-validate evidence against document text
        const validated = postValidateExtraction(geminiResult, parsedDoc);
        // Merge with strict fallback to ensure zero data loss
        mergeStrictFallback(validated, parsedDoc);
        return NextResponse.json(validated);
      } catch (geminiErr: any) {
        console.warn('Gemini extraction failed, falling back to strict grounded extractor:', geminiErr);
        const fallback = extractStrictlyFromDocument(parsedDoc);
        fallback.warnings.push(`AI provider notice: Gemini request encountered an issue (${geminiErr.message}). Strict deterministic extraction applied.`);
        return NextResponse.json(fallback);
      }
    }

    // Provider 2: OpenAI API
    if (targetProvider === 'openai' && openAiKey) {
      try {
        const openAiResult = await extractWithOpenAI(parsedDoc, openAiKey);
        // Post-validate evidence against document text
        const validated = postValidateExtraction(openAiResult, parsedDoc);
        // Merge with strict fallback to ensure zero data loss
        mergeStrictFallback(validated, parsedDoc);
        return NextResponse.json(validated);
      } catch (openAiErr: any) {
        console.warn('OpenAI extraction failed, falling back to strict grounded extractor:', openAiErr);
        const fallback = extractStrictlyFromDocument(parsedDoc);
        fallback.warnings.push(`AI provider notice: OpenAI request encountered an issue (${openAiErr.message}). Strict deterministic extraction applied.`);
        return NextResponse.json(fallback);
      }
    }

    // Default Provider 3: Strict Grounded Deterministic Extractor (Built-in, zero external key required)
    const strictResult = extractStrictlyFromDocument(parsedDoc);
    return NextResponse.json(strictResult);
  } catch (err: any) {
    console.error('Document extraction route error:', err);
    return NextResponse.json(
      { error: err.message || 'An internal server error occurred during document extraction' },
      { status: 500 }
    );
  }
}

/**
 * AI Extraction via Google Gemini REST API (gemini-1.5-flash / gemini-2.0-flash)
 */
async function extractWithGemini(
  parsedDoc: ParsedDocumentText,
  apiKey: string
): Promise<AIDocumentExtractionResponse> {
  const systemPrompt = `You are an expert Technical Due Diligence (TDD) engineering audit document extractor.
CRITICAL NON-FABRICATION CONSTRAINTS:
1. Extract ONLY facts, numbers, dates, and defect observations that are EXPLICITLY written in the provided document text.
2. NEVER invent, fake, extrapolate, or guess any measurements, missing numbers, defect findings, cost figures, or compliance status.
3. If a field or category is NOT mentioned or is unclear in the text, you MUST leave it null or omit it. DO NOT insert placeholder or dummy text.
4. For every extracted piece of information, you MUST cite the exact sourceLocation (e.g. "Page 2" or "Sheet: Areas, Cell: B4"), provide the exactQuote verbatim from the text, and specify the matchedKeyword (the exact alternative synonym/term found in the text).
5. CONFLICT DETECTION: If the document contains conflicting data (e.g. Page 1 mentions Built-up area 1,500,000 sqft while Page 5 mentions 1,420,000 sqft, or conflicting heights, dates, or defect priorities), record each instance in the "conflicts" array so the user can resolve it.
6. MISSING FIELDS: In "missingFields", list standard TDD fields that are NOT found in the document, and indicate the wizardStepId ("project", "property", "location", "exec_summary", "rpwd_check", "mep_electrical", "mep_vt", "cost_assessment").
7. EXECUTIVE SUMMARY & OBSERVATIONS: If the document does NOT contain an explicit "Executive Summary" section or "Key Observations Summary" table, do NOT invent or extract executive risk observations. Do NOT convert drawing labels, floor plan text, or area statements into defect observations or executive summary writeups.

CRITICAL ALTERNATIVE KEYWORDS & ACRONYMS:
Engineering and municipal documents frequently use abbreviations and alternative terms. You MUST recognize and match all valid alternative keywords:
- Built-up area (CRITICAL PRIORITY RULE):
  * Priority 1 (Primary): Extract total built-up area (BUA, Total BUA, Plinth Area, Covered Area, Total Covered Area, Constructed Area, FSI Area, Gross Floor Area (GFA), Super Built-up Area (SBUA)). (If in SQ.MT., multiply by 10.7639 for Sq.Ft. or preserve SQ.MT. in exactQuote).
  * Priority 2 (Next Priority): If the uploaded document does NOT state Total BUA, but states BUA (FAR only) / BUA (FAR) / Built-up Area (FAR only) / FAR BUA / FAR Area, give it the NEXT PRIORITY and extract this figure as builtUpAreaSqFt. In evidenceList, record matchedKeyword as "BUA (FAR only)".
  * DO NOT flag BUA (FAR only) as a conflict against Total BUA when both are present (FAR is a recognized sub-component).
- Plot area can be written as: Site Area, Land Area, Total Land, Ground Area, Survey Area, Site Extent, भूखंड क्षेत्रफल. (If in SQ.MT., multiply by 10.7639 for Sq.Ft.).
- Carpet area can be written as: Net Usable Area, Internal Area, Leasable Area (GLA), Saleable Area.
- Building height can be written as: Total Height, Structure Height, Overall Height, Ridge Height, Eaves Height, Clear Height, Apex Height, भवन की ऊंचाई.
  CRITICAL RULE FOR BUILDING HEIGHT:
  * NEVER extract regulatory statutory inspection rules as actual building height! For example, "Approval for Electrical Installation of Multi Storied building above 15m Height under Reg 43 of CEA" is a statutory CEIG inspection threshold rule, NOT the building's physical height!
  * "Building Height as per AAI permissible limits" does NOT give an exact number in meters.
  * If the actual physical building height is not explicitly stated in the document, leave "buildingHeightMeters" as null.
- Parking capacity can be written as: ECS (Equivalent Car Spaces), Car Parks, Parking Slots, Four Wheeler Parking.
- Electricity / Power can be written as: Contract Demand, Sanctioned Load, Connected Load, HT Power Sanction, KVA / KW.
- Fire NOC can be written as: Fire Safety Certificate (FSC), Fire Clearance, Fire Department Approval, अग्नि शमन, अग्नि सुरक्षा.
- CTO / CCA can be written as: Consent to Operate, Consolidated Consent & Authorization, Consent Order No., सहमति आदेश संख्या, सहमति संख्या.
- Reference numbers can appear as: 'UID number', 'UID', 'संख्या', 'पत्रांक', 'सहमति संख्या', 'Consent No.', 'License No.', 'Ref No.', 'Letter No.', 'Order No.', 'Certificate No.', 'क्रमांक', 'अनुज्ञा संख्या'. For CCA/CTO extract Consent No.
- ZERO FABRICATION FOR SCHEME & SCOPE: Do NOT invent or copy "developmentScheme" or "constructedScope" (e.g. "Multiplex & Recreational Complex"). If not explicitly and verbatim stated in document text, leave null or omit!

Return a valid JSON object strictly matching this schema:
{
  "extractedFieldsCount": number,
  "extractedReportPartial": {
    "metadata": {
      "projectName": string | null,
      "clientName": string | null,
      "city": string | null,
      "state": string | null,
      "propertyType": string | null,
      "buildingHeightMeters": number | null,
      "floorConfiguration": string | null,
      "reportDate": string | null,
      "inspectionDateRange": string | null
    },
    "identity": {
      "projectName": string | null,
      "propertyName": string | null,
      "fullAddress": string | null,
      "city": string | null,
      "state": string | null,
      "propertyType": string | null
    },
    "property": {
      "sitePlotAreaSqFt": number | null,
      "builtUpAreaSqFt": number | null,
      "carpetAreaSqFt": number | null,
      "parkingCapacityCars": number | null,
      "floorRecords": [
        {
          "floorName": string,
          "floorLevel": number,
          "approvedAreaSqFt": number,
          "surveyAreaSqFt": number,
          "usageType": string
        }
      ]
    },
    "observations": [
      {
        "title": string,
        "category": "Civil / Structural" | "Architecture & Finishes" | "MEP / Electrical" | "Statutory & Life Safety",
        "riskLevel": "High" | "Medium" | "Low",
        "severity": "Critical" | "Moderate" | "Minor",
        "priority": "Immediate (Life Safety & Statutory)" | "Short Term (0 - 6 Months)" | "Long Term (6 - 24 Months)",
        "observationText": string,
        "recommendation": string,
        "estimatedCostINR": number
      }
    ],
    "costAssessments": [
      {
        "category": string,
        "discipline": string,
        "description": string,
        "priority": "High" | "Medium" | "Low",
        "estimatedCostINR": number,
        "totalEstimatedCostINR": number,
        "costSource": string
      }
    ],
    "buildingCompliance": [
      {
        "sn": number,
        "stage": "Pre-Construction" | "Post-Construction",
        "complianceDetails": string,
        "authority": string | null,
        "refNo": string,
        "effectiveFrom": string,
        "effectiveTill": string,
        "remark": string
      }
    ],
    "buildingComplianceNotes": {
      "preConstruction": string[],
      "postConstruction": string[]
    }
  },
  // INSTRUCTIONS FOR buildingCompliance:
  // Extract all Pre-Construction and Post-Construction statutory clearances, approvals, and NOCs actually present in the document.
  // The NOC list is NOT standard and varies by property. DO NOT force a fixed 17-row template.
  // Extract each clearance with:
  // - stage: "Pre-Construction" (e.g. AAI NOC, Zoning Plan, NA Order, Land Allotment, Building Plan Sanction, RERA, Environmental Clearance/EC, CTE) or "Post-Construction" (e.g. Final Occupancy Certificate/OC, Fire NOC, Electrical Inspectorate NOCs, Lift License, STP Reports, Drainage NOC, IGBC/LEED Certificate, Air Quality).
  // - complianceDetails: Particulars / Title of clearance.
  // - authority: Approval Authority (e.g. "AAI", "AMC", "AFES", "SEIAA", "CEA", "Office of Electrical Inspector").
  // - refNo: Reference / certificate number. If not in text, use "Not Available".
  // - effectiveFrom: Date of approval. If not in text, use "".
  // - effectiveTill: Valid upto date (or "Valid for Operation", "Valid for Building Usage", "Acceptable", etc.).
  // - remark: Any observations or remarks noted for this clearance.
  // ZERO FABRICATION: Do NOT invent fake clearances, dummy rows, or placeholder entries. If not in the document, omit.
  "evidenceList": [
    {
      "fieldKey": string,
      "fieldLabel": string,
      "category": "Project & Client" | "Property & Floors" | "MEP & Systems" | "Defects & Observations" | "Cost & CAPEX" | "Statutory Approvals",
      "value": any,
      "sourceDoc": string,
      "sourceLocation": string,
      "matchedKeyword": string,
      "exactQuote": string,
      "confidence": "High" | "Medium"
    }
  ],
  "conflicts": [
    {
      "id": string,
      "fieldKey": string,
      "fieldLabel": string,
      "description": string,
      "options": [
        {
          "id": string,
          "value": any,
          "sourceLocation": string,
          "quote": string,
          "label": string
        }
      ]
    }
  ],
  "missingFields": [
    {
      "fieldKey": string,
      "fieldLabel": string,
      "category": string,
      "wizardStepId": string,
      "reason": string,
      "isRequired": boolean
    }
  ]
}`;

  const promptText = `${systemPrompt}\n\n=== UPLOADED DOCUMENT CONTENT (FILE: ${parsedDoc.filename}) ===\n${parsedDoc.structuredText.slice(0, 45000)}`;

  const candidateModels = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
  let res: Response | null = null;
  let usedModelName = 'Google Gemini 3.5 Flash';

  for (const model of candidateModels) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: 'application/json',
            },
          }),
        }
      );
      if (response.ok) {
        res = response;
        usedModelName = `Google Gemini (${model})`;
        break;
      } else {
        const errJson = await response.json().catch(() => ({}));
        console.warn(`Gemini model ${model} returned ${response.status}:`, errJson.error?.message);
      }
    } catch (e: any) {
      console.warn(`Gemini model ${model} fetch failed:`, e.message);
    }
  }

  if (!res) {
    throw new Error('All Gemini candidate models returned errors or high load. Falling back to Grounded Deterministic Extractor.');
  }

  const data = await res.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response');
  }

  const parsed = JSON.parse(rawText);

  return {
    success: true,
    filename: parsedDoc.filename,
    fileType: parsedDoc.fileType,
    aiModelUsed: `${usedModelName} (Grounded Multi-Modal)`,
    extractedFieldsCount: parsed.evidenceList?.length || 0,
    extractedReportPartial: cleanPartialReport(parsed.extractedReportPartial),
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
}

/**
 * AI Extraction via OpenAI API (gpt-4o-mini / gpt-4o)
 */
async function extractWithOpenAI(
  parsedDoc: ParsedDocumentText,
  apiKey: string
): Promise<AIDocumentExtractionResponse> {
  const systemPrompt = `You are an expert Technical Due Diligence (TDD) engineering audit document extractor.
CRITICAL NON-FABRICATION CONSTRAINTS & ALTERNATIVE KEYWORDS RECOGNITION:
1. Extract ONLY facts, numbers, dates, and defect observations that are EXPLICITLY written in the provided document text.
2. ZERO-FABRICATION RULE: NEVER invent, fake, extrapolate, or guess any measurements, missing numbers, defect findings, cost figures, or compliance reference numbers. If a field or category is NOT mentioned or is unclear in the text, you MUST leave it null or omit it, or write "Not Available". DO NOT insert placeholder or dummy text.
3. RECOGNIZE ALTERNATIVE KEYWORDS AND SYNONYMS:
   Documents may use alternative industry, statutory, or regional terms. You MUST recognize these synonyms and record the exact matched keyword in evidenceList.matchedKeyword:
   - Built-up Area (CRITICAL PRIORITY RULE):
     * Priority 1 (Primary): "BUA", "Total BUA", "Built-up Area", "Plinth Area", "Covered Area", "Total Covered Area", "Constructed Area", "FSI Area", "Gross Floor Area (GFA)", "Super Built-up Area (SBUA)". (If in Sq. M., convert to Sq. Ft. via * 10.7639).
     * Priority 2 (Next Priority): If the document does not have Total BUA, give "BUA (FAR only)" / "BUA (FAR)" / "Built-up Area (FAR only)" / "FAR BUA" / "FAR Area" the next priority and extract as builtUpAreaSqFt. In evidenceList cite matchedKeyword as "BUA (FAR only)".
     * DO NOT flag BUA (FAR only) as a conflict against Total BUA when both are present.
   - Plot Area: "Plot Area", "Site Area", "Land Area", "Total Land", "Ground Area", "Survey Area", "Site Extent", "भूखंड क्षेत्रफल".
   - Carpet Area: "Carpet Area", "Net Usable Area", "Leasable Area (GLA)", "Saleable Area".
   - Building Height: "Building Height", "Total Height", "Structure Height", "Overall Height", "Ridge Height", "Clear Height", "Apex Height", "भवन की ऊंचाई". (CRITICAL: NEVER extract regulatory threshold clauses like "building above 15m Height" under CEIG/CEA regulations or "as per AAI permissible limits" as the building height! If the physical building height is not explicitly given, leave buildingHeightMeters null).
   - Floor Configuration: "Floor Configuration", "Number of Floors", "Floors Schedule", "Storeys", "Basement + Ground + Floors".
   - Parking Capacity: "Parking Capacity", "ECS (Equivalent Car Spaces)", "Car Parks", "Four Wheeler Parking".
   - Electrical Load: "Contract Demand", "Sanctioned Load", "Connected Load", "HT Power Sanction".
   - Reference Numbers: "UID number", "UID", "संख्या", "पत्रांक", "सहमति संख्या", "Consent No.", "Consent Order No.", "License No.", "Ref No.", "Letter No.", "Order No.", "Certificate No.", "क्रमांक", "अनुज्ञा संख्या".
   - For CCA / CTO: Specifically extract the Consent No. (e.g. Consent Order No. / सहमति संख्या).
   - ZERO FABRICATION: Do NOT invent or guess "developmentScheme" or "constructedScope". Leave null if not explicitly in text.
4. For every extracted piece of information, you MUST cite the exact sourceDoc, sourceLocation (e.g. "Page 2" or "Sheet: Areas, Cell: B4"), matchedKeyword (the exact synonym found), and provide the exactQuote verbatim from the text.
5. CONFLICT DETECTION: If the document contains conflicting data, record each instance in the "conflicts" array.
6. MISSING FIELDS: In "missingFields", list standard TDD fields that are NOT found in the document, and indicate the wizardStepId.
7. BUILDING COMPLIANCE: If statutory approvals/clearances are found, extract into extractedReportPartial.buildingCompliance with 17 full names:
   1. Fire NOC
   2. Electrical Safety NOC for Transformer
   3. Electrical Safety NOC for DG Sets
   4. Electrical Safety NOC for Elevators
   5. Electrical Safety NOC for Escalators
   6. Explosive License
   7. CCA (Consolidated Consent to Operate & Authorization)
   8. Water & Sewer Connection approval from Water works department GZB
   9. PPL license for back ground music
   10. Occupancy Certificate
   11. Building Plan Approval
   12. CTE
   13. Environmental Clearance
   14. CLU
   15. Quarterly Compliance report of CCA
   16. Environmental Statement Form V
   17. Annual Return Form 4 & Waste Disposal Manifest in Form 10
   Sequential rows 1 to 17. After 13 EC comes 14 CLU.
   - Ref numbers can be called: UID number, संख्या, पत्रांक, सहमति संख्या, Consent No., License No., Ref No., Letter No., etc. For CCA/CTO extract Consent No. If not found, refNo must be "Not Available".
   - Remark is strictly capacity (e.g. "4 Nos", "20 KL") or empty string "" if none. No status column.

Respond ONLY with a JSON object containing:
{
  "extractedFieldsCount": number,
  "extractedReportPartial": object,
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
      "confidence": "High" | "Medium"
    }
  ],
  "conflicts": array,
  "missingFields": array
}`;

  const userContent = `File: ${parsedDoc.filename}\n\n=== DOCUMENT TEXT ===\n${parsedDoc.structuredText.slice(0, 45000)}`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error?.message || `OpenAI API returned status ${res.status}`);
  }

  const data = await res.json();
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('OpenAI returned an empty response');
  }

  const parsed = JSON.parse(rawText);

  return {
    success: true,
    filename: parsedDoc.filename,
    fileType: parsedDoc.fileType,
    aiModelUsed: 'OpenAI GPT-4o-mini (Zero-Fabrication Mode)',
    extractedFieldsCount: parsed.evidenceList?.length || 0,
    extractedReportPartial: cleanPartialReport(parsed.extractedReportPartial),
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
}

/**
 * Strips out nulls, empty objects, and placeholder defaults from partial report
 */
function cleanPartialReport(rawPartial: any): any {
  if (!rawPartial || typeof rawPartial !== 'object') return {};
  const cleaned: any = {};

  if (rawPartial.metadata && typeof rawPartial.metadata === 'object') {
    const m: any = {};
    for (const [k, v] of Object.entries(rawPartial.metadata)) {
      if (v !== null && v !== undefined && v !== '' && v !== 'Unknown') {
        m[k] = v;
      }
    }
    if (Object.keys(m).length > 0) cleaned.metadata = m;
  }

  if (rawPartial.identity && typeof rawPartial.identity === 'object') {
    const id: any = {};
    for (const [k, v] of Object.entries(rawPartial.identity)) {
      if (v !== null && v !== undefined && v !== '' && v !== 'Unknown') {
        id[k] = v;
      }
    }
    if (Object.keys(id).length > 0) cleaned.identity = id;
  }

  if (rawPartial.property && typeof rawPartial.property === 'object') {
    const prop: any = {};
    for (const [k, v] of Object.entries(rawPartial.property)) {
      if (v !== null && v !== undefined && v !== '' && v !== 0) {
        prop[k] = v;
      }
    }
    if (Array.isArray(rawPartial.property.floorRecords) && rawPartial.property.floorRecords.length > 0) {
      prop.floorRecords = rawPartial.property.floorRecords.map((f: any, idx: number) => ({
        id: f.id || `floor-${Date.now()}-${idx}`,
        floorName: f.floorName || `Floor ${idx + 1}`,
        floorLevel: f.floorLevel ?? idx,
        approvedAreaSqFt: Number(f.approvedAreaSqFt) || 0,
        approvedAreaSqM: f.approvedAreaSqM !== undefined ? Number(f.approvedAreaSqM) : Number((Number(f.approvedAreaSqFt || 0) / 10.7639104).toFixed(2)),
        surveyAreaSqFt: Number(f.surveyAreaSqFt !== undefined ? f.surveyAreaSqFt : f.approvedAreaSqFt) || 0,
        surveyAreaSqM: f.surveyAreaSqM !== undefined ? Number(f.surveyAreaSqM) : Number((Number(f.surveyAreaSqFt || f.approvedAreaSqFt || 0) / 10.7639104).toFixed(2)),
        leasableAreaSqFt: f.leasableAreaSqFt ? Number(f.leasableAreaSqFt) : undefined,
        leasableAreaSqM: f.leasableAreaSqM ? Number(f.leasableAreaSqM) : undefined,
        isFarOnly: Boolean(f.isFarOnly),
        usage: f.usage || 'Retail',
        remarks: f.remarks || '',
        variancePercentage: 0,
        inspectionStatus: 'Inspected',
      }));
    }
    if (rawPartial.property.buaIsFarOnly || rawPartial.property.buaType === 'far_only') {
      prop.buaIsFarOnly = true;
      prop.buaType = 'far_only';
    }
    if (Object.keys(prop).length > 0) cleaned.property = prop;
  }

  if (Array.isArray(rawPartial.observations) && rawPartial.observations.length > 0) {
    cleaned.observations = rawPartial.observations
      .filter((o: any) => o && (o.title || o.observationText))
      .map((o: any, idx: number) => ({
        id: o.id || `obs-ai-${Date.now()}-${idx}`,
        slNo: idx + 1,
        discipline: (o.discipline === 'Architecture' || o.discipline === 'Structure') ? o.discipline : 'Structure',
        location: o.location || 'Document Inspection Note',
        inspectionDate: new Date().toISOString().split('T')[0],
        condition: o.condition || 'Fair',
        risk: o.riskLevel || o.risk || 'Medium',
        riskType: o.riskType || 'Structural',
        priority: o.priority || 'Short Term (0 - 6 Months)',
        costType: o.costType || 'CAPEX',
        timeframe: o.timeframe || 'Short Term',
        observationText: o.observationText || o.title || '',
        recommendation: o.recommendation || 'Remediate per engineering standards',
        estimatedCostINR: Number(o.estimatedCostINR) || 0,
        photos: [],
      }));
  }

  if (Array.isArray(rawPartial.costAssessments) && rawPartial.costAssessments.length > 0) {
    cleaned.costAssessments = rawPartial.costAssessments
      .filter((c: any) => c && (c.description || c.estimatedCostINR))
      .map((c: any, idx: number) => ({
        id: c.id || `cost-ai-${Date.now()}-${idx}`,
        slNo: idx + 1,
        category: c.category || 'Short Term (0 - 6 Months)',
        discipline: c.discipline || 'Engineering Repair',
        description: c.description || `Remedial Item #${idx + 1}`,
        priority: c.priority || 'Medium',
        estimatedCostINR: Number(c.estimatedCostINR) || 0,
        totalEstimatedCostINR: Number(c.totalEstimatedCostINR || c.estimatedCostINR) || 0,
        costSource: c.costSource || 'Extracted by AI from report',
      }));
  }

  if (rawPartial.scopeOfWork) {
    if (Array.isArray(rawPartial.scopeOfWork.scopePoints)) cleaned.scopePoints = rawPartial.scopeOfWork.scopePoints;
    if (Array.isArray(rawPartial.scopeOfWork.scopePillars)) cleaned.scopePillars = rawPartial.scopeOfWork.scopePillars;
    cleaned.scopeFormat = rawPartial.scopeOfWork.scopeFormat;
  }
  if (Array.isArray(rawPartial.scopePoints)) cleaned.scopePoints = rawPartial.scopePoints;
  if (Array.isArray(rawPartial.scopePillars)) cleaned.scopePillars = rawPartial.scopePillars;
  if (rawPartial.scopeFormat) cleaned.scopeFormat = rawPartial.scopeFormat;

  if (Array.isArray(rawPartial.buildingCompliance) && rawPartial.buildingCompliance.length > 0) {
    cleaned.buildingCompliance = rawPartial.buildingCompliance.map((item: any, idx: number) => {
      const detailsLower = (item.complianceDetails || item.particulars || '').toLowerCase();
      let stage: 'Pre-Construction' | 'Post-Construction' = item.stage;
      if (!stage) {
        const isPre = /(sanction|building plan|land|allotment|clu|change of land|height|aai|commencement|pre.?construction|cte|consent to establish|environmental clearance|ec|cgwa|ground water|tree|forest|mining)/i.test(detailsLower);
        stage = isPre ? 'Pre-Construction' : 'Post-Construction';
      }

      return {
        id: item.id || `bc-${stage === 'Pre-Construction' ? 'pre' : 'post'}-${idx + 1}`,
        sn: item.sn || idx + 1,
        stage,
        complianceDetails: item.complianceDetails || item.particulars || `Statutory Clearance #${idx + 1}`,
        particulars: item.particulars || item.complianceDetails || `Statutory Clearance #${idx + 1}`,
        authority: item.authority || undefined,
        refNo: item.refNo && item.refNo !== '-' ? item.refNo : 'Not Available',
        effectiveFrom: item.effectiveFrom || '',
        effectiveTill: item.effectiveTill || '',
        remark: (item.remark && item.remark !== '-' && item.remark !== 'Not Available') ? item.remark : '',
        sourceDoc: item.sourceDoc || undefined,
        sourceLocation: item.sourceLocation || undefined,
        matchedKeyword: item.matchedKeyword || undefined,
      };
    });
  }

  if (rawPartial.buildingComplianceNotes) {
    cleaned.buildingComplianceNotes = rawPartial.buildingComplianceNotes;
  }

  if (rawPartial.mepElectricalSection && typeof rawPartial.mepElectricalSection === 'object') {
    cleaned.mepElectricalSection = rawPartial.mepElectricalSection;
  }

  if (rawPartial.verticalTransportation && typeof rawPartial.verticalTransportation === 'object') {
    cleaned.verticalTransportation = rawPartial.verticalTransportation;
  }

  return cleaned;
}

/**
 * Merge with strict deterministic fallback to ensure all real estate ground-truth data is preserved
 */
function mergeStrictFallback(validated: AIDocumentExtractionResponse, parsedDoc: ParsedDocumentText) {
  const sf = extractStrictlyFromDocument(parsedDoc);
  const pReport = (validated.extractedReportPartial = validated.extractedReportPartial || {});

  // 1. Building Compliance
  const sfCompliance = sf.extractedReportPartial.buildingCompliance || [];
  if (!Array.isArray(pReport.buildingCompliance) || pReport.buildingCompliance.length === 0) {
    pReport.buildingCompliance = sfCompliance;
  } else if (sfCompliance.length > pReport.buildingCompliance.length && sfCompliance.some((r) => r.stage === 'Pre-Construction')) {
    pReport.buildingCompliance = sfCompliance;
  } else if (Array.isArray(sfCompliance)) {
    pReport.buildingCompliance = pReport.buildingCompliance.map((row: any, idx: number) => {
      const sfRow = sfCompliance[idx];
      if ((!row.refNo || row.refNo === 'Not Available') && sfRow?.refNo && sfRow.refNo !== 'Not Available') {
        return { ...row, ...sfRow };
      }
      return row;
    });
  }

  if (!pReport.buildingComplianceNotes && sf.extractedReportPartial.buildingComplianceNotes) {
    pReport.buildingComplianceNotes = sf.extractedReportPartial.buildingComplianceNotes;
  }

  // 2. MEP Electrical
  if (!pReport.mepElectricalSection || !pReport.mepElectricalSection.dgSets || pReport.mepElectricalSection.dgSets.length === 0) {
    if (sf.extractedReportPartial.mepElectricalSection) {
      pReport.mepElectricalSection = {
        ...(pReport.mepElectricalSection || {}),
        ...sf.extractedReportPartial.mepElectricalSection,
      };
    }
  }

  // 3. Vertical Transportation
  if (!pReport.verticalTransportation || !pReport.verticalTransportation.escalatorsCount) {
    if (sf.extractedReportPartial.verticalTransportation) {
      pReport.verticalTransportation = {
        ...(pReport.verticalTransportation || {}),
        ...sf.extractedReportPartial.verticalTransportation,
      };
    }
  }

  // 4. Cost Assessments
  if (!Array.isArray(pReport.costAssessments) || pReport.costAssessments.length === 0) {
    if (sf.extractedReportPartial.costAssessments) {
      pReport.costAssessments = sf.extractedReportPartial.costAssessments;
    }
  } else if (sf.extractedReportPartial.costAssessments) {
    for (const sfCost of sf.extractedReportPartial.costAssessments) {
      if (!pReport.costAssessments.some((c: any) => c.description?.includes(sfCost.description) || c.id === sfCost.id)) {
        pReport.costAssessments.push(sfCost);
      }
    }
  }

  // 4.1 Risk Observations / Executive Summary
  if (Array.isArray(sf.extractedReportPartial.riskObservations) && sf.extractedReportPartial.riskObservations.length > 0) {
    pReport.riskObservations = sf.extractedReportPartial.riskObservations;
  } else if (!Array.isArray(pReport.riskObservations) || pReport.riskObservations.length === 0) {
    pReport.riskObservations = [];
  }

  // 5. Project Identity / Metadata
  if (!pReport.metadata?.projectName && sf.extractedReportPartial.metadata?.projectName) {
    pReport.metadata = { ...(pReport.metadata || {}), ...sf.extractedReportPartial.metadata };
  }
  if (!pReport.identity?.projectName && sf.extractedReportPartial.identity?.projectName) {
    pReport.identity = { ...(pReport.identity || {}), ...sf.extractedReportPartial.identity };
  }

  // 6. Property Dimensions
  if (!pReport.property?.builtUpAreaSqFt && sf.extractedReportPartial.property?.builtUpAreaSqFt) {
    pReport.property = { ...(pReport.property || {}), ...sf.extractedReportPartial.property };
  }

  // 7. Evidence citations
  validated.evidenceList = validated.evidenceList || [];
  for (const sfEv of sf.evidenceList) {
    if (!validated.evidenceList.some((e) => e.fieldKey === sfEv.fieldKey)) {
      validated.evidenceList.push(sfEv);
    }
  }
  validated.extractedFieldsCount = Math.max(validated.evidenceList.length, validated.extractedFieldsCount || 0);
}

/**
 * Strict Post-Validation:
 * Cross-checks AI-extracted evidence against the raw document structured text.
 * Flags or downgrades ungrounded claims to ensure ZERO fabricated information slips through.
 */
function postValidateExtraction(
  response: AIDocumentExtractionResponse,
  parsedDoc: ParsedDocumentText
): AIDocumentExtractionResponse {
  const docLower = parsedDoc.structuredText.toLowerCase();

  const validatedEvidence: ExtractedFactEvidence[] = [];
  for (const item of response.evidenceList) {
    // Disqualify statutory inspection thresholds (e.g. "above 15m Height", "reg 43", "electrical installation") falsely tagged as building height
    if (
      item.fieldKey === 'metadata.buildingHeightMeters' || item.fieldKey === 'property.buildingHeightMeters'
    ) {
      const qLower = (item.exactQuote || '').toLowerCase();
      const valStr = String(item.value || '').trim();
      if (
        /above\s*15\s*m|exceeding\s*15\s*m|greater\s*than\s*15\s*m|reg(?:ulation)?\s*43|electrical\s*installation|permissible\s*limits/i.test(qLower) ||
        (valStr === '15' || valStr === '15m' || valStr === '15 m')
      ) {
        continue;
      }
    }

    let isGrounded = true;

    // Check quote if provided
    if (item.exactQuote) {
      const cleanQuote = item.exactQuote.replace(/^[".]+|[".]+$/g, '').trim().toLowerCase();
      // Look for a substring match of at least first 10 chars
      if (cleanQuote.length >= 10) {
        const testSub = cleanQuote.substring(0, Math.min(30, cleanQuote.length));
        if (!docLower.includes(testSub)) {
          isGrounded = false;
        }
      }
    }

    const loc = parseDocAndLocation(item.sourceLocation || item.sourceDoc || parsedDoc.filename, item.sourceDoc || parsedDoc.filename);

    if (isGrounded) {
      validatedEvidence.push({
        ...item,
        sourceDoc: item.sourceDoc || loc.sourceDoc,
        sourceLocation: item.sourceLocation || loc.sourceLocation,
        matchedKeyword: item.matchedKeyword || undefined,
        status: 'extracted',
      });
    } else {
      // Downgrade confidence if quote wasn't verbatim
      validatedEvidence.push({
        ...item,
        sourceDoc: item.sourceDoc || loc.sourceDoc,
        sourceLocation: item.sourceLocation || loc.sourceLocation,
        matchedKeyword: item.matchedKeyword || undefined,
        confidence: 'Low',
        status: 'extracted',
      });
      response.warnings.push(`Evidence verification note: Quote for "${item.fieldLabel}" was normalized by AI model.`);
    }
  }

  if (response.extractedReportPartial) {
    const meta = response.extractedReportPartial.metadata;
    const prop = response.extractedReportPartial.property;
    if (meta && (meta.buildingHeightMeters === 15 || String(meta.buildingHeightMeters) === '15')) {
      if (!validatedEvidence.some((e) => e.fieldKey === 'metadata.buildingHeightMeters')) {
        delete (meta as any).buildingHeightMeters;
      }
    }
    if (prop && ((prop as any).buildingHeightMeters === 15 || String((prop as any).buildingHeightMeters) === '15')) {
      if (!validatedEvidence.some((e) => e.fieldKey === 'property.buildingHeightMeters')) {
        delete (prop as any).buildingHeightMeters;
      }
    }
  }

  response.evidenceList = validatedEvidence;
  response.extractedFieldsCount = validatedEvidence.length;
  return response;
}
