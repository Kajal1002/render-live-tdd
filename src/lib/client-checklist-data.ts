import { ClientChecklistItem, ReportMetadata, FullTDDReport, ChecklistItemStatus } from './types';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';

export const defaultClientChecklist: ClientChecklistItem[] = [
  {
    "id": "chk-1",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.a",
    "particulars": "Details of available FAR/FSI Area (attach supporting document from local Planning Authority establishing the FAR/FSI area at the project location).",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Completion Drawings Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-2",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.b",
    "particulars": "Detailed Built-Up Area, Carpet, FSI Calculations - Drawings with Plines and Floor Wise area statement in excel",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-3",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.c",
    "particulars": "Detailed Saleable / Leasable area Calculations - Floor Wise in  Excel/.xls format",
    "requirement": "Must Have",
    "status": "Not Applicable",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-4",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "3",
    "particulars": "Topographical Survey Drawings in AutoCAD format and Survey Report",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-5",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "4",
    "particulars": "As built Architectural Plans , Elevation/Sections in Auto Cadd Form",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-6",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.a",
    "particulars": "Master Plan in AutoCAD format",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-7",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.b",
    "particulars": "All Floor Plans & Basement Plan in AutoCAD format",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-8",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.c",
    "particulars": "All sides Building Elevation in AutoCAD format",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-9",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.d",
    "particulars": "Parking Layout Plan in AutoCAD format & Parking Calculations & Statement",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-10",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "5",
    "particulars": "Leasing Strategy & Loading factors",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-11",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.a",
    "particulars": "Tenant-wise Leased Area Chart",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-12",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.b",
    "particulars": "Basement Leased Areas Details",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-13",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "6",
    "particulars": "Marketing Documents: Floor Plans, Master Plan, Building perspective, Walkthrough project video",
    "requirement": "Good to have",
    "status": "Received",
    "remark": "Received for LGF, GF, 1st & 2nd Floor Lvls",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-14",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "7",
    "particulars": "Project Specifications - Structure, Façade, MEP & Finishes General Specifications",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-15",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.a",
    "particulars": "Finishes specification, Floor Finish and interior columns & toilet finishes specification",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-16",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "documents",
    "slNo": "1.b",
    "particulars": "Vertical transportation make specifications and drawings and details.",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-17",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.c",
    "particulars": "Shafts, Services Fire door make and fire specifications.",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-18",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.d",
    "particulars": "External Development Specification.",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-19",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "rpwd_check",
    "slNo": "1.e",
    "particulars": "Movement for Differently Abled",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-20",
    "category": "Architecture",
    "subCategory": "Area Details",
    "wizardStepId": "property",
    "slNo": "1.f",
    "particulars": "Details of COVID-19 prevention measures undertaken",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-21",
    "category": "Structure",
    "subCategory": "Structure",
    "wizardStepId": "documents",
    "slNo": "1",
    "particulars": "Retrofit details/drawings if any and reasons for such works",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-22",
    "category": "Structure",
    "subCategory": "Structure",
    "wizardStepId": "exec_summary",
    "slNo": "2",
    "particulars": "Quality test reports of used in the Project:\n- Steel, Cement, RCC, Cubes, Water, Blocks and Sample pour cardsQuality test reports of used in the Project",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-23",
    "category": "Structure",
    "subCategory": "Structure",
    "wizardStepId": "exec_summary",
    "slNo": "3",
    "particulars": "Test Reports and Warrantee Certificates",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-24",
    "category": "Structure",
    "subCategory": "Structure",
    "wizardStepId": "exec_summary",
    "slNo": "4",
    "particulars": "Structural Stability Certificate - Post Construction",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-25",
    "category": "Façade Details",
    "subCategory": "Façade Details",
    "wizardStepId": "exec_summary",
    "slNo": "1",
    "particulars": "Façade Techncial Specifications",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-26",
    "category": "Façade Details",
    "subCategory": "Façade Details",
    "wizardStepId": "documents",
    "slNo": "2",
    "particulars": "Façade elevation drawings in Auto Cadd form",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-27",
    "category": "Façade Details",
    "subCategory": "Façade Details",
    "wizardStepId": "exec_summary",
    "slNo": "3",
    "particulars": "Façade Elements Stability",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-28",
    "category": "Façade Details",
    "subCategory": "Façade Details",
    "wizardStepId": "exec_summary",
    "slNo": "4",
    "particulars": "Façade Water Tightness Test Certificate",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-29",
    "category": "Lift & Escalator Related",
    "subCategory": "Lift & Escalator Related",
    "wizardStepId": "mep_vt",
    "slNo": "1",
    "particulars": "Traffic Analysis Report for Vertical Transportation",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-30",
    "category": "Lift & Escalator Related",
    "subCategory": "Lift & Escalator Related",
    "wizardStepId": "mep_vt",
    "slNo": "2",
    "particulars": "Safety Assessment Report of Lifts",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "NOC Dated 15-Oct2018 Received, Validity Expired",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-31",
    "category": "Lift & Escalator Related",
    "subCategory": "Lift & Escalator Related",
    "wizardStepId": "documents",
    "slNo": "3",
    "particulars": "Vertical transportation make specifications and drawings and details.",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-32",
    "category": "HVAC Related Documents",
    "subCategory": "Battery Limits between Owner and Tenents",
    "wizardStepId": "documents",
    "slNo": "12",
    "particulars": "Furnish drawings indicating ventilation and exhaust system for food court",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-33",
    "category": "HVAC Related Documents",
    "subCategory": "Battery Limits between Owner and Tenents",
    "wizardStepId": "documents",
    "slNo": "13",
    "particulars": "Exhaust & Supply Air drawings with Capacites",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-34",
    "category": "HVAC Related Documents",
    "subCategory": "Multiplex",
    "wizardStepId": "exec_summary",
    "slNo": "17",
    "particulars": "Whether the multiplex is outsourced to a different operator",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Yes, Tenant Details not Provided",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-35",
    "category": "HVAC Related Documents",
    "subCategory": "Pressurization Calculation sheet",
    "wizardStepId": "documents",
    "slNo": "33",
    "particulars": "Pressurization Drawing for all floors",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-36",
    "category": "HVAC Related Documents",
    "subCategory": "Pressurization Calculation sheet",
    "wizardStepId": "exec_summary",
    "slNo": "34",
    "particulars": "Pressurization – SLD",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-37",
    "category": "HVAC Related Documents",
    "subCategory": "Smoke Extract Calculation sheet",
    "wizardStepId": "documents",
    "slNo": "38",
    "particulars": "Smoke Extract Drawing for all floors",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-38",
    "category": "HVAC Related Documents",
    "subCategory": "Smoke Extract Calculation sheet",
    "wizardStepId": "exec_summary",
    "slNo": "39",
    "particulars": "Smoke Extract – SLD",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-39",
    "category": "Maintenance Related Documents",
    "subCategory": "Metering & Billing strategy for all services for different tenents such as retail, venila store, food court, multiplex etc.,",
    "wizardStepId": "exec_summary",
    "slNo": "14",
    "particulars": "Last 6 months Electricity Bills, Water Bills, Gas Bill, DG tax paid bill and other services consumption pattern details etc",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "1. Electricity Bills: Not Received for Last 6 Months, Received for Nov-2019 & Oct-2021.\n\n2. Water Bills: As Conveyed by MEP Team Water used here is Ground Water, Treated to Use Potable.\n\n3. Gas Bills: IGL Gas Connection Seen at Premises.",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-40",
    "category": "Maintenance Related Documents",
    "subCategory": "Common Area Maintenance Charge Calculation Details",
    "wizardStepId": "exec_summary",
    "slNo": "16",
    "particulars": "List of Tenants",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-41",
    "category": "Maintenance Related Documents",
    "subCategory": "Common Area Maintenance Charge Calculation Details",
    "wizardStepId": "exec_summary",
    "slNo": "17",
    "particulars": "Agreement copy between the Developer and Tenant",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-42",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "1",
    "particulars": "Land Conversion documents",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-43",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "2",
    "particulars": "NOC for Building Height from AAI",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-44",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "3",
    "particulars": "NOC from ASI, If Applicable.",
    "requirement": "Standard",
    "status": "Not Applicable",
    "remark": "Not Applicable",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-45",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "4",
    "particulars": "NOC from DUAC, If Applicable.",
    "requirement": "Standard",
    "status": "Not Applicable",
    "remark": "Not Applicable",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-46",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "5",
    "particulars": "Local Approval for Building Height if any",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-47",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "6",
    "particulars": "NOC from Security Dept. if any",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-48",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "7",
    "particulars": "Approved Development Plan (DP)",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-49",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "8",
    "particulars": "Buildings Sanction Letter",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Received, Area not Specified",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-50",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "9",
    "particulars": "Building Plan Sanction / Approval drawings & Documents (Signed & Sealed by planning dept.)",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-51",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "10",
    "particulars": "Commencement Certificate",
    "requirement": "Good to have",
    "status": "Received",
    "remark": "Sanction Approval Letter Received, Area not shown, Sanction Drawings not available.",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-52",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "11",
    "particulars": "Pre Construction Fire NOC/Approval",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-53",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "12",
    "particulars": "Mining Approval, if applicable",
    "requirement": "Standard",
    "status": "Not Applicable",
    "remark": "Not Applicable",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-54",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "13",
    "particulars": "EIA/Environmental Clearance from MoEF",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-55",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "14",
    "particulars": "Electricity Load Sanction/Approval",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Old Electricity Bills Received. \nSanctioned Load: 5111 KVA",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-56",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "15",
    "particulars": "Consent to Establishment from PCB",
    "requirement": "Good to have",
    "status": "Received",
    "remark": "CTO Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-57",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "16",
    "particulars": "NOC/Approvals for Water Supply & Drainage from Sewerage Board",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-58",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "17",
    "particulars": "Electrical and DG layout Approval",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-59",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "18",
    "particulars": "Ground Water Approval from CGWA",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-60",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "19",
    "particulars": "No Dues Certificate (NOC) from local Municipal Authority",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-61",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "20",
    "particulars": "NOC from Superintendent of Garden - from Forest Dept.",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-62",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "21",
    "particulars": "NOC/Approvals from Traffic Dept.",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-63",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "22",
    "particulars": "Approval for Gas Bank Installation",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-64",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "23",
    "particulars": "Approval for HSD Yard Installation",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Old License Receive. Validity Upto 31-Dec-2015",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-65",
    "category": "Pre-construction NOC/Approvals",
    "subCategory": "Pre-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "24",
    "particulars": "Lift License for working/installation",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "License Expired",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-66",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "1",
    "particulars": "Green Building Certificate if any",
    "requirement": "Standard",
    "status": "Not Applicable",
    "remark": "Not Applicable",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-67",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "2",
    "particulars": "Final Fire NOC Status /document",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Renewal NOC Received\nValidity: 31-May-2021 to 30-May-2024",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-68",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "3",
    "particulars": "Consent to Operate from PCB",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Consolidated CTO from UP-PCB received for Water & Air. \n\nValidity: 01-April-2022 to 31-July-2027.\n\nNOC from UP Ground Water department Required within 03 Months.",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-69",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "4",
    "particulars": "Building Occupancy Certificate",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Completion Certificate Received, CTO Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-70",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "5",
    "particulars": "CEIG approval for DG sets",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Approval Dated: 30-May-2013 Received.",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-71",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "6",
    "particulars": "CEIG approval for lifts",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-72",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "7",
    "particulars": "CEIG approval for Electrical Substation & Equipment",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-73",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "9",
    "particulars": "Multi-Storied Building Approval (CEIG)",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-74",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "10",
    "particulars": "Lift & Esclators License for Operations / Renewals",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "License Expired",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-75",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "11",
    "particulars": "HSD Storage approval from Explosive Department",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "License Expired",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-76",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "12",
    "particulars": "Gas Bank Approvals",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-77",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "13",
    "particulars": "Approval relating to cinematograph act",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-78",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "14",
    "particulars": "Approval from Entertainment Dept. if any",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "PPL Certificate Received, Validity Expired.",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-79",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "15",
    "particulars": "Approval for Shop Establishment",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-80",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "16",
    "particulars": "Fire NOC obtained for Multiplex/Cinema",
    "requirement": "Must Have",
    "status": "Received",
    "remark": "Received for 04 Floor levels, Multiplex not highlighted in the Document.\n\nValidity: 31-May-2021 to 30-May-2024",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-81",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "17",
    "particulars": "Proof of Entitlement",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-82",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "18",
    "particulars": "Half Year Quality Report of Water/STP submitted Pollution Control Board",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-83",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "19",
    "particulars": "Half Year Quality Report of Air/DG submitted Pollution Control Board",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-84",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "20",
    "particulars": "Yearly inspection report from Fire Department",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-85",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "21",
    "particulars": "Yearly inspection report from Electrical Department",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-86",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "22",
    "particulars": "Labour license/Workmen Compensation",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-87",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "23",
    "particulars": "Principal Employer’s license",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-88",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "24",
    "particulars": "Building Insurance",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-89",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "25",
    "particulars": "ESIC & PF Challans",
    "requirement": "Must Have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-90",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "26",
    "particulars": "Title Clearance Certificate",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-91",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "27",
    "particulars": "Conveyance Deed",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  },
  {
    "id": "chk-92",
    "category": "Post-construction NOC/Approvals",
    "subCategory": "Post-construction NOC/Approvals",
    "wizardStepId": "building_compliance",
    "slNo": "28",
    "particulars": "Details of Development limitations due to various factors such as Height restrictions, Railways, National Parks, Eco Sensitive Zones, CRZ, military restrictions, natural water streams, nallas, storm water drains etc if any.",
    "requirement": "Good to have",
    "status": "Not Received",
    "remark": "Not Received",
    "submittedDocumentName": "",
    "dateProvided": "",
    "clientNotes": ""
  }
];

/**
 * Generate or retrieve full checklist for a project report,
 * synchronizing known data (e.g. from Building Compliance, Floor Schedules)
 */
export function generateClientChecklistForReport(report: FullTDDReport): ClientChecklistItem[] {
  if (Array.isArray(report.clientChecklist) && report.clientChecklist.length > 0) {
    return report.clientChecklist;
  }

  // Clone default checklist
  const items: ClientChecklistItem[] = defaultClientChecklist.map((item) => ({ ...item }));

  // Dynamic enrichment from verified report data
  const compliance = report.buildingCompliance || [];
  if (compliance.length > 0) {
    // Cross-reference Fire NOC
    const fireNoc = compliance.find((c) => c.complianceDetails.toLowerCase().includes('fire noc'));
    if (fireNoc && fireNoc.refNo && fireNoc.refNo !== 'Not Available') {
      const match = items.find((i) => i.particulars.toLowerCase().includes('fire noc'));
      if (match) {
        match.status = 'Received';
        match.remark = `Renewal NOC ${fireNoc.refNo} (Valid: ${fireNoc.effectiveFrom || ''} to ${fireNoc.effectiveTill || ''})`;
        match.submittedDocumentName = `Fire_NOC_${fireNoc.refNo.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      }
    }

    // Cross-reference CTO / PCB
    const cto = compliance.find((c) => c.complianceDetails.toLowerCase().includes('cca') || c.complianceDetails.toLowerCase().includes('consent to operate'));
    if (cto && cto.refNo && cto.refNo !== 'Not Available') {
      const match = items.find((i) => i.particulars.toLowerCase().includes('consent to operate'));
      if (match) {
        match.status = 'Received';
        match.remark = `CTO No. ${cto.refNo} (Valid: ${cto.effectiveFrom || ''} to ${cto.effectiveTill || ''})`;
      }
    }

    // Cross-reference CEIG / Electrical Safety
    const elecSafety = compliance.find((c) => c.complianceDetails.toLowerCase().includes('electrical safety'));
    if (elecSafety && elecSafety.refNo && elecSafety.refNo !== 'Not Available') {
      const match = items.find((i) => i.particulars.toLowerCase().includes('electrical safety') || i.particulars.toLowerCase().includes('ceig'));
      if (match) {
        match.status = 'Received';
        match.remark = `Certificate No. ${elecSafety.refNo}`;
      }
    }

    // Cross-reference Explosive License (PESO)
    const peso = compliance.find((c) => c.complianceDetails.toLowerCase().includes('explosive'));
    if (peso && peso.refNo && peso.refNo !== 'Not Available') {
      const match = items.find((i) => i.particulars.toLowerCase().includes('hsd') && i.particulars.toLowerCase().includes('explosive'));
      if (match) {
        match.status = 'Received';
        match.remark = `PESO License ${peso.refNo}`;
      }
    }
  }

  // Cross-reference floor schedules
  if (report.property?.floorRecords && report.property.floorRecords.length > 0) {
    const farItem = items.find((i) => i.particulars.toLowerCase().includes('far/fsi area'));
    if (farItem && report.property.builtUpAreaSqFt > 0) {
      farItem.status = 'Received';
      farItem.remark = `BUA ${report.property.builtUpAreaSqFt.toLocaleString('en-IN')} sq.ft documented`;
    }
  }

  return items;
}

/**
 * Export checklist to professional formatted Excel (.xlsx) file matching the client template
 */
export async function exportClientChecklistToExcel(items: ClientChecklistItem[], metadata: ReportMetadata) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Document Checklist', {
    views: [{ showGridLines: true }],
  });

  // Set column widths matching Image 1
  ws.columns = [
    { width: 2.5 },  // A (left spacer)
    { width: 7.5 },  // B (Sl. No.)
    { width: 85 },   // C (Particulars)
    { width: 48 },   // D (Remark)
    { width: 2.7 },  // E (spacer)
    { width: 22 },   // F (Requirement)
  ];

  // Row 1: empty margin
  ws.addRow([]);

  // Row 2: Merged Title Banner B2:D2
  const pName = metadata.projectName || 'Project';
  const pLoc = `${metadata.city || ''}${metadata.city && metadata.state ? ', ' : ''}${metadata.state || ''}`;
  const bannerText = `Checklist of Documents for Technical Due Diligence\nProject: ${pName}${pLoc ? `, ${pLoc}` : ''}`;

  const titleRow = ws.addRow(['', bannerText, '', '', '', '']);
  titleRow.height = 38;
  ws.mergeCells('B2:D2');

  const b2 = ws.getCell('B2');
  b2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  b2.font = { name: 'Trebuchet MS', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
  b2.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  b2.border = {
    top: { style: 'thin', color: { argb: 'FF000000' } },
    bottom: { style: 'thin', color: { argb: 'FF000000' } },
    left: { style: 'thin', color: { argb: 'FF000000' } },
    right: { style: 'thin', color: { argb: 'FF000000' } },
  };

  // Row 3: Column Headers (B3, C3, D3, F3)
  const headerRow = ws.addRow(['', 'Sl. No.', 'Particulars', 'Remark', '', 'Requirement']);
  headerRow.height = 24;

  const navyHeaderFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  const navyHeaderFont = { name: 'Trebuchet MS', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
  const navyHeaderAlignment: Partial<ExcelJS.Alignment> = { horizontal: 'center', vertical: 'middle' };
  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FF000000' } },
    bottom: { style: 'thin', color: { argb: 'FF000000' } },
    left: { style: 'thin', color: { argb: 'FF000000' } },
    right: { style: 'thin', color: { argb: 'FF000000' } },
  };

  ['B3', 'C3', 'D3', 'F3'].forEach((pos) => {
    const c = ws.getCell(pos);
    c.fill = navyHeaderFill;
    c.font = navyHeaderFont;
    c.alignment = navyHeaderAlignment;
    c.border = thinBorder;
  });

  const categoryFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
  const mustHaveFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4D6' } };
  const goodToHaveFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };

  // Dynamic Category Letters: A, B, C, D, ...
  const categoryLetters: Record<string, string> = {};
  let currentLetterCode = 65; // 'A'

  let lastCategory = '';
  let lastSubCategory = '';

  items.forEach((item) => {
    // Check if new category
    if (item.category !== lastCategory) {
      lastCategory = item.category;
      lastSubCategory = '';

      if (!categoryLetters[item.category]) {
        categoryLetters[item.category] = String.fromCharCode(currentLetterCode++);
      }
      const catLetter = categoryLetters[item.category];

      // Add Category Header Row
      const catRow = ws.addRow(['', catLetter, item.category, '', '', '']);
      catRow.height = 22;

      const rowNum = catRow.number;
      [`B${rowNum}`, `C${rowNum}`, `D${rowNum}`, `F${rowNum}`].forEach((pos) => {
        const c = ws.getCell(pos);
        c.fill = categoryFill;
        c.font = { name: 'Trebuchet MS', size: 10, bold: true, color: { argb: 'FF000000' } };
        c.border = thinBorder;
        c.alignment = { vertical: 'middle', horizontal: pos.startsWith('B') ? 'center' : 'left' } as Partial<ExcelJS.Alignment>;
      });
    }

    // Check if new subCategory (if different from category and not empty)
    if (item.subCategory && item.subCategory !== item.category && item.subCategory !== lastSubCategory) {
      lastSubCategory = item.subCategory;
      // Add Sub-Category Row
      const subRow = ws.addRow(['', '', item.subCategory, '', '', '']);
      subRow.height = 20;
      const subRowNum = subRow.number;
      [`B${subRowNum}`, `C${subRowNum}`, `D${subRowNum}`, `F${subRowNum}`].forEach((pos) => {
        const c = ws.getCell(pos);
        c.font = { name: 'Trebuchet MS', size: 10, bold: true, color: { argb: 'FF000000' } };
        c.border = thinBorder;
        c.alignment = { vertical: 'middle' };
      });
    }

    // Add Data Row
    const displayRemark =
      item.remark && item.remark.trim()
        ? item.remark
        : item.status === 'Received'
        ? 'Received'
        : item.status === 'Not Received'
        ? 'Not Received'
        : item.status || '';

    const dataRow = ws.addRow([
      '',
      item.slNo || '',
      item.particulars || '',
      displayRemark,
      '',
      item.requirement || 'Must Have',
    ]);

    // Calculate approximate height for long particulars
    const textLen = (item.particulars || '').length;
    dataRow.height = textLen > 160 ? 38 : textLen > 80 ? 28 : 22;

    const bCell = dataRow.getCell(2);
    bCell.font = { name: 'Trebuchet MS', size: 10, color: { argb: 'FF000000' } };
    bCell.alignment = { horizontal: 'center', vertical: 'middle' };
    bCell.border = thinBorder;

    const cCell = dataRow.getCell(3);
    cCell.font = { name: 'Trebuchet MS', size: 10, color: { argb: 'FF000000' } };
    cCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    cCell.border = thinBorder;

    const dCell = dataRow.getCell(4);
    dCell.font = { name: 'Trebuchet MS', size: 10, italic: true, color: { argb: 'FF1F4E79' } };
    dCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
    dCell.border = thinBorder;

    const fCell = dataRow.getCell(6);
    fCell.border = thinBorder;
    fCell.alignment = { horizontal: 'center', vertical: 'middle' };

    if (item.requirement === 'Must Have') {
      fCell.fill = mustHaveFill;
      fCell.font = { name: 'Trebuchet MS', size: 10, italic: true, bold: true, color: { argb: 'FFC00000' } };
    } else if (item.requirement === 'Good to have') {
      fCell.fill = goodToHaveFill;
      fCell.font = { name: 'Trebuchet MS', size: 10, italic: true, color: { argb: 'FF7F6000' } };
    } else {
      fCell.font = { name: 'Trebuchet MS', size: 10, italic: true, color: { argb: 'FF595959' } };
    }
  });

  // Export buffer to browser download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (metadata.projectName || 'Project').replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `${safeName}_TDD_Document_Requisition_Checklist.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export checklist to exact CSV matching the user's provided structure
 */
export function exportClientChecklistToCSV(items: ClientChecklistItem[], metadata: ReportMetadata) {
  const pName = metadata.projectName || 'Project';
  const pLoc = `${metadata.city || ''}, ${metadata.state || ''}`;
  
  let csv = `,"Checklist of Documents for Technical Due Diligence\nProject: ${pName}, ${pLoc}",,,,,,\r\n`;
  csv += ',Sl. No.,Particulars,Remark,,Requirement,,Status\r\n';

  let lastCat = '';
  items.forEach((item) => {
    if (item.category !== lastCat) {
      lastCat = item.category;
      csv += `,${item.category},,,,,,,\r\n`;
    }
    const cleanParticulars = (item.particulars || '').replace(/"/g, '""');
    const cleanRemark = (item.remark || '').replace(/"/g, '""');
    csv += `,"${item.slNo}","${cleanParticulars}","${cleanRemark}",,"${item.requirement}",,"${item.status}"\r\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${pName.replace(/[^a-zA-Z0-9]/g, '_')}_TDD_Checklist.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export checklist to professional printable A4 PDF document for the client
 */
export async function exportClientChecklistToPDF(items: ClientChecklistItem[], metadata: ReportMetadata) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pName = metadata.projectName || 'Project';
  const pLoc = `${metadata.city || ''}, ${metadata.state || ''}`;
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  let y = margin;
  let pageNum = 1;

  const addHeader = () => {
    // Top banner matching VVA Slate Steel Blue (#1F3864 / #43637D)
    pdf.setFillColor(31, 56, 100);
    pdf.rect(margin, y, contentWidth, 16, 'F');
    pdf.setFillColor(200, 150, 46); // Gold stripe
    pdf.rect(margin, y + 15, contentWidth, 1, 'F');

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(255, 255, 255);
    pdf.text('VVA DESIGN STUDIO — TECHNICAL DUE DILIGENCE', margin + 4, y + 6);

    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(226, 232, 240);
    pdf.text(`Document & Information Requisition Checklist | ${pName} (${pLoc})`, margin + 4, y + 11.5);

    y += 20;

    // Instructions block on first page
    if (pageNum === 1) {
      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(226, 232, 240);
      pdf.roundedRect(margin, y, contentWidth, 18, 2, 2, 'FD');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(31, 56, 100);
      pdf.text('INSTRUCTIONS FOR CLIENT / ASSET OWNER:', margin + 4, y + 4.5);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.2);
      pdf.setTextColor(71, 85, 105);
      pdf.text('1. Please review each requested technical document and mark status: Received / Under Preparation / Not Applicable.', margin + 4, y + 8.5);
      pdf.text('2. Please attach soft copies (PDF / DWG / Excel) and record reference file names in the remarks column.', margin + 4, y + 12);
      pdf.text('3. Return the completed checklist and documents to the VVA audit team to finalize technical verification.', margin + 4, y + 15.5);

      y += 22;
    }

    // Table Header
    pdf.setFillColor(67, 99, 125); // #43637D
    pdf.rect(margin, y, contentWidth, 6.5, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(255, 255, 255);

    pdf.text('Sl.', margin + 2, y + 4.5);
    pdf.text('Particulars / Technical Document Required', margin + 14, y + 4.5);
    pdf.text('Priority', margin + 112, y + 4.5);
    pdf.text('Status', margin + 133, y + 4.5);
    pdf.text('Remarks / Reference', margin + 155, y + 4.5);

    y += 6.5;
  };

  const addFooter = () => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    pdf.setTextColor(148, 163, 184);
    pdf.text('VVA Design Studio • Confidential Technical Due Diligence Requisition Checklist', margin, pageHeight - 7);
    pdf.text(`Page ${pageNum}`, pageWidth - margin - 14, pageHeight - 7);
  };

  addHeader();

  let lastCategory = '';

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    if (item.category !== lastCategory) {
      lastCategory = item.category;

      if (y > pageHeight - 22) {
        addFooter();
        pdf.addPage();
        pageNum++;
        y = margin;
        addHeader();
      }

      pdf.setFillColor(241, 245, 249);
      pdf.rect(margin, y, contentWidth, 5, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(31, 56, 100);
      const catTitle = `${item.category.toUpperCase()}${item.subCategory && item.subCategory !== item.category ? ` — ${item.subCategory}` : ''}`;
      pdf.text(catTitle, margin + 3, y + 3.6);
      y += 5.5;
    }

    const partLines = pdf.splitTextToSize(item.particulars, 95);
    const remLines = pdf.splitTextToSize(item.remark || item.submittedDocumentName || '-', 27);
    const lineCount = Math.max(partLines.length, remLines.length, 1);
    const rowH = Math.max(5, lineCount * 3.3 + 1.5);

    if (y + rowH > pageHeight - 14) {
      addFooter();
      pdf.addPage();
      pageNum++;
      y = margin;
      addHeader();
    }

    if (i % 2 === 0) {
      pdf.setFillColor(255, 255, 255);
    } else {
      pdf.setFillColor(248, 250, 252);
    }
    pdf.rect(margin, y, contentWidth, rowH, 'F');
    pdf.setDrawColor(226, 232, 240);
    pdf.line(margin, y + rowH, margin + contentWidth, y + rowH);

    // Sl No
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    pdf.setTextColor(100, 116, 139);
    pdf.text(item.slNo || String(i + 1), margin + 2, y + 3.8);

    // Particulars
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.8);
    pdf.setTextColor(30, 41, 59);
    pdf.text(partLines, margin + 14, y + 3.5);

    // Requirement
    pdf.setFont('helvetica', item.requirement === 'Must Have' ? 'bold' : 'normal');
    if (item.requirement === 'Must Have') {
      pdf.setTextColor(185, 28, 28);
    } else {
      pdf.setTextColor(180, 83, 9);
    }
    pdf.text(item.requirement === 'Must Have' ? 'Must Have' : 'Good to have', margin + 112, y + 3.8);

    // Status
    if (item.status === 'Received') {
      pdf.setTextColor(16, 149, 100);
      pdf.setFont('helvetica', 'bold');
    } else if (item.status === 'Not Applicable') {
      pdf.setTextColor(148, 163, 184);
      pdf.setFont('helvetica', 'normal');
    } else {
      pdf.setTextColor(220, 38, 38);
      pdf.setFont('helvetica', 'normal');
    }
    pdf.text(item.status, margin + 133, y + 3.8);

    // Remark
    pdf.setTextColor(71, 85, 105);
    pdf.setFont('helvetica', 'normal');
    pdf.text(remLines, margin + 155, y + 3.5);

    y += rowH;
  }

  // Final Sign-off block
  if (y > pageHeight - 32) {
    addFooter();
    pdf.addPage();
    pageNum++;
    y = margin;
    addHeader();
  }

  y += 5;
  pdf.setDrawColor(203, 213, 225);
  pdf.setFillColor(248, 250, 252);
  pdf.roundedRect(margin, y, contentWidth, 20, 2, 2, 'FD');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  pdf.setTextColor(31, 56, 100);
  pdf.text('CLIENT / DEVELOPER ACKNOWLEDGEMENT & SUBMISSION:', margin + 4, y + 4.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.setTextColor(100, 116, 139);
  pdf.text('Submitted by (Name & Designation): ____________________________________', margin + 4, y + 10);
  pdf.text('Signature & Official Stamp: ______________________      Date: ____________', margin + 4, y + 15.5);

  addFooter();

  const safeName = (pName || 'Project').replace(/[^a-zA-Z0-9]/g, '_');
  pdf.save(`${safeName}_TDD_Document_Requisition_Checklist.pdf`);
}

/**
 * Parse an Excel (.xlsx) or CSV file uploaded back by the client
 */
export async function parseClientChecklistFile(file: File): Promise<{
  updatedCount: number;
  matchedItems: Array<{ slNo: string; particulars: string; status: ChecklistItemStatus; remark: string; submittedDocumentName: string }>;
}> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  const matchedItems: Array<{ slNo: string; particulars: string; status: ChecklistItemStatus; remark: string; submittedDocumentName: string }> = [];

  let headerRowIdx = -1;
  let colSl = 0;
  let colParticulars = 1;
  let colStatus = 5;
  let colRemarks = 6;
  let colFile = 7;

  for (let r = 0; r < Math.min(25, rows.length); r++) {
    const row = rows[r].map((c) => String(c).toLowerCase().trim());
    if (row.some((c) => c.includes('particulars') || c.includes('document required'))) {
      headerRowIdx = r;
      colSl = row.findIndex((c) => c.includes('sl'));
      colParticulars = row.findIndex((c) => c.includes('particular') || c.includes('document'));
      colStatus = row.findIndex((c) => c.includes('status'));
      colRemarks = row.findIndex((c) => c.includes('remark'));
      colFile = row.findIndex((c) => c.includes('file') || c.includes('attached'));
      if (colSl === -1) colSl = 0;
      if (colParticulars === -1) colParticulars = 1;
      if (colStatus === -1) colStatus = 5;
      if (colRemarks === -1) colRemarks = 6;
      if (colFile === -1) colFile = 7;
      break;
    }
  }

  const startRow = headerRowIdx >= 0 ? headerRowIdx + 1 : 1;

  for (let r = startRow; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;

    const slNo = String(row[colSl] || '').trim();
    const particulars = String(row[colParticulars] || '').trim();
    const rawStatus = String(row[colStatus] || '').trim();
    const remark = String(row[colRemarks] || '').trim();
    const submittedDocumentName = colFile >= 0 ? String(row[colFile] || '').trim() : '';

    if (!particulars && !slNo) continue;

    let status: ChecklistItemStatus = 'Not Received';
    const statusLower = rawStatus.toLowerCase();
    if (statusLower.includes('received')) {
      status = 'Received';
    } else if (statusLower.includes('applicable') || statusLower.includes('na') || statusLower === 'n/a') {
      status = 'Not Applicable';
    } else if (statusLower.includes('prep') || statusLower.includes('progress') || statusLower.includes('pending')) {
      status = 'Under Preparation';
    } else if (statusLower.includes('partial')) {
      status = 'Partially Received';
    }

    matchedItems.push({
      slNo,
      particulars,
      status,
      remark,
      submittedDocumentName,
    });
  }

  return {
    updatedCount: matchedItems.length,
    matchedItems,
  };
}
