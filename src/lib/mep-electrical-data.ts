import {
  MEPElectricalSectionData,
  PowerConsumptionItem,
  DesignLoadRow,
  TransformerDetailItem,
  MepParagraphBlock,
  DynamicMepPage,
  MepPageBlock,
  MepPhotoItem,
  MepPowerQualityData,
  MepDGAuxiliariesData,
  MepLVPanelsData,
  MepThermalInspectionData,
  MepTestingAuditsData,
  MepElectricalObservationItem,
  PowerConsumptionChartItem,
  TransformerDetailedAuditItem,
  TransformerPhotoItem,
} from './types';
import { defaultMepDGAuxiliaries } from './mep-dg-data';
import { defaultMepLVPanelsData } from './mep-lv-data';
import { defaultMepThermalInspectionData } from './mep-thermal-data';
import { defaultMepEarthResistanceData } from './mep-earth-data';
import { defaultMepLuxLevelTestingData } from './mep-lux-data';
import { defaultMepElectricalObservations } from './mep-observations-data';

export { defaultMepElectricalObservations };

export const PIE_CHART_COLORS = [
  '#4a7bb0', // Blue (Mall Feeder 1)
  '#e87738', // Orange (Mall Feeder 2)
  '#a6a6a6', // Gray (Mall Feeder 3)
  '#f1b82d', // Yellow/Gold (Mall Feeder 4)
  '#2563eb', // Royal Blue (HVAC)
  '#70ad47', // Green (PHE)
  '#0284c7', // Sky Blue (Lighting)
  '#997300', // Brown (Distribution Loss / Unmetered)
  '#ea580c', // Dark Orange
  '#8b5cf6', // Purple
  '#0d9488', // Teal
];

export const emptyMEPElectricalSection: MEPElectricalSectionData = {
  enabled: true,
  bannerTitle: 'Electrical, DG & ELV',
  bannerImage: '',
  introText: '',
  designBasisText: '',
  inspectionAreas: [],
  designStandardsText: '',
  standardCodes: [],
  distributionBlocks: [],
  cpcbNoiseImage: '',
  powerConsumptionTitle: '',
  consumptionRows: [],
  consumptionNotes: [],
  designLoadTitle: '',
  designLoadDescription: '',
  designLoadRows: [],
  conclusions: [],
  transformerIntro: '',
  transformers: [],
  sanctionedLoadKva: 0,
  dgSets: [],
  graphImages: [],
  customTables: [],
  customPages: [],
  consumptionCharts: [],
  detailedTransformers: [],
  transformerPhotos: [],
  powerQuality: undefined,
  dgAuxiliaries: undefined,
  lvPanels: undefined,
  thermalInspection: undefined,
  testingAudits: undefined,
  earthResistance: undefined,
  luxLevelTesting: undefined,
  electricalObservations: [],
};

export const defaultMEPElectricalSection: MEPElectricalSectionData = {
  ...emptyMEPElectricalSection,
};

export const sampleShipraMallMEPReferenceData: MEPElectricalSectionData = {
  enabled: true,

  // Slide 67: Design Basis & Standards
  bannerTitle: 'Electrical, DG & ELV',
  bannerImage: '/reference-assets/mep/slide_67_img_1.jpg',
  introText:
    'This Section of report outlines all the design basis, Electrical distribution system, provided equipment, Equipment functional check and system recommendations.',
  designBasisText:
    'The electrical power supply to the building is feeding from Pashchimanchal Vidyut Vitran Nigam Limited @ 33kV Voltage on a dedicated line. During times of normal power failure, the 415V DG Sets with AMF facility feed all essential as well as critical loads.',
  inspectionAreas: [
    'Energy Centre',
    'Typical Mall Floors',
    'Terrace',
    'External lighting',
    'Earthing & Lightning Protection',
  ],
  designStandardsText:
    'DBR is not found at site to review the considered design standards and codes, however by physical inspection of the site following standards and codes seem to be adhered:',
  standardCodes: [
    'IS-694:1990 PVC insulated Electric cable working voltage up to and including 1100volts',
    'IS-732:1989 Code of Practice for Electrical Wiring Installations',
    'IS-1255:1983 Code of Practice for installation and maintenance of Power cables up to and including 33kV rating',
    'IS-2026:1994 Power Transformers',
    'IS-3043:1993 Code of Practice for Earthing',
    'Corresponding IEEE/IEC code and standards',
    'etc.',
  ],

  // Slide 68: Power Distribution & DG Power
  distributionBlocks: [
    {
      id: 'dist-1',
      title: 'Power Distribution:',
      content:
        '33kV Incoming power supply from the Pashchimanchal Vidyut Vitran Nigam Limited through underground cable to metering yard & RMU at the adjacent plot of the mall. 33kV Voltage is further stepped down to 11kV by Oil Type Transformers along with On Load Tap Changer as a primary distribution. 33kV/11kV Oil Type transformer is located at greenbelt across the road where access is limited as this area belongs to some other entity.\n\nFor secondary distribution 11kV is further stepped down to 415 V through Dry type Transformers. 11 kV HT Breaker Panel and Dry Type 11kV/415V transformers are located at the energy centre separated & behind the mall building but within premises.\n\nAll HV/MV/LV panels are provided with electrical protection relays and multi module energy meters.',
    },
    {
      id: 'dist-2',
      title: 'DG Power:',
      content:
        '100% power backup is provided to supply power to lighting, Raw Power, Lift, Escalators, PHE (WTP & STP), Fire Fighting System, Pressurization system, AHU, AC Plant loads and all tenant areas. DG sets are of stand by duty and without self-acoustic enclosure. Room of DG sets is also not treated acoustically.',
      highlightText:
        'Therefore CPCB recommendation for noise limit is not complied here.',
      note: 'Also the DG stack is taken to a good height and separated from the mall building to ensure no smoke / pollution around the building.\n\nNote: Noise Limit for Generator Sets run with Diesel were notified by Environment (Protection) second Amendment Rules vide GSR 371(E), dated 17th May 2002 at serial no.94 and its latest amendments vide G.S.R. 215 (E), dated 15th March, 2011 under the Environment (Protection) Act, 1986).',
      image: '/reference-assets/mep/slide_68_img_1.png',
    },
    {
      id: 'dist-3',
      title: 'Power from Transformer to LT Panel Room:',
      content:
        'Transformers & DG Sets are connected to LT panel at energy centre 1 by Al. Sandwich Bus ducts of suitable rating (3200Amp) and suitable degree of protection (IP 42 for Indoor applications) as per CEIG approval. 2 DG sets out of total 5, have cables of suitable ratings in place of Bus ducts for feeding power to LT panel.',
    },
    {
      id: 'dist-4',
      title: 'LT Panel Room:',
      content:
        'LT Panel Room comprises a Main LT panel & DG synchronization panel with incoming supply from both EB & DG feeders and required no. of outgoings. Panel room also accommodates Automatic Power Factor Control Panels, Utility panel, emergency lighting UPS, related panel & Batteries. All panels are designed for top cable entry.',
    },
  ],
  cpcbNoiseImage: '/reference-assets/mep/slide_68_img_1.png',

  // Slide 69: Power Consumption Pattern & Design Load
  powerConsumptionTitle: 'Power Consumption Pattern:',
  consumptionRows: [
    { id: 'pc-1', area: 'Mall Feeder 1', kwh: 3010 },
    { id: 'pc-2', area: 'Mall Feeder 2', kwh: 3790 },
    { id: 'pc-3', area: 'Mall Feeder 3', kwh: 4850 },
    { id: 'pc-4', area: 'Mall Feeder 4', kwh: 4740 },
    { id: 'pc-5', area: 'HVAC', kwh: 9730 },
    { id: 'pc-6', area: 'PHE', kwh: 240 },
    { id: 'pc-7', area: 'Lighting', kwh: 360 },
    { id: 'pc-8', area: 'Distribution Loss / Unmetered', kwh: 1870 },
  ],
  consumptionNotes: [
    '1)- Power consumption is considered for 24th July which is found as highest in last couple of months as per available records.',
    '2)- Mall Feeders consist of power load of lifts, Escalators, Tenants units, AHUs, Internal Lighting, Pressurization etc.',
  ],

  designLoadTitle: 'Design Load Consideration:',
  designLoadDescription:
    'No reference document i.e. DBR is made available to review the design load consideration however maximum demand and monthly energy consumption is tabulated below:',
  designLoadRows: [
    {
      id: 'dl-1',
      month: 'Apr 23',
      maxDemandKva: 1940,
      totalEnergyKvah: 691200,
      sanctionedLoadKva: 5111,
      demandPercentage: '38%',
    },
    {
      id: 'dl-2',
      month: 'May 23',
      maxDemandKva: 1918,
      totalEnergyKvah: 712600,
      sanctionedLoadKva: 5111,
      demandPercentage: '38%',
    },
    {
      id: 'dl-3',
      month: 'Jun 23',
      maxDemandKva: 1867,
      totalEnergyKvah: 739800,
      sanctionedLoadKva: 5111,
      demandPercentage: '36%',
    },
    {
      id: 'dl-4',
      month: 'Jul 23',
      maxDemandKva: 2373,
      totalEnergyKvah: 799300,
      sanctionedLoadKva: 5111,
      demandPercentage: '46%',
    },
    {
      id: 'dl-5',
      month: 'Aug 23',
      maxDemandKva: 2089,
      totalEnergyKvah: 839800,
      sanctionedLoadKva: 5111,
      demandPercentage: '41%',
    },
  ],

  // Slide 70: Power Consumption Conclusions & Charts (2 per page)
  conclusions: [
    'Maximum demand load has been quite low than sanctioned load in last five months. Recommended sanction load can be reduced by 1500 kVA which will result into monetary saving of 72,00,000 INR (Rs400 x 1500kVA x 12 months) in a year.',
    'The highest energy consumption can be seen during August however ambient temperature of August remains comparatively low from other last months so need to have the data of occupancy to figure out the root cause of high energy consumption during August. If no change is found in occupancy then HVAC is the only potential load to cause this condition. And Need to bring the efficiency in HVAC operation to control on the energy consumption.',
  ],

  consumptionCharts: [
    {
      id: 'cc-1',
      title: 'Maximum Demand Vs Sanctioned Load',
      subtitle: 'Recorded Demand (kVA) against Contract Sanctioned Demand (5,111 kVA)',
      chartType: 'line',
      yAxisLabel: 'kVA',
      labels: ['Apr 23', 'May 23', 'Jun 23', 'Jul 23', 'Aug 23'],
      series: [
        {
          name: 'Maximum Demand Load (kVA)',
          color: '#1B2A4A',
          values: [1940, 1918, 1867, 2373, 2089],
          unit: 'kVA',
        },
        {
          name: 'Sanctioned Load (kVA)',
          color: '#00A3E0',
          values: [5111, 5111, 5111, 5111, 5111],
          unit: 'kVA',
        },
      ],
      conclusion:
        'Maximum demand load has been quite low than sanctioned load in last five months. Recommended sanction load can be reduced by 1500 kVA which will result into monetary saving of 72,00,000 INR (Rs400 x 1500kVA x 12 months) in a year.',
    },
    {
      id: 'cc-2',
      title: 'Monthly Energy Consumption trend (kVAH)',
      subtitle: 'Recorded 5-month Energy Consumption trend across summer months',
      chartType: 'line',
      yAxisLabel: 'kVAH',
      labels: ['Apr-23', 'May-23', 'Jun-23', 'Jul-23', 'Aug-23'],
      series: [
        {
          name: 'Monthly Energy Consumption trend (kVAH)',
          color: '#1B2A4A',
          values: [691200, 712600, 739800, 799300, 839800],
          unit: 'kVAH',
        },
      ],
      conclusion:
        'The highest energy consumption can be seen during August however ambient temperature of August remains comparatively low from other last months so need to have the data of occupancy to figure out the root cause of high energy consumption during August. If no change is found in occupancy then HVAC is the only potential load to cause this condition. And Need to bring the efficiency in HVAC operation to control on the energy consumption.',
    },
  ],

  transformerIntro:
    'The HT power supply is transformed in two stages from 33kV to 415V, First through Oil type Transformer of 1 x 10000 kVA rating with OLTC for 33kV to 11kV and then through 3 Indoor Dry type Transformer of 3 x 2000 kVA rating without OLTC for 11kV to 415V. Transformed power supply with 415 V is distributed to the various LT loads through Main LT Panel.',

  // Legacy brief summary
  transformers: [
    {
      id: 'tr-1',
      tag: 'Transformer No. 1',
      type: 'Oil Type Transformer',
      voltageRatio: '33kV/11kV',
      capacity: '10000 kVA',
      location: 'Green Belt, Outside the premises',
      make: 'Kirloskar',
      installationYear: '2005-06',
      cooling: 'ONAN / ONAF',
      status: 'Operational',
      windingMaterial: 'Copper',
      vectorGroup: 'Dyn-11',
      specs: [
        { id: 'ts-1', key: 'Voltage Transformation', value: '33kV/11kV' },
        { id: 'ts-2', key: 'Type', value: 'Oil Type Transformer' },
        { id: 'ts-3', key: 'Capacity', value: '10000 kVA' },
        { id: 'ts-4', key: 'Installation Year', value: '2005-06' },
        { id: 'ts-5', key: 'Make', value: 'Kirloskar' },
        { id: 'ts-6', key: 'Maximum Ampere (LV)', value: '524 Amp' },
        { id: 'ts-7', key: 'Winding Material', value: 'Copper' },
        { id: 'ts-8', key: 'Vector Group', value: 'Dyn-11' },
        { id: 'ts-9', key: 'Type of Cooling', value: 'ONAN / ONAF' },
        { id: 'ts-10', key: 'Neutral & Body Earthing', value: '2 GI earthing for body and 2 Copper earthing for Neutral' },
        { id: 'ts-11', key: 'Condition of OLTC', value: 'OLTC is functional' },
        { id: 'ts-12', key: 'Oil Level in Transformer', value: 'Oil level is adequate in the Transformer' },
      ],
    },
  ],

  // Slides 71-72: Detailed Technical Specifications & Physical Inspection Tables
  detailedTransformers: [
    {
      id: 'tr-detail-1',
      tag: 'Transformer No. 1',
      title: 'Equipment Description: Step-Down Transformers',
      subtitle: 'Oil Type Transformer (33kV/11kV) — 10,000 kVA rating with OLTC',
      totalUnits: '1 Unit',
      introText:
        'The HT power supply is transformed in two stages from 33kV to 415V, First through Oil type Transformer of 1 x 10000 kVA rating with OLTC for 33kV to 11kV and then through 3 Indoor Dry type Transformer of 3 x 2000 kVA rating without OLTC for 11kV to 415V. Transformed power supply with 415 V is distributed to the various LT loads through Main LT Panel.',
      rows: [
        { id: 't1-1', particulars: 'Equipment Tag / Name', status: 'Transformer No. 1' },
        { id: 't1-2', particulars: 'Location', status: 'Green Belt, Outside the premises' },
        { id: 't1-3', particulars: 'Voltage Transformation', status: '33kV/11kV' },
        { id: 't1-4', particulars: 'Type', status: 'Oil Type Transformer' },
        { id: 't1-5', particulars: 'Capacity', status: '10000 kVA' },
        { id: 't1-6', particulars: 'Installation Year', status: '2005-06' },
        { id: 't1-7', particulars: 'Make', status: 'Kirloskar' },
        { id: 't1-8', particulars: 'Maximum Ampere (LV)', status: '524 Amp' },
        { id: 't1-9', particulars: 'Winding Material', status: 'Copper' },
        { id: 't1-10', particulars: 'Vector Group', status: 'Dyn-11' },
        { id: 't1-11', particulars: 'Type of Cooling', status: 'ONAN / ONAF' },
        { id: 't1-12', particulars: 'Frequency', status: '50 Hz' },
        { id: 't1-13', particulars: 'Specifications', status: 'IS:2026' },
        { id: 't1-14', particulars: 'Total Weight', status: '24145 kg' },
        { id: 't1-15', particulars: 'Max Temp rise in winding over ambient of 50 DegC', status: '55 deg C' },
        { id: 't1-16', particulars: 'Status', status: 'Operational' },
        { id: 't1-17', particulars: 'Neutral & Body Earthing', status: '2 GI earthing for body and 2 Copper earthing for Neutral of Transformer' },
        { id: 't1-18', particulars: 'Fire Safety Equipment', status: 'No Provided' },
        { id: 't1-19', particulars: 'Safety NOC', status: 'Available' },
        { id: 't1-20', particulars: 'Inspect whether the installation of transformer is complete, crooked, and whether there is any local deformation or vibration.', status: 'Checked and found ok.' },
        { id: 't1-21', particulars: 'Inspect whether the surroundings of the transformer are clean and water-free.', status: 'No, Lot of weed around the transformer.' },
        { id: 't1-22', particulars: 'Make sure that there is no overheating phenomenon in every part of the transformer.', status: 'No overheating observed' },
        { id: 't1-23', particulars: 'Make sure that the connection bolts in the transformer is tight, and the transformer has no abnormal noise.', status: 'Yes, No noise' },
        { id: 't1-24', particulars: 'The electrical connection part of the casing and the wiring board shall be tight and free of overheating. Check whether there is any damages to the transformer, and dirt and dust inside.', status: 'No damage to any part of the transformer but lot of dirt accumulated inside the marshal box of the transformer.' },
        { id: 't1-25', particulars: 'Inspect the logbooks for operation parameters', status: 'No logbook is maintained' },
        { id: 't1-26', particulars: 'Check the service records', status: 'Service records are maintained at site.' },
        { id: 't1-27', particulars: 'Understand the operation condition of the transformer.', status: 'Transformer remains in operation 24x7 being stand alone transformer.' },
        { id: 't1-28', particulars: 'Comprehensively check the integrity of the transformer.', status: 'Found the transformer intact' },
        { id: 't1-29', particulars: 'Provision of RTCC and its condition', status: 'RTCC was provisioned but presently it is not in use and kept isolated.' },
        { id: 't1-30', particulars: 'Condition of OLTC', status: 'OLTC is functional' },
        { id: 't1-31', particulars: 'Oil Level in Transformer', status: 'Oil level is adequate in the Transformer' },
        { id: 't1-32', particulars: 'Winding & Oil Temp gauges', status: 'Not operational' },
        { id: 't1-33', particulars: 'Safety of High Winding & Oil temp', status: 'Not operational' },
      ],
    },
    {
      id: 'tr-detail-2',
      tag: 'Transformer No. 2, 3 & 4',
      title: 'Equipment Description: Step-Down Transformers',
      subtitle: 'Dry Type Cast Resin Transformers (11kV/415V) — 3 x 2,000 kVA',
      totalUnits: '3 Nos',
      introText:
        'For secondary distribution 11kV is further stepped down to 415 V through Dry type Transformers. 11 kV HT Breaker Panel and Dry Type 11kV/415V transformers are located at the energy centre separated & behind the mall building but within premises.',
      rows: [
        { id: 't2-1', particulars: 'Equipment Tag / Name', status: 'Transformer No. 2, 3 & 4' },
        { id: 't2-2', particulars: 'Total Units', status: '3 Nos' },
        { id: 't2-3', particulars: 'Location', status: 'Energy Centre' },
        { id: 't2-4', particulars: 'Voltage Transformation', status: '11kV/415V' },
        { id: 't2-5', particulars: 'Type', status: 'Dry Type Cast Resin Transformer' },
        { id: 't2-6', particulars: 'Capacity', status: '2000 kVA each' },
        { id: 't2-7', particulars: 'Installation Year', status: '2005-06' },
        { id: 't2-8', particulars: 'Make', status: 'Kirloskar' },
        { id: 't2-9', particulars: 'Maximum Ampere (LV)', status: '2666.74 Amp each' },
        { id: 't2-10', particulars: 'Winding Material', status: 'Copper' },
        { id: 't2-11', particulars: 'Vector Group', status: 'Dyn-11' },
        { id: 't2-12', particulars: 'Type of Cooling', status: 'AN' },
        { id: 't2-13', particulars: 'Frequency', status: '50 Hz' },
        { id: 't2-14', particulars: 'Specifications', status: 'IS:2026 IS:11171' },
        { id: 't2-15', particulars: 'Total Weight', status: '7000 kg each' },
        { id: 't2-16', particulars: 'Max Temp rise in winding over ambient of 50 DegC', status: '90 deg C' },
        { id: 't2-17', particulars: 'Status', status: 'Operational' },
        { id: 't2-18', particulars: 'Actual Winding Temperature (Deg C)', status: '(Tr1 : R-76 Y-74 B-80)  (Tr2 : R-81 Y-78 B-82) (Tr3 : R-83 Y-79 B-81)' },
        { id: 't2-19', particulars: 'Neutral & Body Earthing', status: '2 GI earthing for body and 2 Copper earthing for Neutral for each Transformers' },
        { id: 't2-20', particulars: 'Ventilation in the Transformer Room', status: 'Provided' },
        { id: 't2-21', particulars: 'Insulation safety mat', status: 'Provided' },
        { id: 't2-22', particulars: 'Fire Safety Equipment', status: 'Provided (CO2 and ABC Type Fire Extinguishers provided)' },
        { id: 't2-23', particulars: 'Safety NOC', status: 'Available' },
        { id: 't2-24', particulars: 'Inspect whether the installation of transformer is complete, crooked, and whether there is any local deformation or vibration.', status: 'Checked and found ok.' },
        { id: 't2-25', particulars: 'Inspect whether the surroundings of the transformer are clean and water-free.', status: 'Yes, Transformer room is cleaned and water free' },
        { id: 't2-26', particulars: 'Check the ventilation equipment in the distribution room or cabinet', status: 'Yes, Natural & forced ventilation both are provisioned' },
        { id: 't2-27', particulars: 'Make sure that there is no overheating phenomenon in every part of the transformer.', status: 'No overheating observed' },
        { id: 't2-28', particulars: 'Make sure that the connection bolts in the transformer is tight, and the transformer has no abnormal noise.', status: 'Doors of transformers are found open while running' },
        { id: 't2-29', particulars: 'The electrical connection part of the casing and the wiring board shall be tight and free of overheating. Check whether there is any damages to the transformer, and dirt and dust inside.', status: 'No damage to any part of the transformer but lot of dirt accumulated inside transformers.' },
        { id: 't2-30', particulars: 'Inspect the logbooks for operation parameters', status: 'Operational Logbooks are maintained and has the record of all operational parameters on hourly basis.' },
        { id: 't2-31', particulars: 'Check the service records', status: 'Service records are maintained at site.' },
        { id: 't2-32', particulars: 'Understand the operation condition of the transformer.', status: 'Transformer remains in operation 24x7 basis on the load requirement.' },
        { id: 't2-33', particulars: 'Comprehensively check the integrity of the transformer.', status: 'Found all the transformers intact' },
        { id: 't2-34', particulars: 'Running Load (Amp)', status: '(Tr1 : R-1010 Y-1100 B-980)   (Tr2 : R-872 Y-798 B-810) (Tr3 : R-766 Y-891 B-844)' },
        { id: 't2-35', particulars: 'Inspect insulation surfaces for any discoloration or signs of heat damage', status: 'No discoloration observed' },
      ],
    },
  ],

  // Slide 73: Transformer Photographic Evidence (6-Photo Grid)
  transformerPhotos: [
    {
      id: 'tp-1',
      title: 'Transformer No. 1',
      imageUrl: '/reference-assets/mep/slide_73_img_0.jpg',
      caption: '10 MVA Oil Type Transformer installed at outdoor green belt yard',
    },
    {
      id: 'tp-2',
      title: 'Transformer No. 2',
      imageUrl: '/reference-assets/mep/slide_73_img_1.jpg',
      caption: '2000 kVA Dry type Cast Resin transformer at Energy Centre',
    },
    {
      id: 'tp-3',
      title: 'Transformer No. 3',
      imageUrl: '/reference-assets/mep/slide_73_img_2.jpg',
      caption: '2000 kVA Dry type Cast Resin transformer at Energy Centre',
    },
    {
      id: 'tp-4',
      title: 'Dirt inside Transformers',
      imageUrl: '/reference-assets/mep/slide_73_img_6.jpg',
      caption: 'Accumulated dirt and dust observed inside marshal box / enclosures',
    },
    {
      id: 'tp-5',
      title: 'No Discoloration observed on insulation',
      imageUrl: '/reference-assets/mep/slide_73_img_8.jpg',
      caption: 'Cast resin coil surface inspected; no tracking or insulation discoloration',
    },
    {
      id: 'tp-6',
      title: 'Body and Neutral Earthings are intact',
      imageUrl: '/reference-assets/mep/slide_73_img_10.jpg',
      caption: 'Dual GI body earth and copper neutral earthing verified intact',
    },
  ],

  graphImages: [
    {
      id: 'gi-1',
      title: 'Load profile for Transformer no-1 (%Thdv & Voltage)',
      imageUrl: '/reference-assets/mep/slide_75_img_1.png',
      description: 'Recorded harmonic distortion %Thdv and voltage waveform analyzer chart.',
    },
  ],

  customTables: [],

  // --- Slides 70 to 145 Modules Default Data ---

  powerQuality: {
    introText:
      "Power quality refers to electric power that drives an electrical load and the load's ability to function properly. Without proper power quality, an electrical device (or load) may malfunction, fail prematurely, or not operate at all.\n\nPower quality analysis is a process that determines the overall safety and efficiency of a building or facility's power supply. This process determines power quality by analyzing both power flow and related factors such as grounding and harmonics.\n\nIn power distribution problems such as harmonic distortion, voltage variation, and poor power factor occur regardless of the size of a facility. These events generate from inside a facility, from neighboring buildings, or directly from the power company.",
    meterImage: '/reference-assets/mep/slide_74_img_1.jpg',
    observations: [
      'The output voltage of all three 2000kva transformers are different and running at 399 to 414 volts.',
      '%THDV are high for transformer no-1. As per IEEE norms, this level should not be more than 5%.',
      '%THDI are also found running high as per IEEE norms this level should not be more than 10%-15%.',
      '%age loading on the transformers was running low in between 27%-36%.',
      'The power factor level was running good for Transformer no-2 & 3 while in case of Transformer no-1 it was running low.',
    ],
    recommendations:
      'It is recommended to reduce and limit the harmonics level by installing the harmonic filter for the load of transformer no-1.',
    summaryRows: [
      {
        id: 'pq-1',
        location: 'Transformer No-1',
        voltage: '396-403.7/399',
        thdv: '9-11',
        current: '1025-1132',
        thdi: '29-32',
        kw: '691-711',
        kva: '728-750',
        pf: '0.94',
      },
      {
        id: 'pq-2',
        location: 'Transformer No-2',
        voltage: '400-408/405',
        thdv: '1.6-2.8',
        current: '829-983',
        thdi: '7-10.5',
        kw: '603-652',
        kva: '607-656',
        pf: '0.99',
      },
      {
        id: 'pq-3',
        location: 'Transformer No-3',
        voltage: '404-423/414',
        thdv: '1.9-2.8',
        current: '581-526',
        thdi: '10-15',
        kw: '468-531',
        kva: '472-534',
        pf: '0.99',
      },
    ],
    waveformImages: [
      { id: 'wf-1', transformer: 'Transformer no-1', parameter: 'Voltage', imageUrl: '/reference-assets/mep/slide_75_img_1.png', caption: 'Voltage Waveform Logging (396 V - 403.7 V)' },
      { id: 'wf-2', transformer: 'Transformer no-1', parameter: '%Thdv', imageUrl: '/reference-assets/mep/slide_75_img_3.png', caption: 'Voltage Total Harmonic Distortion %Thdv (9.0% - 11.0%)' },
      { id: 'wf-3', transformer: 'Transformer no-1', parameter: 'Load in Amps', imageUrl: '/reference-assets/mep/slide_76_img_3.png', caption: 'Current Profile (1025 A - 1132 A)' },
      { id: 'wf-4', transformer: 'Transformer no-1', parameter: '%Thdi', imageUrl: '/reference-assets/mep/slide_76_img_4.png', caption: 'Current Total Harmonic Distortion %Thdi (29.0% - 32.0%)' },
      { id: 'wf-5', transformer: 'Transformer no-1', parameter: 'kW', imageUrl: '/reference-assets/mep/slide_77_img_3.png', caption: 'Active Power Demand (691 kW - 711 kW)' },
      { id: 'wf-6', transformer: 'Transformer no-1', parameter: 'kVA', imageUrl: '/reference-assets/mep/slide_77_img_4.png', caption: 'Apparent Power Demand (728 kVA - 750 kVA)' },
      { id: 'wf-7', transformer: 'Transformer no-1', parameter: 'Power Factor', imageUrl: '/reference-assets/mep/slide_78_img_3.png', caption: 'Operating Power Factor (0.94)' },
      
      { id: 'wf-8', transformer: 'Transformer no-2', parameter: 'Voltage', imageUrl: '/reference-assets/mep/slide_78_img_5.png', caption: 'Voltage Waveform Logging (400 V - 408 V)' },
      { id: 'wf-9', transformer: 'Transformer no-2', parameter: '%Thdv', imageUrl: '/reference-assets/mep/slide_79_img_3.png', caption: 'Voltage Harmonic Distortion %Thdv (1.6% - 2.8%)' },
      { id: 'wf-10', transformer: 'Transformer no-2', parameter: 'Load in Amps', imageUrl: '/reference-assets/mep/slide_79_img_4.png', caption: 'Current Profile (829 A - 983 A)' },
      { id: 'wf-11', transformer: 'Transformer no-2', parameter: '%Thdi', imageUrl: '/reference-assets/mep/slide_80_img_3.png', caption: 'Current Harmonic Distortion %Thdi (7.0% - 10.5%)' },
      { id: 'wf-12', transformer: 'Transformer no-2', parameter: 'kW', imageUrl: '/reference-assets/mep/slide_80_img_4.png', caption: 'Active Power Demand (603 kW - 652 kW)' },
      { id: 'wf-13', transformer: 'Transformer no-2', parameter: 'kVA', imageUrl: '/reference-assets/mep/slide_81_img_3.png', caption: 'Apparent Power Demand (607 kVA - 656 kVA)' },
      { id: 'wf-14', transformer: 'Transformer no-2', parameter: 'Power Factor', imageUrl: '/reference-assets/mep/slide_81_img_4.png', caption: 'Operating Power Factor (0.99)' },
      
      { id: 'wf-15', transformer: 'Transformer no-3', parameter: 'Voltage', imageUrl: '/reference-assets/mep/slide_82_img_3.png', caption: 'Voltage Waveform Logging (398 V - 405 V)' },
      { id: 'wf-16', transformer: 'Transformer no-3', parameter: '%Thdv', imageUrl: '/reference-assets/mep/slide_82_img_4.png', caption: 'Voltage Harmonic Distortion %Thdv (2.1% - 3.4%)' },
      { id: 'wf-17', transformer: 'Transformer no-3', parameter: 'Load in Amps', imageUrl: '/reference-assets/mep/slide_83_img_3.png', caption: 'Current Profile (750 A - 890 A)' },
      { id: 'wf-18', transformer: 'Transformer no-3', parameter: '%Thdi', imageUrl: '/reference-assets/mep/slide_83_img_4.png', caption: 'Current Harmonic Distortion %Thdi (8.2% - 12.0%)' },
      { id: 'wf-19', transformer: 'Transformer no-3', parameter: 'kW', imageUrl: '/reference-assets/mep/slide_84_img_3.png', caption: 'Active Power Demand (520 kW - 580 kW)' },
      { id: 'wf-20', transformer: 'Transformer no-3', parameter: 'kVA', imageUrl: '/reference-assets/mep/slide_84_img_4.png', caption: 'Apparent Power Demand (540 kVA - 610 kVA)' },
      { id: 'wf-21', transformer: 'Transformer no-3', parameter: 'Power Factor', imageUrl: '/reference-assets/mep/slide_85_img_2.png', caption: 'Operating Power Factor (0.97)' },
    ],
  },

  dgAuxiliaries: defaultMepDGAuxiliaries,

  lvPanels: defaultMepLVPanelsData,

  thermalInspection: defaultMepThermalInspectionData,

  testingAudits: {
    earthTestIntro:
      "Earth Resistance test is done to measure the resistance between a grounding electrode and the earth using the 3-point 'Fall of potential earth ground Test' method complying with IS 3043:1993. Allowable value for equipment earthing is < 2.0 Ohms and for neutral/substation earthing is < 1.0 Ohm.",
    earthPits: [
      {
        id: 'ep-1',
        pitTag: 'EP-01',
        location: 'Transformer 1 Neutral Pit',
        measuredOhms: 0.85,
        allowableLimitOhms: 1.0,
        status: 'Pass',
        testDate: '24-Jul-2023',
        conditionRemark: 'Copper plate pit in good condition, watering funnel intact.',
      },
      {
        id: 'ep-2',
        pitTag: 'EP-02',
        location: 'Transformer 2 Neutral Pit',
        measuredOhms: 0.92,
        allowableLimitOhms: 1.0,
        status: 'Pass',
        testDate: '24-Jul-2023',
        conditionRemark: 'Chamber cover damaged; pit requires brickwork repair.',
      },
      {
        id: 'ep-3',
        pitTag: 'EP-03',
        location: 'DG Body Earthing Grid Pit',
        measuredOhms: 1.45,
        allowableLimitOhms: 2.0,
        status: 'Pass',
        testDate: '24-Jul-2023',
        conditionRemark: 'GI strip connection tightened and greased.',
      },
      {
        id: 'ep-4',
        pitTag: 'EP-04',
        location: 'Main LT Panel Body Earth',
        measuredOhms: 2.35,
        allowableLimitOhms: 2.0,
        status: 'Fail',
        testDate: '24-Jul-2023',
        conditionRemark: 'Resistance high. Salt & bentonite slurry chemical recharging required immediately.',
      },
      {
        id: 'ep-5',
        pitTag: 'EP-05',
        location: 'Lightning Arrester Pit #1',
        measuredOhms: 1.1,
        allowableLimitOhms: 2.0,
        status: 'Pass',
        testDate: '24-Jul-2023',
        conditionRemark: 'Isolated pit tested; connection satisfactory.',
      },
      {
        id: 'ep-6',
        pitTag: 'EP-06',
        location: 'UPS Output Neutral Pit',
        measuredOhms: 0.78,
        allowableLimitOhms: 1.0,
        status: 'Pass',
        testDate: '24-Jul-2023',
        conditionRemark: 'Electronic grade earthing with dedicated clean ground.',
      },
    ],
    luxTestIntro:
      'Lux is simply the unit of measure used to describe the number of lumens falling on a square meter. Tested using calibrated digital light meter per NBC 2016 Part 8 / IS 3646 specifications.',
    luxReadings: [
      {
        id: 'lx-1',
        areaZone: 'East Atrium (Central Court)',
        measuredLux: 95,
        standardLux: 200,
        status: 'Non-Compliant',
        observation: 'Several high-bay LED fixtures out of order causing dark patches.',
      },
      {
        id: 'lx-2',
        areaZone: 'West Atrium (Ground Floor)',
        measuredLux: 220,
        standardLux: 200,
        status: 'Compliant',
        observation: 'Uniform illumination across retail frontages and concourse.',
      },
      {
        id: 'lx-3',
        areaZone: 'Main Public Staircases',
        measuredLux: 75,
        standardLux: 150,
        status: 'Sub-optimal',
        observation: 'Lux levels insufficient at intermediate landings; trip hazard.',
      },
      {
        id: 'lx-4',
        areaZone: 'Lower Basement Parking Aisles',
        measuredLux: 45,
        standardLux: 75,
        status: 'Sub-optimal',
        observation: '35% batten tubes defective or removed.',
      },
      {
        id: 'lx-5',
        areaZone: 'External Perimeter & Facade',
        measuredLux: 30,
        standardLux: 50,
        status: 'Sub-optimal',
        observation: 'External pole lights along boundary wall non-functional.',
      },
    ],
  },

  earthResistance: defaultMepEarthResistanceData,
  luxLevelTesting: defaultMepLuxLevelTestingData,

  electricalObservations: defaultMepElectricalObservations,

  // Dynamic Further MEP Pages (Consultant Reports: Plumbing, Fire, HVAC, etc.)
  customPages: [],
};

// Helper Template Generators
export function createDefaultPlumbingPage(): DynamicMepPage {
  return {
    id: `mep-page-${Date.now()}`,
    title: 'Water Supply & Plumbing Infrastructure',
    subtitle: 'Hydro-Pneumatic Booster System, Storage Tanks & Piping Network',
    category: 'Plumbing & Drainage',
    blocks: [
      {
        id: `blk-${Date.now()}-1`,
        type: 'paragraph',
        title: 'System Architecture & Bulk Storage',
        text: 'Water supply to the development is fed from the Municipal mains supplemented by on-site deep borewells. Bulk domestic water is stored in reinforced concrete underground storage tanks (UGST) of 450 kL capacity, with a dedicated 200 kL reserve earmarked for fire-fighting as per NBC Part 4 norms.',
      },
      {
        id: `blk-${Date.now()}-2`,
        type: 'photo_grid',
        title: 'Site Inspection Photographs',
        photos: [
          {
            id: `p-${Date.now()}-1`,
            imageUrl: '/reference-assets/mep/slide_67_img_1.jpg',
            caption: 'Hydro-Pneumatic Booster Skid',
            description: 'Triple-pump variable speed booster system with diaphragm pressure vessels.',
          },
          {
            id: `p-${Date.now()}-2`,
            imageUrl: '/sample-media/site-photo-1.jpg',
            caption: 'Distribution Piping Manifold',
            description: 'Distribution manifold and pressure reducing valves (PRVs) in service shaft.',
          },
        ],
      },
      {
        id: `blk-${Date.now()}-3`,
        type: 'table',
        title: 'Pumping Infrastructure Schedule',
        tableHeaders: ['Equipment Tag', 'Service', 'Rated Flow', 'Head (m)', 'Operating Status'],
        tableRows: [
          ['HYPN-P-01/02', 'Domestic Water Booster', '750 LPM', '45 m', 'Operational (1W + 1S)'],
          ['FLUSH-P-01/02', 'Treated Flushing Water', '500 LPM', '40 m', 'Operational (1W + 1S)'],
        ],
      },
      {
        id: `blk-${Date.now()}-4`,
        type: 'bullet_points',
        title: 'Consultant Recommendations',
        bullets: [
          'Conduct ultrasonic water tank structural inspection and cleaning every 12 months.',
          'Replace rusted suction strainers on domestic pump inlet line within 30 days.',
        ],
      },
    ],
  };
}

export function createDefaultFireProtectionPage(): DynamicMepPage {
  return {
    id: `mep-page-${Date.now()}`,
    title: 'Fire Protection & Life Safety Network',
    subtitle: 'Hydrant Ring Main, Sprinklers, Emergency Diesel Engine & Alarm Integration',
    category: 'Fire Fighting & Protection',
    blocks: [
      {
        id: `blk-${Date.now()}-1`,
        type: 'paragraph',
        title: 'Fire Protection System Overview',
        text: 'The facility is protected by an integrated active fire protection system complying with NBC 2016 Part 4. The system comprises internal wet risers, automatic quartzoid bulb sprinklers, and external yard hydrants.',
        highlightText: 'Notice: CFO Fire NOC is active; mandatory bi-annual mock drill and evacuation audit scheduled for next month.',
        highlightType: 'warning',
      },
      {
        id: `blk-${Date.now()}-2`,
        type: 'image',
        title: 'Main Fire Pump Room & Automatic Diesel Engine Standby',
        imageUrl: '/reference-assets/mep/slide_68_img_1.png',
        imageCaption: 'Dedicated Fire Pump Room (Ground Perimeter)',
        imageDescription: 'Dedicated fire pump room located at ground perimeter. Diesel engine pump started automatically upon loss of pressure during manual testing.',
        badge: 'NBC 2016 Compliant',
      },
      {
        id: `blk-${Date.now()}-3`,
        type: 'bullet_points',
        title: 'Life Safety Audit Observations',
        bullets: [
          'All floor landing valves inspected; 2 hose reel nozzles in south quadrant require replacement.',
          'Clean-agent gas flooding system (FM-200) installed and armed in Server Room and HT Panel Room.',
        ],
      },
    ],
  };
}

export function createDefaultHVACPage(): DynamicMepPage {
  return {
    id: `mep-page-${Date.now()}`,
    title: 'HVAC Plant & Chilled Water Distribution',
    subtitle: 'Water-Cooled Chillers, Cooling Towers, AHU Performance & IAQ Audit',
    category: 'HVAC & Ventilation',
    blocks: [
      {
        id: `blk-${Date.now()}-1`,
        type: 'paragraph',
        title: 'HVAC System Description',
        text: 'Central air-conditioning is provided by 3 x 450 TR water-cooled centrifugal/screw chillers located in the energy centre. Chilled water is pumped to floor-wise Air Handling Units (AHUs) via primary-secondary variable pumping system.',
      },
      {
        id: `blk-${Date.now()}-2`,
        type: 'table',
        title: 'Chiller Plant Performance Audit',
        tableHeaders: ['Chiller Unit', 'Rated Tonnage', 'Refrigerant', 'Entering Chilled Wtr', 'Leaving Chilled Wtr', 'Status'],
        tableRows: [
          ['CH-01', '450 TR', 'R-134a', '54°F', '44°F', 'Operational'],
          ['CH-02', '450 TR', 'R-134a', '54°F', '44°F', 'Operational'],
          ['CH-03', '450 TR', 'R-134a', 'Standby', 'Standby', 'Standby Ready'],
        ],
      },
      {
        id: `blk-${Date.now()}-3`,
        type: 'bullet_points',
        title: 'Consultant Recommendations for HVAC Efficiency',
        bullets: [
          'De-scale condenser tubes on Chiller 01 prior to upcoming summer peak.',
          'Calibrate VAV controller dampers on 2nd floor retail corridor.',
        ],
      },
    ],
  };
}

export function createBlankMepPage(title: string = 'Consultant MEP Assessment Page'): DynamicMepPage {
  return {
    id: `mep-page-${Date.now()}`,
    title,
    subtitle: 'Site Observations & Engineering Audit',
    category: 'General MEP',
    blocks: [
      {
        id: `blk-${Date.now()}-1`,
        type: 'paragraph',
        title: 'Consultant Narrative & Site Overview',
        text: 'Enter detailed findings, consultant assessment notes, and engineering observations here.',
      },
      {
        id: `blk-${Date.now()}-2`,
        type: 'bullet_points',
        title: 'Key Observations & Defect Checklist',
        bullets: [
          'Initial observation finding noted during site visit.',
          'Recommended corrective action for facility management.',
        ],
      },
    ],
  };
}

// Calculation helpers
export function computeTotalConsumptionKwh(rows: PowerConsumptionItem[]): number {
  if (!Array.isArray(rows)) return 0;
  return rows.reduce((sum, r) => {
    const val = typeof r.kwh === 'number' ? r.kwh : parseFloat(String(r.kwh || 0).replace(/,/g, ''));
    return sum + (isNaN(val) ? 0 : val);
  }, 0);
}

export function computeConsumptionPercentages(
  rows: PowerConsumptionItem[]
): Array<PowerConsumptionItem & { percentageNum: number; percentageStr: string; color: string }> {
  const total = computeTotalConsumptionKwh(rows);
  return (rows || []).map((r, idx) => {
    const val = typeof r.kwh === 'number' ? r.kwh : parseFloat(String(r.kwh || 0).replace(/,/g, ''));
    const safeVal = isNaN(val) ? 0 : val;
    const pct = total > 0 ? (safeVal / total) * 100 : 0;
    const roundedPct = Math.round(pct);
    return {
      ...r,
      percentageNum: pct,
      percentageStr: `${roundedPct}%`,
      color: PIE_CHART_COLORS[idx % PIE_CHART_COLORS.length],
    };
  });
}

export function computeDemandPercentages(
  rows: DesignLoadRow[]
): Array<DesignLoadRow & { demandPercentageStr: string }> {
  return (rows || []).map((r) => {
    if (r.demandPercentage && String(r.demandPercentage).includes('%')) {
      return { ...r, demandPercentageStr: String(r.demandPercentage) };
    }
    const dem = typeof r.maxDemandKva === 'number' ? r.maxDemandKva : parseFloat(String(r.maxDemandKva || 0).replace(/,/g, ''));
    const sanc = typeof r.sanctionedLoadKva === 'number' ? r.sanctionedLoadKva : parseFloat(String(r.sanctionedLoadKva || 0).replace(/,/g, ''));
    if (!isNaN(dem) && !isNaN(sanc) && sanc > 0) {
      const pct = Math.round((dem / sanc) * 100);
      return { ...r, demandPercentageStr: `${pct}%` };
    }
    return { ...r, demandPercentageStr: r.demandPercentage ? String(r.demandPercentage) : '0%' };
  });
}
