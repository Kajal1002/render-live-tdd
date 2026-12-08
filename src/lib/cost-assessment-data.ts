import { StandardCostAssessmentData } from './types';

export const round2 = (n: number): number => {
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
};

export const formatLakhINR = (n: number | null | undefined, blankIfZero = false): string => {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  if (blankIfZero && Math.abs(n) < 0.0001) return '';
  return round2(n).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const STANDARD_COST_ASSESSMENT_NOTES: string[] = [
  'The above cost is Exclusive of Taxes.',
  'Detailed cost assessment to be prepared at based on specialist Consultant’s design and actual quantities before execution',
  'The life cycle audit is done keeping the present condition of the asset and other relevant parameters such as Aging, Environment, Ambient temp etc as with the current operational condition, This does not guarantee suggested life as a constant as with varied environmental and operational factors',
];

export const emptyStandardCostAssessment: StandardCostAssessmentData = {
  civilRows: [],
  civilContingencyPercent: 5,
  civilAutoContingency: true,
  civilManualContingencyImm: null,
  civilManualContingencyGood: null,
  mepRows: [],
  mepContingencyPercent: 5,
  mepAutoContingency: true,
  mepManualContingencyCapex: null,
  mepManualContingencyOpex: null,
};

export const defaultStandardCostAssessment: StandardCostAssessmentData = {
  civilRows: [
    {
      id: 'civil-1',
      slNo: '1',
      particulars: 'Approval',
      immediately: null,
      goodToHave: null,
      directTotal: 195.0,
    },
    {
      id: 'civil-2',
      slNo: '2',
      particulars: 'Architecture',
      immediately: 14.47,
      goodToHave: 94.8,
      directTotal: null,
    },
    {
      id: 'civil-3',
      slNo: '3',
      particulars: 'Structure',
      immediately: 105.49,
      goodToHave: 347.06,
      directTotal: null,
    },
  ],
  civilContingencyPercent: 5,
  civilAutoContingency: true,
  civilManualContingencyImm: null,
  civilManualContingencyGood: null,
  mepRows: [
    {
      id: 'mep-5',
      slNo: '5',
      particulars: 'MEP Services (Building and External area)',
      capex: null,
      opex: null,
      isHeaderRow: true,
    },
    {
      id: 'mep-5-1',
      slNo: '5.1',
      particulars: '-Electrical',
      capex: 733.72,
      opex: 146.24,
    },
    {
      id: 'mep-5-2',
      slNo: '5.2',
      particulars: '-HVAC',
      capex: 393.0,
      opex: 59.41,
    },
    {
      id: 'mep-5-3',
      slNo: '5.3',
      particulars: '-PHE',
      capex: 91.39,
      opex: 12.98,
    },
    {
      id: 'mep-5-4',
      slNo: '5.4',
      particulars: '-Fire fighting System',
      capex: 85.86,
      opex: 15.34,
    },
  ],
  mepContingencyPercent: 5,
  mepAutoContingency: true,
  mepManualContingencyCapex: null,
  mepManualContingencyOpex: null,
};

export interface ComputedCivilRow {
  id: string;
  slNo: string;
  particulars: string;
  immediately: number | null;
  goodToHave: number | null;
  directTotal: number | null;
  usesDirectTotal: boolean;
  rowTotal: number;
}

export interface ComputedMepRow {
  id: string;
  slNo: string;
  particulars: string;
  isHeaderRow: boolean;
  capex: number | null;
  opex: number | null;
  rowTotal: number | null;
}

export function computeCostAssessmentTables(raw?: StandardCostAssessmentData) {
  const data = raw || emptyStandardCostAssessment;
  const civilRowsInput = Array.isArray(data.civilRows) ? data.civilRows : [];

  const computedCivilRows: ComputedCivilRow[] = civilRowsInput.map((row) => {
    const imm = row.immediately !== null && row.immediately !== undefined ? round2(Number(row.immediately) || 0) : null;
    const good = row.goodToHave !== null && row.goodToHave !== undefined ? round2(Number(row.goodToHave) || 0) : null;
    const direct = row.directTotal !== null && row.directTotal !== undefined ? round2(Number(row.directTotal) || 0) : null;

    const hasImmOrGood = (imm !== null && imm > 0) || (good !== null && good > 0);
    const usesDirectTotal = !hasImmOrGood && direct !== null && direct > 0;
    const rowTotal = usesDirectTotal
      ? round2(direct || 0)
      : round2((imm || 0) + (good || 0));

    return {
      id: row.id,
      slNo: row.slNo,
      particulars: row.particulars,
      immediately: imm,
      goodToHave: good,
      directTotal: direct,
      usesDirectTotal,
      rowTotal,
    };
  });

  const civilPct = Number.isFinite(data.civilContingencyPercent) ? data.civilContingencyPercent : 5;
  const sumCivilImmBeforeCont = round2(
    computedCivilRows.reduce((acc, r) => acc + (r.immediately || 0), 0)
  );
  const sumCivilGoodBeforeCont = round2(
    computedCivilRows.reduce((acc, r) => acc + (r.goodToHave || 0), 0)
  );
  const sumDirectOnlyBeforeCont = round2(
    computedCivilRows.reduce((acc, r) => acc + (r.usesDirectTotal ? r.rowTotal : 0), 0)
  );

  const civilContImm =
    data.civilAutoContingency === false && data.civilManualContingencyImm !== null && data.civilManualContingencyImm !== undefined
      ? round2(Number(data.civilManualContingencyImm) || 0)
      : round2(sumCivilImmBeforeCont * (civilPct / 100));

  const civilContGood =
    data.civilAutoContingency === false && data.civilManualContingencyGood !== null && data.civilManualContingencyGood !== undefined
      ? round2(Number(data.civilManualContingencyGood) || 0)
      : round2(sumCivilGoodBeforeCont * (civilPct / 100));

  const civilContDirectPart = round2(sumDirectOnlyBeforeCont * (civilPct / 100));
  const civilContTotal = round2(civilContImm + civilContGood + civilContDirectPart);

  // Exact sums of displayed column cells
  const civilTotalImmediately = round2(sumCivilImmBeforeCont + civilContImm);
  const civilTotalGoodToHave = round2(sumCivilGoodBeforeCont + civilContGood);
  const civilGrandTotal = round2(
    computedCivilRows.reduce((acc, r) => acc + r.rowTotal, 0) + civilContTotal
  );

  // Table 2: MEP
  const mepRowsInput = Array.isArray(data.mepRows) ? data.mepRows : [];

  const computedMepRows: ComputedMepRow[] = mepRowsInput.map((row) => {
    if (row.isHeaderRow) {
      return {
        id: row.id,
        slNo: row.slNo,
        particulars: row.particulars,
        isHeaderRow: true,
        capex: null,
        opex: null,
        rowTotal: null,
      };
    }
    const capex = row.capex !== null && row.capex !== undefined ? round2(Number(row.capex) || 0) : 0;
    const opex = row.opex !== null && row.opex !== undefined ? round2(Number(row.opex) || 0) : 0;
    const rowTotal = round2(capex + opex);
    return {
      id: row.id,
      slNo: row.slNo,
      particulars: row.particulars,
      isHeaderRow: false,
      capex,
      opex,
      rowTotal,
    };
  });

  const mepPct = Number.isFinite(data.mepContingencyPercent) ? data.mepContingencyPercent : 5;
  const sumMepCapexBeforeCont = round2(
    computedMepRows.reduce((acc, r) => acc + (r.isHeaderRow ? 0 : r.capex || 0), 0)
  );
  const sumMepOpexBeforeCont = round2(
    computedMepRows.reduce((acc, r) => acc + (r.isHeaderRow ? 0 : r.opex || 0), 0)
  );

  const mepContCapex =
    data.mepAutoContingency === false && data.mepManualContingencyCapex !== null && data.mepManualContingencyCapex !== undefined
      ? round2(Number(data.mepManualContingencyCapex) || 0)
      : round2(sumMepCapexBeforeCont * (mepPct / 100));

  const mepContOpex =
    data.mepAutoContingency === false && data.mepManualContingencyOpex !== null && data.mepManualContingencyOpex !== undefined
      ? round2(Number(data.mepManualContingencyOpex) || 0)
      : round2(sumMepOpexBeforeCont * (mepPct / 100));

  const mepContTotal = round2(mepContCapex + mepContOpex);

  // Exact sums of displayed column cells
  const mepTotalCapex = round2(sumMepCapexBeforeCont + mepContCapex);
  const mepTotalOpex = round2(sumMepOpexBeforeCont + mepContOpex);
  const mepGrandTotal = round2(mepTotalCapex + mepTotalOpex);

  return {
    civilRows: computedCivilRows,
    civilContingency: {
      slNo: String(computedCivilRows.length + 1),
      particulars: `Contingency @ ${civilPct}%`,
      percent: civilPct,
      immediately: civilContImm,
      goodToHave: civilContGood,
      rowTotal: civilContTotal,
    },
    civilTotals: {
      immediately: civilTotalImmediately,
      goodToHave: civilTotalGoodToHave,
      grandTotal: civilGrandTotal,
    },
    mepRows: computedMepRows,
    mepContingency: {
      slNo: '6',
      particulars: `Contingency @ ${mepPct}%`,
      percent: mepPct,
      capex: mepContCapex,
      opex: mepContOpex,
      rowTotal: mepContTotal,
    },
    mepTotals: {
      capex: mepTotalCapex,
      opex: mepTotalOpex,
      grandTotal: mepGrandTotal,
    },
  };
}
