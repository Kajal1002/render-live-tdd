import { MepVerticalTransportationData } from './types';

export const emptyMepVerticalTransportationData: MepVerticalTransportationData = {
  enabled: true,
  introTitle: 'Vertical Transportation',
  introParagraphs: [],
  introPhotos: [],
  escalators: [],
  escalatorPhotos: [],
  escalatorPhotos1: [],
  escalatorPhotos2: [],
  lifts: [],
  elevatorsCount: 0,
  escalatorsCount: 0,
  vendor: '',
  details: '',
  liftInspectorNote: '',
  auditorNote: '',
};

export const defaultMepVerticalTransportationData: MepVerticalTransportationData = {
  ...emptyMepVerticalTransportationData,
};

export const referenceShipraMallVerticalTransportationData: MepVerticalTransportationData = {
  enabled: true,
  introTitle: 'Vertical Transportation',
  introParagraphs: [
    "Vertical transportation system includes all kinds of transportation media within the mall, such as lifts and escalators.",
    "The mall has total 10 Nos escalators of Kone (Model ECO3000) at the following locations:\n\u2022 West atrium - 6 Nos\n\u2022 East atrium - 3 Nos\n\u2022 Shoppers stop - 1 Nos",
    "All Escalators were inspected by the Electrical Safety Department Uttar Pradesh dt. 06 Sept 2021 and issued NOC for the next three years.",
    "Installation year of escalators ~ 2005. Duty cycle of escalators - 16 hours/ day. Typical Service life of escalators - 100,000 hours. Therefore tentative useful life of escalators - 17 Years i.e. By 2022. Recommended to get the escalators modernized to overcome the challenge of high maintenance, frequent downtime, lagging compliance, and energy consumption.",
    "Out of Total 10 Nos Escalators, only 7 escalators are found operational during audit. 3 Nos escalators were in breakdown due to belt issue. Complaint was logged with AMC vendor and required material was in transit. Therefore inspection was done for only 6 escalators. Due to crowd in Shoppers stop their one escalator also could not be taken into shutdown and testing.",
    "All Escalators are under comprehensive AMC with OEM Kone so periodic maintenance is carried out by Kone maintenance team as per schedule. All the maintenance records are found at site."
],
  introPhotos: [
    {
        "id": "vt-intro-1",
        "caption": "Mall Atrium Escalators in Operation",
        "imageUrl": "/reference-assets/vt/slide_146_img_1.jpg"
    },
    {
        "id": "vt-intro-2",
        "caption": "Central Atrium Vertical Transportation",
        "imageUrl": "/reference-assets/vt/slide_146_img_2.png"
    }
],
  escalators: [
    {
        "id": "esc-1",
        "unitName": "Escalator #1",
        "location": "West atrium (Lower Ground to Ground)",
        "environment": "Indoor",
        "manufacturer": "Kone",
        "observations": [
            "Skirt deflector brushes are not provided.",
            "Step demarcation lights are not provided.",
            "Yellow coating is recommended on the aluminum comb plate at both ends.",
            "No step demarcation with yellow paint provided.",
            "No Traffic lights located in the decking.",
            "Auto-start on passenger approach device is not provided.",
            "ELCB is not provided."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Description of the Installation",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Location",
                "status": "West atrium (Lower Ground to Ground)",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Environment",
                "status": "Indoor",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Manufacturer",
                "status": "Kone",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Model",
                "status": "ECO3000 (E3C)",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Equipment Identification No.",
                "status": "Escalator 1",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Angle of Inclination",
                "status": "30 deg",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Rated Speed (m/s)",
                "status": "0.5 m/s",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Capacity (Persons / hour)",
                "status": "9000",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Step Width (mm)",
                "status": "1000mm",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Step Depth (mm)",
                "status": "380mm",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Step Height (mm)",
                "status": "240mm",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Distance between Handrail Centrelines (mm)",
                "status": "1200mm",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Horizontal Travel Distance of the Steps at the ends",
                "status": "2 Steps",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Contract Power Supply",
                "status": "415 Volts / 50Hz",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Phase Type of Balustrade",
                "status": "Tempered Glass",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Machinery Location",
                "status": "Inside Truss",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Is yellow band provided on side edges/ leading/ trailing edge?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Is sump pump provided at upper/lower station?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Is remote monitoring facilities provided?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Step Chain",
                "status": "Inside roller chains (\u00d8 75 x 1 in. [23.5 mm])",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Duty Cycle",
                "status": "Up to 16 hours/day",
                "remark": ""
            },
            {
                "srNo": "V",
                "check": "Typical Service life as recommended by OEM",
                "status": "100,000 hours",
                "remark": "Over in 2023"
            },
            {
                "srNo": "W",
                "check": "Safety Standard",
                "status": "The European Standard EN 115:1995, with the incorporation of amendments A1:2000 and A2:2004",
                "remark": ""
            },
            {
                "srNo": "2. Static Examination",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Are the combplates and terminal guides adjusted properly?",
                "status": "Yes",
                "remark": "Some teeth of comb plates are broken"
            },
            {
                "srNo": "B",
                "check": "Has the brake(s) been examined and found to be in order?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Is an auxiliary brake provided?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Dynamic Tests",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Has the operation brake been tested at no load / full load up/down condition?",
                "status": "Yes",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "And The stopping distance is",
                "status": "350mm",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Does the auxiliary brake operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Does the overspeed device operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Overload Protection",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "4. Clearance",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is the clearance between consecutive steps not exceeding 6mm?",
                "status": "No",
                "remark": "3-4 mm"
            },
            {
                "srNo": "B",
                "check": "Is the clearance between step and adjacent skirting not exceeding 4mm?",
                "status": "No",
                "remark": "2mm"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "C",
                "check": "Is the total clearance between step and both skirting not exceeding 7mm?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Is the clearance between the upper surface of the step and the root of the comb teeth not exceeding 4mm?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Is the distance between the floor and the lower point of the handrail into the newel within the range of 0.1m to 0.25m?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "5. Earthing",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is all metalwork enclosing conductors bonded to earth?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Is the maximum continuity resistance to earth less than 0.5?",
                "status": "Earthing pit is not identified. However potential difference b/w neutral and earth was found more than 2 volt so recommended to check and maintain the earthing.",
                "remark": ""
            },
            {
                "srNo": "6. Half Hour Run",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "The escalator is to run unladen, fifteen minutes in the up/forward direction followed by fifteen minutes in the down/backward direction.",
                "status": "Checked in forward direction.",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Any Abnormal Observation?",
                "status": "No, minor shaking of steps while running",
                "remark": ""
            },
            {
                "srNo": "7. General Safety",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Emergency Stop Switches",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Broken Step Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Broken Drive Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Handrail Inlet Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Non-reversal Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Combplate Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Operation Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Step Sagging Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Skirt Panel Switch",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Phase Protection Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Overspeed Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Broken Handrail Device",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Auxiliary Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "8. General (Other Works)",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Notices/pictographs for passengers",
                "status": "Yes",
                "remark": "Displayed"
            },
            {
                "srNo": "B",
                "check": "Guards at adjacent building obstacles and criss-cross escalators",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "C",
                "check": "Rigid guard adjacent to escalator handrail",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "D",
                "check": "Notice on access door to machinery spaces",
                "status": "Yes",
                "remark": "Provided"
            }
        ]
    },
    {
        "id": "esc-2",
        "unitName": "Escalator #2",
        "location": "West atrium (Ground to Lower Ground)",
        "environment": "Indoor",
        "manufacturer": "Kone",
        "observations": [
            "Skirt deflector brushes are not provided.",
            "Step demarcation lights are not provided.",
            "Yellow coating is recommended on the aluminum comb plate at both ends.",
            "No step demarcation with yellow paint provided.",
            "No Traffic lights located in the decking.",
            "Auto-start on passenger approach device is not provided.",
            "ELCB is not provided."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Description of the Installation",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Location",
                "status": "West atrium (Ground to Lower Ground)",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Environment",
                "status": "Indoor",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Manufacturer",
                "status": "Kone",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Model",
                "status": "ECO3000 (E3C)",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Equipment Identification No.",
                "status": "Escalator 2",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Angle of Inclination",
                "status": "30 deg",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Rated Speed (m/s)",
                "status": "0.5 m/s",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Capacity (Persons / hour)",
                "status": "9000",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Step Width (mm)",
                "status": "1000mm",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Step Depth (mm)",
                "status": "380mm",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Step Height (mm)",
                "status": "240mm",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Distance between Handrail Centrelines (mm)",
                "status": "1200mm",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Horizontal Travel Distance of the Steps at the ends",
                "status": "2 Steps",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Contract Power Supply",
                "status": "415 Volts / 50Hz",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Phase Type of Balustrade",
                "status": "Tempered Glass",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Machinery Location",
                "status": "Inside Truss",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Is yellow band provided on side edges/ leading/ trailing edge?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Is sump pump provided at upper/lower station?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Is remote monitoring facilities provided?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Step Chain",
                "status": "Inside roller chains (\u00d8 75 x 1 in. [23.5 mm])",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Duty Cycle",
                "status": "Up to 16 hours/day",
                "remark": ""
            },
            {
                "srNo": "V",
                "check": "Typical Service life as recommended by OEM",
                "status": "100,000 hours",
                "remark": "Over in 2023"
            },
            {
                "srNo": "W",
                "check": "Safety Standard",
                "status": "The European Standard EN 115:1995, with the incorporation of amendments A1:2000 and A2:2004",
                "remark": ""
            },
            {
                "srNo": "2. Static Examination",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Are the combplates and terminal guides adjusted properly?",
                "status": "Yes",
                "remark": "Some teeth of comb plates are broken"
            },
            {
                "srNo": "B",
                "check": "Has the brake(s) been examined and found to be in order?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Is an auxiliary brake provided?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Dynamic Tests",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Has the operation brake been tested at no load / full load up/down condition?",
                "status": "Yes",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "And The stopping distance is",
                "status": "350mm",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Does the auxiliary brake operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Does the overspeed device operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Overload Protection",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "4. Clearance",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is the clearance between consecutive steps not exceeding 6mm?",
                "status": "No",
                "remark": "3-4 mm"
            },
            {
                "srNo": "B",
                "check": "Is the clearance between step and adjacent skirting not exceeding 4mm?",
                "status": "No",
                "remark": "2mm"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "C",
                "check": "Is the total clearance between step and both skirting not exceeding 7mm?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Is the clearance between the upper surface of the step and the root of the comb teeth not exceeding 4mm?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Is the distance between the floor and the lower point of the handrail into the newel within the range of 0.1m to 0.25m?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "5. Earthing",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is all metalwork enclosing conductors bonded to earth?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Is the maximum continuity resistance to earth less than 0.5?",
                "status": "Earthing pit is not identified. However potential difference b/w neutral and earth was found more than 2 volt so recommended to check and maintain the earthing.",
                "remark": ""
            },
            {
                "srNo": "6. Half Hour Run",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "The escalator is to run unladen, fifteen minutes in the up/forward direction followed by fifteen minutes in the down/backward direction.",
                "status": "Checked in forward direction.",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Any Abnormal Observation?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "7. General Safety",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Emergency Stop Switches",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Broken Step Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Broken Drive Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Handrail Inlet Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Non-reversal Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Combplate Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Operation Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Step Sagging Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Skirt Panel Switch",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Phase Protection Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Overspeed Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Broken Handrail Device",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Auxiliary Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "8. General (Other Works)",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Notices/pictographs for passengers",
                "status": "Yes",
                "remark": "Displayed"
            },
            {
                "srNo": "B",
                "check": "Guards at adjacent building obstacles and criss-cross escalators",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "C",
                "check": "Rigid guard adjacent to escalator handrail",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "D",
                "check": "Notice on access door to machinery spaces",
                "status": "Yes",
                "remark": "Provided"
            }
        ]
    },
    {
        "id": "esc-3",
        "unitName": "Escalator #3",
        "location": "West atrium (Ground to First Floor)",
        "environment": "Indoor",
        "manufacturer": "Kone",
        "observations": [
            "Skirt deflector brushes are not provided.",
            "Step demarcation lights are not provided.",
            "Yellow coating is recommended on the aluminum comb plate at both ends.",
            "No step demarcation with yellow paint provided.",
            "No Traffic lights located in the decking.",
            "Auto-start on passenger approach device is not provided.",
            "ELCB is not provided."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Description of the Installation",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Location",
                "status": "West atrium (Ground to First Floor)",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Environment",
                "status": "Indoor",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Manufacturer",
                "status": "Kone",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Model",
                "status": "ECO3000 (E3C)",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Equipment Identification No.",
                "status": "Escalator 3",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Angle of Inclination",
                "status": "30 deg",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Rated Speed (m/s)",
                "status": "0.5 m/s",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Capacity (Persons / hour)",
                "status": "9000",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Step Width (mm)",
                "status": "1000mm",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Step Depth (mm)",
                "status": "380mm",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Step Height (mm)",
                "status": "240mm",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Distance between Handrail Centrelines (mm)",
                "status": "1200mm",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Horizontal Travel Distance of the Steps at the ends",
                "status": "2 Steps",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Contract Power Supply",
                "status": "415 Volts / 50Hz",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Phase Type of Balustrade",
                "status": "Tempered Glass",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Machinery Location",
                "status": "Inside Truss",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Is yellow band provided on side edges/ leading/ trailing edge?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Is sump pump provided at upper/lower station?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Is remote monitoring facilities provided?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Step Chain",
                "status": "Inside roller chains (\u00d8 75 x 1 in. [23.5 mm])",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Duty Cycle",
                "status": "Up to 16 hours/day",
                "remark": ""
            },
            {
                "srNo": "V",
                "check": "Typical Service life as recommended by OEM",
                "status": "100,000 hours",
                "remark": "Over in 2023"
            },
            {
                "srNo": "W",
                "check": "Safety Standard",
                "status": "The European Standard EN 115:1995, with the incorporation of amendments A1:2000 and A2:2004",
                "remark": ""
            },
            {
                "srNo": "2. Static Examination",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Are the combplates and terminal guides adjusted properly?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Has the brake(s) been examined and found to be in order?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Is an auxiliary brake provided?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Dynamic Tests",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Has the operation brake been tested at no load / full load up/down condition?",
                "status": "Yes",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "And The stopping distance is",
                "status": "350mm",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Does the auxiliary brake operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Does the overspeed device operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Overload Protection",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "4. Clearance",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is the clearance between consecutive steps not exceeding 6mm?",
                "status": "No",
                "remark": "3-4 mm"
            },
            {
                "srNo": "B",
                "check": "Is the clearance between step and adjacent skirting not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "c",
                "check": "Is the total clearance between step and both skirting not exceeding 7mm?",
                "status": "No",
                "remark": "6mm"
            },
            {
                "srNo": "D",
                "check": "Is the clearance between the upper surface of the step and the root of the comb teeth not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            },
            {
                "srNo": "E",
                "check": "Is the distance between the floor and the lower point of the handrail into the newel within the range of 0.1m to 0.25m?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "5. Earthing",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is all metalwork enclosing conductors bonded to earth?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Is the maximum continuity resistance to earth less than 0.5?",
                "status": "Earthing pit is not identified. However potential difference b/w neutral and earth was found more than 2 volt so recommended to check and maintain the earthing.",
                "remark": ""
            },
            {
                "srNo": "6. Half Hour Run",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "The escalator is to run unladen, fifteen minutes in the up/forward direction followed by fifteen minutes in the down/backward direction.",
                "status": "Checked in forward direction.",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Any Abnormal Observation?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "7. General Safety",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Emergency Stop Switches",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Broken Step Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Broken Drive Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Handrail Inlet Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Non-reversal Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Combplate Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Operation Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Step Sagging Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Skirt Panel Switch",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Phase Protection Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Overspeed Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Broken Handrail Device",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Auxiliary Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "8. General (Other Works)",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Notices/pictographs for passengers",
                "status": "Yes",
                "remark": "Displayed"
            },
            {
                "srNo": "B",
                "check": "Guards at adjacent building obstacles and criss-cross escalators",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "C",
                "check": "Rigid guard adjacent to escalator handrail",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "D",
                "check": "Notice on access door to machinery spaces",
                "status": "Yes",
                "remark": "Provided"
            }
        ]
    },
    {
        "id": "esc-4",
        "unitName": "Escalator #4",
        "location": "West atrium (First Floor to Ground Floor)",
        "environment": "Indoor",
        "manufacturer": "Kone",
        "observations": [
            "Skirt deflector brushes are not provided.",
            "Step demarcation lights are not provided.",
            "Yellow coating is recommended on the aluminum comb plate at both ends.",
            "No step demarcation with yellow paint provided.",
            "No Traffic lights located in the decking.",
            "Auto-start on passenger approach device is not provided.",
            "ELCB is not provided."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Description of the Installation",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Location",
                "status": "West atrium (First Floor to Ground Floor)",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Environment",
                "status": "Indoor",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Manufacturer",
                "status": "Kone",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Model",
                "status": "ECO3000 (E3C)",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Equipment Identification No.",
                "status": "Escalator 4",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Angle of Inclination",
                "status": "30 deg",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Rated Speed (m/s)",
                "status": "0.5 m/s",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Capacity (Persons / hour)",
                "status": "9000",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Step Width (mm)",
                "status": "1000mm",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Step Depth (mm)",
                "status": "380mm",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Step Height (mm)",
                "status": "240mm",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Distance between Handrail Centrelines (mm)",
                "status": "1200mm",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Horizontal Travel Distance of the Steps at the ends",
                "status": "2 Steps",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Contract Power Supply",
                "status": "415 Volts / 50Hz",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Phase Type of Balustrade",
                "status": "Tempered Glass",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Machinery Location",
                "status": "Inside Truss",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Is yellow band provided on side edges/ leading/ trailing edge?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Is sump pump provided at upper/lower station?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Is remote monitoring facilities provided?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Step Chain",
                "status": "Inside roller chains (\u00d8 75 x 1 in. [23.5 mm])",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Duty Cycle",
                "status": "Up to 16 hours/day",
                "remark": ""
            },
            {
                "srNo": "V",
                "check": "Typical Service life as recommended by OEM",
                "status": "100,000 hours",
                "remark": "Over in 2023"
            },
            {
                "srNo": "W",
                "check": "Safety Standard",
                "status": "The European Standard EN 115:1995, with the incorporation of amendments A1:2000 and A2:2004",
                "remark": ""
            },
            {
                "srNo": "2. Static Examination",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Are the combplates and terminal guides adjusted properly?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Has the brake(s) been examined and found to be in order?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Is an auxiliary brake provided?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Dynamic Tests",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Has the operation brake been tested at no load / full load up/down condition?",
                "status": "Yes",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "And The stopping distance is",
                "status": "350mm",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Does the auxiliary brake operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Does the overspeed device operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Overload Protection",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "4. Clearance",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is the clearance between consecutive steps not exceeding 6mm?",
                "status": "No",
                "remark": "3-4 mm"
            },
            {
                "srNo": "B",
                "check": "Is the clearance between step and adjacent skirting not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "C",
                "check": "Is the total clearance between step and both skirting not exceeding 7mm?",
                "status": "No",
                "remark": "6mm"
            },
            {
                "srNo": "D",
                "check": "Is the clearance between the upper surface of the step and the root of the comb teeth not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            },
            {
                "srNo": "E",
                "check": "Is the distance between the floor and the lower point of the handrail into the newel within the range of 0.1m to 0.25m?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "5. Earthing",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is all metalwork enclosing conductors bonded to earth?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Is the maximum continuity resistance to earth less than 0.5?",
                "status": "Earthing pit is not identified. However potential difference b/w neutral and earth was found more than 2 volt so recommended to check and maintain the earthing.",
                "remark": ""
            },
            {
                "srNo": "6. Half Hour Run",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "The escalator is to run unladen, fifteen minutes in the up/forward direction followed by fifteen minutes in the down/backward direction.",
                "status": "Checked in forward direction.",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Any Abnormal Observation?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "7. General Safety",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Emergency Stop Switches",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Broken Step Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Broken Drive Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Handrail Inlet Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Non-reversal Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Combplate Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Operation Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Step Sagging Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Skirt Panel Switch",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Phase Protection Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Overspeed Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Broken Handrail Device",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Auxiliary Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "8. General (Other Works)",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Notices/pictographs for passengers",
                "status": "Yes",
                "remark": "Displayed"
            },
            {
                "srNo": "B",
                "check": "Guards at adjacent building obstacles and criss-cross escalators",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "C",
                "check": "Rigid guard adjacent to escalator handrail",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "D",
                "check": "Notice on access door to machinery spaces",
                "status": "Yes",
                "remark": "Provided"
            }
        ]
    },
    {
        "id": "esc-5",
        "unitName": "Escalator #5",
        "location": "West atrium (First Floor to Second Floor)",
        "environment": "Indoor",
        "manufacturer": "Kone",
        "observations": [
            "Skirt deflector brushes are not provided.",
            "Step demarcation lights are not provided.",
            "Yellow coating is recommended on the aluminum comb plate at both ends.",
            "No step demarcation with yellow paint provided.",
            "No Traffic lights located in the decking.",
            "Auto-start on passenger approach device is not provided.",
            "ELCB is not provided."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Description of the Installation",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Location",
                "status": "West atrium (First Floor to Second Floor)",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Environment",
                "status": "Indoor",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Manufacturer",
                "status": "Kone",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Model",
                "status": "ECO3000 (E3C)",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Equipment Identification No.",
                "status": "Escalator 5",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Angle of Inclination",
                "status": "30 deg",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Rated Speed (m/s)",
                "status": "0.5 m/s",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Capacity (Persons / hour)",
                "status": "9000",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Step Width (mm)",
                "status": "1000mm",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Step Depth (mm)",
                "status": "380mm",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Step Height (mm)",
                "status": "240mm",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Distance between Handrail Centrelines (mm)",
                "status": "1200mm",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Horizontal Travel Distance of the Steps at the ends",
                "status": "2 Steps",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Contract Power Supply",
                "status": "415 Volts / 50Hz",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Phase Type of Balustrade",
                "status": "Tempered Glass",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Machinery Location",
                "status": "Inside Truss",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Is yellow band provided on side edges/ leading/ trailing edge?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Is sump pump provided at upper/lower station?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Is remote monitoring facilities provided?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Step Chain",
                "status": "Inside roller chains (\u00d8 75 x 1 in. [23.5 mm])",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Duty Cycle",
                "status": "Up to 16 hours/day",
                "remark": ""
            },
            {
                "srNo": "V",
                "check": "Typical Service life as recommended by OEM",
                "status": "100,000 hours",
                "remark": "Over in 2023"
            },
            {
                "srNo": "W",
                "check": "Safety Standard",
                "status": "The European Standard EN 115:1995, with the incorporation of amendments A1:2000 and A2:2004",
                "remark": ""
            },
            {
                "srNo": "2. Static Examination",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Are the combplates and terminal guides adjusted properly?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Has the brake(s) been examined and found to be in order?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Is an auxiliary brake provided?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Dynamic Tests",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Has the operation brake been tested at no load / full load up/down condition?",
                "status": "Yes",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "And The stopping distance is",
                "status": "350mm",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Does the auxiliary brake operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Does the overspeed device operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Overload Protection",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "4. Clearance",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is the clearance between consecutive steps not exceeding 6mm?",
                "status": "No",
                "remark": "3-4 mm"
            },
            {
                "srNo": "B",
                "check": "Is the clearance between step and adjacent skirting not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "C",
                "check": "Is the total clearance between step and both skirting not exceeding 7mm?",
                "status": "No",
                "remark": "6mm"
            },
            {
                "srNo": "D",
                "check": "Is the clearance between the upper surface of the step and the root of the comb teeth not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            },
            {
                "srNo": "E",
                "check": "Is the distance between the floor and the lower point of the handrail into the newel within the range of 0.1m to 0.25m?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "5. Earthing",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is all metalwork enclosing conductors bonded to earth?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Is the maximum continuity resistance to earth less than 0.5?",
                "status": "Earthing pit is not identified. However potential difference b/w neutral and earth was found more than 2 volt so recommended to check and maintain the earthing.",
                "remark": ""
            },
            {
                "srNo": "6. Half Hour Run",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "The escalator is to run unladen, fifteen minutes in the up/forward direction followed by fifteen minutes in the down/backward direction.",
                "status": "Checked in forward direction.",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Any Abnormal Observation?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "7. General Safety",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Emergency Stop Switches",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Broken Step Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Broken Drive Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Handrail Inlet Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Non-reversal Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Combplate Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Operation Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Step Sagging Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Skirt Panel Switch",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Phase Protection Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Overspeed Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Broken Handrail Device",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Auxiliary Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "8. General (Other Works)",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Notices/pictographs for passengers",
                "status": "Yes",
                "remark": "Displayed"
            },
            {
                "srNo": "B",
                "check": "Guards at adjacent building obstacles and criss-cross escalators",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "C",
                "check": "Rigid guard adjacent to escalator handrail",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "D",
                "check": "Notice on access door to machinery spaces",
                "status": "Yes",
                "remark": "Provided"
            }
        ]
    },
    {
        "id": "esc-6",
        "unitName": "Escalator #6",
        "location": "West atrium (Second Floor to First Floor)",
        "environment": "Indoor",
        "manufacturer": "Kone",
        "observations": [
            "Skirt deflector brushes are not provided.",
            "Step demarcation lights are not provided.",
            "Yellow coating is recommended on the aluminum comb plate at both ends.",
            "No step demarcation with yellow paint provided.",
            "No Traffic lights located in the decking.",
            "Auto-start on passenger approach device is not provided.",
            "ELCB is not provided."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Description of the Installation",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Location",
                "status": "West atrium (Second Floor to First Floor)",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Environment",
                "status": "Indoor",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Manufacturer",
                "status": "Kone",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Model",
                "status": "ECO3000 (E3C)",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Equipment Identification No.",
                "status": "Escalator 6",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Angle of Inclination",
                "status": "30 deg",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Rated Speed (m/s)",
                "status": "0.5 m/s",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Capacity (Persons / hour)",
                "status": "9000",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Step Width (mm)",
                "status": "1000mm",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Step Depth (mm)",
                "status": "380mm",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Step Height (mm)",
                "status": "240mm",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Distance between Handrail Centrelines (mm)",
                "status": "1200mm",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Horizontal Travel Distance of the Steps at the ends",
                "status": "2 Steps",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Contract Power Supply",
                "status": "415 Volts / 50Hz",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Phase Type of Balustrade",
                "status": "Tempered Glass",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Machinery Location",
                "status": "Inside Truss",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Is yellow band provided on side edges/ leading/ trailing edge?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Is sump pump provided at upper/lower station?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Is remote monitoring facilities provided?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Step Chain",
                "status": "Inside roller chains (\u00d8 75 x 1 in. [23.5 mm])",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Duty Cycle",
                "status": "Up to 16 hours/day",
                "remark": ""
            },
            {
                "srNo": "V",
                "check": "Typical Service life as recommended by OEM",
                "status": "100,000 hours",
                "remark": "Over in 2023"
            },
            {
                "srNo": "W",
                "check": "Safety Standard",
                "status": "The European Standard EN 115:1995, with the incorporation of amendments A1:2000 and A2:2004",
                "remark": ""
            },
            {
                "srNo": "2. Static Examination",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Are the combplates and terminal guides adjusted properly?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Has the brake(s) been examined and found to be in order?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Is an auxiliary brake provided?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Dynamic Tests",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Has the operation brake been tested at no load / full load up/down condition?",
                "status": "Yes",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "And The stopping distance is",
                "status": "350mm",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Does the auxiliary brake operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Does the overspeed device operate properly?",
                "status": "OEM Kone did not permit",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Overload Protection",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "4. Clearance",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is the clearance between consecutive steps not exceeding 6mm?",
                "status": "No",
                "remark": "3-4 mm"
            },
            {
                "srNo": "B",
                "check": "Is the clearance between step and adjacent skirting not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "C",
                "check": "Is the total clearance between step and both skirting not exceeding 7mm?",
                "status": "No",
                "remark": "6mm"
            },
            {
                "srNo": "D",
                "check": "Is the clearance between the upper surface of the step and the root of the comb teeth not exceeding 4mm?",
                "status": "No",
                "remark": "3mm"
            },
            {
                "srNo": "E",
                "check": "Is the distance between the floor and the lower point of the handrail into the newel within the range of 0.1m to 0.25m?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "5. Earthing",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Is all metalwork enclosing conductors bonded to earth?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Is the maximum continuity resistance to earth less than 0.5?",
                "status": "Earthing pit is not identified. However potential difference b/w neutral and earth was found more than 2 volt so recommended to check and maintain the earthing.",
                "remark": ""
            },
            {
                "srNo": "6. Half Hour Run",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "The escalator is to run unladen, fifteen minutes in the up/forward direction followed by fifteen minutes in the down/backward direction.",
                "status": "Checked in forward direction.",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Any Abnormal Observation?",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "7. General Safety",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Emergency Stop Switches",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Broken Step Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Broken Drive Chain Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Handrail Inlet Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Non-reversal Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Combplate Switch",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Operation Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Step Sagging Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Skirt Panel Switch",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Phase Protection Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Overspeed Device",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Broken Handrail Device",
                "status": "No",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "Auxiliary Brake",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "8. General (Other Works)",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Notices/pictographs for passengers",
                "status": "Yes",
                "remark": "Displayed"
            },
            {
                "srNo": "B",
                "check": "Guards at adjacent building obstacles and criss-cross escalators",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "C",
                "check": "Rigid guard adjacent to escalator handrail",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "D",
                "check": "Notice on access door to machinery spaces",
                "status": "Yes",
                "remark": "Provided"
            }
        ]
    }
],
  escalatorPhotos1: [
    {
        "id": "esc-photo-1-1",
        "caption": "Control Panel, No ELCB",
        "imageUrl": "/reference-assets/vt/slide_159_img_1.jpg"
    },
    {
        "id": "esc-photo-1-2",
        "caption": "Broken Comb teeth",
        "imageUrl": "/reference-assets/vt/slide_159_img_2.jpg"
    },
    {
        "id": "esc-photo-1-3",
        "caption": "Functional Check of Safeties / Lower Pit rusted",
        "imageUrl": "/reference-assets/vt/slide_159_img_3.jpg"
    },
    {
        "id": "esc-photo-1-4",
        "caption": "No three Side yellow demarcation on steps",
        "imageUrl": "/reference-assets/vt/slide_159_img_4.jpg"
    },
    {
        "id": "esc-photo-1-5",
        "caption": "No Skirt brush",
        "imageUrl": "/reference-assets/vt/slide_159_img_5.jpg"
    },
    {
        "id": "esc-photo-1-6",
        "caption": "No Yellow coating on comb plate",
        "imageUrl": "/reference-assets/vt/slide_159_img_6.jpg"
    }
],
  escalatorPhotos2: [
    {
        "id": "esc-photo-2-1",
        "caption": "Earth bonding of the machine",
        "imageUrl": "/reference-assets/vt/slide_160_img_1.jpg"
    },
    {
        "id": "esc-photo-2-2",
        "caption": "Safety Signage displayed",
        "imageUrl": "/reference-assets/vt/slide_160_img_2.jpg"
    },
    {
        "id": "esc-photo-2-3",
        "caption": "Maintenance records of AMC",
        "imageUrl": "/reference-assets/vt/slide_160_img_3.jpg"
    },
    {
        "id": "esc-photo-2-4",
        "caption": "All 6 escalators operational at West atrium",
        "imageUrl": "/reference-assets/vt/slide_160_img_4.jpg"
    },
    {
        "id": "esc-photo-2-5",
        "caption": "Usage Instruction of escalators displayed.",
        "imageUrl": "/reference-assets/vt/slide_160_img_5.jpg"
    },
    {
        "id": "esc-photo-2-6",
        "caption": "All 3 non-operational escalators of East atrium",
        "imageUrl": "/reference-assets/vt/slide_160_img_6.jpg"
    }
],
  lifts: [
    {
        "id": "lift-1",
        "equipmentId": "Lift # 1",
        "capacity": "816 kg / 12 Passenger",
        "location": "West atrium (Rear Left Side)",
        "status": "Operational",
        "type": "Passenger",
        "installationYear": "2004-05",
        "level": "LG to 2nd Floor",
        "typeAndLevels": "Passenger / Level : LG to 2nd Floor",
        "observations": [
            "No Light in Lift Machine room.",
            "No Smoke Detector in Lift Machine room",
            "Motor cooling fan is not working.",
            "Main MCB is designed for 40 deg C ambient temperature however during summer temperature exceed this limit so recommended to install AC or replace the MCB.",
            "No Earth Leakage Circuit breaker provided in main electrical panel for safety of leakage current.",
            "Machine room is dirty and few unwanted material is stored in it.",
            "Exhaust fan of machine room is out of order and the temperature of room is high.",
            "Control panel of Lift is kept open due to heating issue which cause dirt accumulation on controlling PCB and electrical contacts.",
            "No Service record logbook available in the machine room.",
            "Oil leakage from gear of machine.",
            "Intercom is not functional in the machine room.",
            "No insulation mat provided in front of the electrical panel in machine room.",
            "ARD is not provisioned."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Inspection of Lift Pit",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Clean and dry",
                "status": "Yes",
                "remark": "Dry but not cleaned"
            },
            {
                "srNo": "B",
                "check": "Provision of ladder",
                "status": "Yes",
                "remark": "Ladder provided"
            },
            {
                "srNo": "C",
                "check": "Condition of buffer for car & Weight",
                "status": "Intact, Not bent",
                "remark": "Spring type Buffer"
            },
            {
                "srNo": "D",
                "check": "Vertical clearance between car and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "E",
                "check": "Vertical clearance between counterweight and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "F",
                "check": "Counterweight guard screen",
                "status": "Provided",
                "remark": "Upto a height of 2 mtrs"
            },
            {
                "srNo": "G",
                "check": "Provision of pit switch and arrangement for lighting",
                "status": "Provided",
                "remark": "Some lights not working"
            },
            {
                "srNo": "H",
                "check": "Operation of pit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Condition of tension pulley of governor rope.",
                "status": "Intact",
                "remark": "It has free movement."
            },
            {
                "srNo": "J",
                "check": "Condition of rollers of limit switches",
                "status": "Worn out",
                "remark": "Recommend replacement"
            },
            {
                "srNo": "K",
                "check": "Condition of trailing cable & its termination",
                "status": "Found intact",
                "remark": "Properly terminated"
            },
            {
                "srNo": "L",
                "check": "Condition of wiring inside the lift pit",
                "status": "Connected",
                "remark": "But lot of dirt over wiring"
            },
            {
                "srNo": "2. Inspection of Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Display of Car capacity & other safety instructions",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "B",
                "check": "Provision of fan/blower and its condition",
                "status": "Yes, Provided",
                "remark": "Fans are functional"
            },
            {
                "srNo": "C",
                "check": "Provision of emergency alarm bell and its condition",
                "status": "Yes, Provided",
                "remark": "Bell not functional"
            },
            {
                "srNo": "D",
                "check": "Provision for intercom and its working status",
                "status": "Calling button provided",
                "remark": "But it is not functional."
            },
            {
                "srNo": "E",
                "check": "Provision for Floor indication",
                "status": "Provided",
                "remark": "Functional"
            },
            {
                "srNo": "F",
                "check": "Condition of car lighting",
                "status": "Functional",
                "remark": "Adequate light in lift car"
            },
            {
                "srNo": "G",
                "check": "General condition of the lift car sides, top and flooring",
                "status": "Satisfactory",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Sill gap between car sill and landing sill at each landing",
                "status": "20mm",
                "remark": "Should not exceed 30mm"
            },
            {
                "srNo": "I",
                "check": "Landing level of car with respect to landing sill at all landing for up and down direction.",
                "status": "Same level",
                "remark": "But with weight it gets lower by ~ 5 mm"
            },
            {
                "srNo": "J",
                "check": "Experience of Jerk in the car at the time of starting or stopping.",
                "status": "No jerk noticed",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Operation of stop button (Push button type only)",
                "status": "Not functional",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Check for ARD",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "While lift is moving, is the floor position correctly displayed?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Inspection of Top of the Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of maintenance switch on car top",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "Earthing of metal parts of lift car",
                "status": "Yes, Earthing connected",
                "remark": "But Earthing pit is not located at site."
            },
            {
                "srNo": "C",
                "check": "Condition of Hoist way",
                "status": "Maintained & cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Observe whether the retiring cam comes in contact with the lever of landing gate locks",
                "status": "Yes",
                "remark": "Functioning properly"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "E",
                "check": "Condition of car guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": "But reasonable play is observed"
            },
            {
                "srNo": "F",
                "check": "Condition of counterweight guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Condition of trailing cable",
                "status": "Insulation frayed",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of safety switch on car top",
                "status": "Functional",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Lubrication of car and counterweight guides",
                "status": "No",
                "remark": "Not properly lubricated"
            },
            {
                "srNo": "J",
                "check": "Observe whether the counterweight stacks are firmly secured",
                "status": "Yes",
                "remark": "It is firmly secured"
            },
            {
                "srNo": "K",
                "check": "Condition of rope fastening of suspension ropes",
                "status": "fastened properly",
                "remark": ""
            },
            {
                "srNo": "4. Inspection of Machine Room",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Locking arrangement of the machine room",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Cross Ventilation",
                "status": "Not working",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Cleanliness in the machine room",
                "status": "Not cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Provision of separate main switches for power and light",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Provision of brake releasing device",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Provision of delocking key for landing gates",
                "status": "Not available in machine room",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Provision of maintenance log book and entries therein",
                "status": "Not available",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Protection of lift equipment in case of phase failure or phase reversal.",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Whether MCB of adequate rating provided.",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Whether ELCB of adequate rating provided",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of various contacts at the panel",
                "status": "Not good",
                "remark": "Contacts get carbonized"
            },
            {
                "srNo": "L",
                "check": "Earthing arrangement of main switches, lift motor, control panel, overspeed governor switch,etc.",
                "status": "Yes, Bonded",
                "remark": "Earthing pit not identified."
            },
            {
                "srNo": "M",
                "check": "Operation of Motor",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Operation of gear box",
                "status": "Smooth operation",
                "remark": "Oil leakage from gear"
            },
            {
                "srNo": "O",
                "check": "Lubrication of gear box",
                "status": "Yes, Lubricated",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Condition of grooves of traction sheave",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Condition of main suspension ropes",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Condition of ropes of over speed governor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Condition of wiring at control panel",
                "status": "Grouped",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Operation of up final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Operation of down final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "5. Inspection of Floor Landings",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of delocking arrangement at every landing",
                "status": "Yes, Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Condition of landing doors at every floor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Condition of hall buttons at every floor",
                "status": "In good condition",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Operation of landing hall buttons",
                "status": "Working properly",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Operation of Fireman switch",
                "status": "Functional",
                "remark": ""
            }
        ],
        "photos": [
            {
                "id": "lift-1-p-1",
                "caption": "Lift Machine",
                "imageUrl": "/reference-assets/vt/slide_163_img_1.jpg"
            },
            {
                "id": "lift-1-p-2",
                "caption": "Main Electrical Panel without ELCB",
                "imageUrl": "/reference-assets/vt/slide_163_img_2.jpg"
            },
            {
                "id": "lift-1-p-3",
                "caption": "Waste Material stored in machine room",
                "imageUrl": "/reference-assets/vt/slide_163_img_3.jpg"
            },
            {
                "id": "lift-1-p-4",
                "caption": "Open Control Panel having dirt inside",
                "imageUrl": "/reference-assets/vt/slide_163_img_4.jpg"
            },
            {
                "id": "lift-1-p-5",
                "caption": "Leaking oil from the gear",
                "imageUrl": "/reference-assets/vt/slide_163_img_5.jpg"
            },
            {
                "id": "lift-1-p-6",
                "caption": "Contactors in control panel",
                "imageUrl": "/reference-assets/vt/slide_163_img_6.jpg"
            }
        ],
        "isBreakdown": false
    },
    {
        "id": "lift-2",
        "equipmentId": "Lift # 2",
        "capacity": "11 kW",
        "location": "West atrium (Rear Right Side)",
        "status": "Operational",
        "type": "Passenger",
        "installationYear": "2004-05",
        "level": "LG to 2nd Floor",
        "observations": [
            "No Smoke Detector in Lift Machine room",
            "Motor cooling fan is not working.",
            "Main MCB is designed for 40 deg C ambient temperature however during summer temperature exceed this limit so recommended to install AC or replace the MCB.",
            "No Earth Leakage Circuit breaker provided in main electrical panel for safety of leakage current.",
            "Machine room is dirty.",
            "Control panel of Lift is kept open due to heating issue which cause dirt accumulation on controlling PCB and electrical contacts.",
            "Service record logbook is not updated.",
            "Intercom is not functional in the machine room.",
            "No insulation mat provided in front of the electrical panel in machine room.",
            "No paint marking on the ropes for easy identification of floor level during manual rescue.",
            "ARD is not provisioned."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Inspection of Lift Pit",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Clean and dry",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Provision of ladder",
                "status": "Yes",
                "remark": "Ladder provided"
            },
            {
                "srNo": "C",
                "check": "Condition of buffer for car & Weight",
                "status": "Intact, Not bent",
                "remark": "Spring type Buffer"
            },
            {
                "srNo": "D",
                "check": "Vertical clearance between car and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "E",
                "check": "Vertical clearance between counterweight and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "F",
                "check": "Counterweight guard screen",
                "status": "Provided",
                "remark": "Upto a height of 2 mtrs"
            },
            {
                "srNo": "G",
                "check": "Provision of pit switch and arrangement for lighting",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of pit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Condition of tension pulley of governor rope.",
                "status": "Intact",
                "remark": "It has free movement."
            },
            {
                "srNo": "J",
                "check": "Condition of rollers of limit switches",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of trailing cable & its termination",
                "status": "Found intact",
                "remark": "Properly terminated"
            },
            {
                "srNo": "L",
                "check": "Condition of wiring inside the lift pit",
                "status": "Connected",
                "remark": "But lot of dirt over wiring"
            },
            {
                "srNo": "2. Inspection of Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Display of Car capacity & other safety instructions",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "B",
                "check": "Provision of fan/blower and its condition",
                "status": "Yes, Provided",
                "remark": "Fans are functional"
            },
            {
                "srNo": "C",
                "check": "Provision of emergency alarm bell and its condition",
                "status": "Yes, Provided",
                "remark": "Bell not functional"
            },
            {
                "srNo": "D",
                "check": "Provision for intercom and its working status",
                "status": "Calling button provided",
                "remark": "But it is not functional."
            },
            {
                "srNo": "E",
                "check": "Provision for Floor indication",
                "status": "Provided",
                "remark": "Functional"
            },
            {
                "srNo": "F",
                "check": "Condition of car lighting",
                "status": "Functional",
                "remark": "Adequate light in lift car"
            },
            {
                "srNo": "G",
                "check": "General condition of the lift car sides, top and flooring",
                "status": "Satisfactory",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Sill gap between car sill and landing sill at each landing",
                "status": "18mm",
                "remark": "Should not exceed 30mm"
            },
            {
                "srNo": "I",
                "check": "Landing level of car with respect to landing sill at all landing for up and down direction.",
                "status": "Same level",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Experience of Jerk in the car at the time of starting or stopping.",
                "status": "Yes",
                "remark": "Minor jerk noticed."
            },
            {
                "srNo": "K",
                "check": "Operation of stop button (Push button type only)",
                "status": "Not functional",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Check for ARD",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "While lift is moving, is the floor position correctly displayed?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Inspection of Top of the Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of maintenance switch on car top",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "Earthing of metal parts of lift car",
                "status": "Yes, Earthing connected",
                "remark": "But Earthing pit is not located at site."
            },
            {
                "srNo": "C",
                "check": "Condition of Hoist way",
                "status": "Maintained & cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Observe whether the retiring cam comes in contact with the lever of landing gate locks",
                "status": "Yes",
                "remark": "Functioning properly"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "E",
                "check": "Condition of car guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Condition of counterweight guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Condition of trailing cable",
                "status": "Insulation frayed",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of safety switch on car top",
                "status": "Functional",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Lubrication of car and counterweight guides",
                "status": "No",
                "remark": "Not properly lubricated"
            },
            {
                "srNo": "J",
                "check": "Observe whether the counterweight stacks are firmly secured",
                "status": "Yes",
                "remark": "It is firmly secured"
            },
            {
                "srNo": "K",
                "check": "Condition of rope fastening of suspension ropes",
                "status": "fastened properly",
                "remark": ""
            },
            {
                "srNo": "4. Inspection of Machine Room",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Locking arrangement of the machine room",
                "status": "No",
                "remark": "Machine room found open"
            },
            {
                "srNo": "B",
                "check": "Cross Ventilation",
                "status": "Yes",
                "remark": "Exhaust fan functional"
            },
            {
                "srNo": "C",
                "check": "Cleanliness in the machine room",
                "status": "Not cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Provision of separate main switches for power and light",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Provision of brake releasing device",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Provision of delocking key for landing gates",
                "status": "Not available in machine room",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Provision of maintenance log book and entries therein",
                "status": "Available but not updated",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Protection of lift equipment in case of phase failure or phase reversal.",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Whether MCB of adequate rating provided.",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Whether ELCB of adequate rating provided",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of various contacts at the panel",
                "status": "Not good",
                "remark": "Contacts get carbonized"
            },
            {
                "srNo": "L",
                "check": "Earthing arrangement of main switches, lift motor, control panel, overspeed governor switch,etc.",
                "status": "Yes, Bonded",
                "remark": "Earthing pit not identified."
            },
            {
                "srNo": "M",
                "check": "Operation of Motor",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Operation of gear box",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Lubrication of gear box",
                "status": "Yes, Lubricated",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Condition of grooves of traction sheave",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Condition of main suspension ropes",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Condition of ropes of over speed governor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Condition of wiring at control panel",
                "status": "Grouped",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Operation of up final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Operation of down final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "5. Inspection of Floor Landings",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of delocking arrangement at every landing",
                "status": "Yes, Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Condition of landing doors at every floor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Condition of hall buttons at every floor",
                "status": "In good condition",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Operation of landing hall buttons",
                "status": "Working properly",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Operation of Fireman switch",
                "status": "Functional",
                "remark": ""
            }
        ],
        "photos": [
            {
                "id": "lift-2-p-1",
                "caption": "Lift Machine",
                "imageUrl": "/reference-assets/vt/slide_166_img_1.jpg"
            },
            {
                "id": "lift-2-p-2",
                "caption": "Main Electrical Panel without ELCB",
                "imageUrl": "/reference-assets/vt/slide_166_img_2.jpg"
            },
            {
                "id": "lift-2-p-3",
                "caption": "Service log not updated",
                "imageUrl": "/reference-assets/vt/slide_166_img_3.jpg"
            },
            {
                "id": "lift-2-p-4",
                "caption": "Open Control Panel having dirt inside",
                "imageUrl": "/reference-assets/vt/slide_166_img_4.jpg"
            },
            {
                "id": "lift-2-p-5",
                "caption": "Damaged intercom",
                "imageUrl": "/reference-assets/vt/slide_166_img_5.jpg"
            },
            {
                "id": "lift-2-p-6",
                "caption": "Ropes",
                "imageUrl": "/reference-assets/vt/slide_166_img_6.jpg"
            }
        ],
        "isBreakdown": false
    },
    {
        "id": "lift-3",
        "equipmentId": "Lift # 3",
        "capacity": "11 kW",
        "location": "East atrium",
        "status": "Operational",
        "type": "Passenger",
        "installationYear": "2004-05",
        "level": "LG to 2nd Floor",
        "observations": [
            "No Smoke Detector in Lift Machine room",
            "Motor cooling fan is not working.",
            "Main MCB is designed for 40 deg C ambient temperature however during summer temperature exceed this limit so recommended to install AC or replace the MCB.",
            "No Earth Leakage Circuit breaker provided in main electrical panel for safety of leakage current.",
            "Machine room is dirty.",
            "Control panel of Lift is kept open due to heating issue which cause dirt accumulation on controlling PCB and electrical contacts.",
            "Service record logbook is not updated.",
            "Intercom is not functional in the machine room.",
            "No insulation mat provided in front of the electrical panel in machine room.",
            "No paint marking on the ropes for easy identification of floor level during manual rescue.",
            "Filter of control panel fan is clogged.",
            "No Power supply in drive of Lift.",
            "ARD is not provisioned."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Inspection of Lift Pit",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Clean and dry",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Provision of ladder",
                "status": "Yes",
                "remark": "Ladder provided"
            },
            {
                "srNo": "C",
                "check": "Condition of buffer for car & Weight",
                "status": "Intact, Not bent",
                "remark": "Spring type Buffer"
            },
            {
                "srNo": "D",
                "check": "Vertical clearance between car and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "E",
                "check": "Vertical clearance between counterweight and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "F",
                "check": "Counterweight guard screen",
                "status": "Provided",
                "remark": "Upto a height of 2 mtrs"
            },
            {
                "srNo": "G",
                "check": "Provision of pit switch and arrangement for lighting",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of pit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Condition of tension pulley of governor rope.",
                "status": "Intact",
                "remark": "It has free movement."
            },
            {
                "srNo": "J",
                "check": "Condition of rollers of limit switches",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of trailing cable & its termination",
                "status": "Found intact",
                "remark": "Properly terminated"
            },
            {
                "srNo": "L",
                "check": "Condition of wiring inside the lift pit",
                "status": "Connected",
                "remark": ""
            },
            {
                "srNo": "2. Inspection of Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Display of Car capacity & other safety instructions",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "B",
                "check": "Provision of fan/blower and its condition",
                "status": "Yes, Provided",
                "remark": "Fans are functional"
            },
            {
                "srNo": "C",
                "check": "Provision of emergency alarm bell and its condition",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "D",
                "check": "Provision for intercom and its working status",
                "status": "Calling button provided",
                "remark": "Intercom is not functional."
            },
            {
                "srNo": "E",
                "check": "Provision for Floor indication",
                "status": "Provided",
                "remark": "Functional"
            },
            {
                "srNo": "F",
                "check": "Condition of car lighting",
                "status": "Functional",
                "remark": "Adequate light in lift car"
            },
            {
                "srNo": "G",
                "check": "General condition of the lift car sides, top and flooring",
                "status": "Satisfactory",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Sill gap between car sill and landing sill at each landing",
                "status": "22mm",
                "remark": "Should not exceed 30mm"
            },
            {
                "srNo": "I",
                "check": "Landing level of car with respect to landing sill at all landing for up and down direction.",
                "status": "Same level",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Experience of Jerk in the car at the time of starting or stopping.",
                "status": "No jerk",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Operation of stop button (Push button type only)",
                "status": "Not functional",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Check for ARD",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "While lift is moving, is the floor position correctly displayed?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Inspection of Top of the Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of maintenance switch on car top",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "Earthing of metal parts of lift car",
                "status": "Yes, Earthing connected",
                "remark": "But Earthing pit is not located at site."
            },
            {
                "srNo": "C",
                "check": "Condition of Hoist way",
                "status": "Maintained & cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Observe whether the retiring cam comes in contact with the lever of landing gate locks",
                "status": "Yes",
                "remark": "Functioning properly"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "E",
                "check": "Condition of car guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Condition of counterweight guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Condition of trailing cable",
                "status": "Insulation frayed",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of safety switch on car top",
                "status": "Functional",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Lubrication of car and counterweight guides",
                "status": "No",
                "remark": "Not properly lubricated"
            },
            {
                "srNo": "J",
                "check": "Observe whether the counterweight stacks are firmly secured",
                "status": "Yes",
                "remark": "It is firmly secured"
            },
            {
                "srNo": "K",
                "check": "Condition of rope fastening of suspension ropes",
                "status": "fastened properly",
                "remark": ""
            },
            {
                "srNo": "4. Inspection of Machine Room",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Locking arrangement of the machine room",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Cross Ventilation",
                "status": "No",
                "remark": "Exhaust fan not working"
            },
            {
                "srNo": "C",
                "check": "Cleanliness in the machine room",
                "status": "Not cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Provision of separate main switches for power and light",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Provision of brake releasing device",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Provision of delocking key for landing gates",
                "status": "Not available in machine room",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Provision of maintenance log book and entries therein",
                "status": "Available but not updated",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Protection of lift equipment in case of phase failure or phase reversal.",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Whether MCB of adequate rating provided.",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Whether ELCB of adequate rating provided",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of various contacts at the panel",
                "status": "Not good",
                "remark": "Contacts get carbonized"
            },
            {
                "srNo": "L",
                "check": "Earthing arrangement of main switches, lift motor, control panel, overspeed governor switch,etc.",
                "status": "Yes, Bonded",
                "remark": "Earthing pit not identified."
            },
            {
                "srNo": "M",
                "check": "Operation of Motor",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Operation of gear box",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Lubrication of gear box",
                "status": "Yes, Lubricated",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Condition of grooves of traction sheave",
                "status": "Worn out",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Condition of main suspension ropes",
                "status": "Worn out",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Condition of ropes of over speed governor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Condition of wiring at control panel",
                "status": "Grouped",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Operation of up final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Operation of down final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "5. Inspection of Floor Landings",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of delocking arrangement at every landing",
                "status": "Yes, Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Condition of landing doors at every floor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Condition of hall buttons at every floor",
                "status": "In good condition",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Operation of landing hall buttons",
                "status": "Working properly",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Operation of Fireman switch",
                "status": "Functional",
                "remark": ""
            }
        ],
        "photos": [
            {
                "id": "lift-3-p-1",
                "caption": "Lift Machine",
                "imageUrl": "/reference-assets/vt/slide_169_img_1.jpg"
            },
            {
                "id": "lift-3-p-2",
                "caption": "Motor cooling fan not working",
                "imageUrl": "/reference-assets/vt/slide_169_img_2.jpg"
            },
            {
                "id": "lift-3-p-3",
                "caption": "Minor leakage of gear oil",
                "imageUrl": "/reference-assets/vt/slide_169_img_3.jpg"
            },
            {
                "id": "lift-3-p-4",
                "caption": "Open Control Panel having dirt inside",
                "imageUrl": "/reference-assets/vt/slide_169_img_4.jpg"
            },
            {
                "id": "lift-3-p-5",
                "caption": "Filter of control panel fan clogged",
                "imageUrl": "/reference-assets/vt/slide_169_img_5.jpg"
            },
            {
                "id": "lift-3-p-6",
                "caption": "No power supply in drive",
                "imageUrl": "/reference-assets/vt/slide_169_img_6.jpg"
            }
        ],
        "isBreakdown": false
    },
    {
        "id": "lift-4",
        "equipmentId": "Lift # 4",
        "capacity": "5.5 kW",
        "location": "West atrium, Left side of entrance",
        "status": "Operational",
        "type": "Service",
        "installationYear": "2004-05",
        "level": "LG to 2nd Floor",
        "observations": [
            "No Smoke Detector in Lift Machine room",
            "Main MCB is designed for 40 deg C ambient temperature however during summer temperature exceed this limit so recommended to install AC or replace the MCB.",
            "No Earth Leakage Circuit breaker provided in main electrical panel for safety of leakage current.",
            "Machine room is dirty.",
            "Control panel of Lift is kept open due to heating issue which cause dirt accumulation on controlling PCB and electrical contacts.",
            "Service record logbook is not updated.",
            "Intercom is not functional in the machine room.",
            "No insulation mat provided in front of the electrical panel in machine room.",
            "No paint marking on the ropes for easy identification of floor level during manual rescue.",
            "ARD is not provisioned."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Inspection of Lift Pit",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Clean and dry",
                "status": "Not cleaned",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Provision of ladder",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Condition of buffer for car & Weight",
                "status": "Intact, Not bent",
                "remark": "Spring type Buffer"
            },
            {
                "srNo": "D",
                "check": "Vertical clearance between car and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "E",
                "check": "Vertical clearance between counterweight and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "F",
                "check": "Counterweight guard screen",
                "status": "Provided",
                "remark": "Upto a height of 2 mtrs"
            },
            {
                "srNo": "G",
                "check": "Provision of pit switch and arrangement for lighting",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of pit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Condition of tension pulley of governor rope.",
                "status": "Intact",
                "remark": "It has free movement."
            },
            {
                "srNo": "J",
                "check": "Condition of rollers of limit switches",
                "status": "Worn out",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of trailing cable & its termination",
                "status": "Found intact",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Condition of wiring inside the lift pit",
                "status": "Connected",
                "remark": ""
            },
            {
                "srNo": "2. Inspection of Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Display of Car capacity & other safety instructions",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "B",
                "check": "Provision of fan/blower and its condition",
                "status": "Yes, Provided",
                "remark": "Fans is functional"
            },
            {
                "srNo": "C",
                "check": "Provision of emergency alarm bell and its condition",
                "status": "Yes,",
                "remark": "Not Functional"
            },
            {
                "srNo": "D",
                "check": "Provision for intercom and its working status",
                "status": "Calling button provided",
                "remark": "Intercom is not functional."
            },
            {
                "srNo": "E",
                "check": "Provision for Floor indication",
                "status": "Provided",
                "remark": "Functional"
            },
            {
                "srNo": "F",
                "check": "Condition of car lighting",
                "status": "Functional",
                "remark": "Adequate light in lift car"
            },
            {
                "srNo": "G",
                "check": "General condition of the lift car sides, top and flooring",
                "status": "Not maintained",
                "remark": "Lot of scratches"
            },
            {
                "srNo": "H",
                "check": "Sill gap between car sill and landing sill at each landing",
                "status": "15mm",
                "remark": "Should not exceed 30mm"
            },
            {
                "srNo": "I",
                "check": "Landing level of car with respect to landing sill at all landing for up and down direction.",
                "status": "Same level",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Experience of Jerk in the car at the time of starting or stopping.",
                "status": "Ride quality is not smooth",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Operation of stop button (Push button type only)",
                "status": "Not functional",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Check for ARD",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "While lift is moving, is the floor position correctly displayed?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Inspection of Top of the Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of maintenance switch on car top",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "Earthing of metal parts of lift car",
                "status": "Yes, Earthing connected",
                "remark": "But Earthing pit is not located at site."
            },
            {
                "srNo": "C",
                "check": "Condition of Hoist way",
                "status": "Not maintained",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Observe whether the retiring cam comes in contact with the lever of landing gate locks",
                "status": "Yes",
                "remark": "Functioning properly"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "E",
                "check": "Condition of car guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Condition of counterweight guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Condition of trailing cable",
                "status": "Insulation frayed",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of safety switch on car top",
                "status": "Functional",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Lubrication of car and counterweight guides",
                "status": "Lubricated",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Observe whether the counterweight stacks are firmly secured",
                "status": "Yes",
                "remark": "It is firmly secured"
            },
            {
                "srNo": "K",
                "check": "Condition of rope fastening of suspension ropes",
                "status": "fastened properly",
                "remark": ""
            },
            {
                "srNo": "4. Inspection of Machine Room",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Locking arrangement of the machine room",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Cross Ventilation",
                "status": "No",
                "remark": "Exhaust fan not working"
            },
            {
                "srNo": "C",
                "check": "Cleanliness in the machine room",
                "status": "Not cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Provision of separate main switches for power and light",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Provision of brake releasing device",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Provision of delocking key for landing gates",
                "status": "Not available in machine room",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Provision of maintenance log book and entries therein",
                "status": "Available but not updated",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Protection of lift equipment in case of phase failure or phase reversal.",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Whether MCB of adequate rating provided.",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Whether ELCB of adequate rating provided",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of various contacts at the panel",
                "status": "Not good",
                "remark": "Contacts get carbonized"
            },
            {
                "srNo": "L",
                "check": "Earthing arrangement of main switches, lift motor, control panel, overspeed governor switch,etc.",
                "status": "Yes, Bonded",
                "remark": "Earthing pit not identified."
            },
            {
                "srNo": "M",
                "check": "Operation of Motor",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Operation of gear box",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "O",
                "check": "Lubrication of gear box",
                "status": "Yes, Lubricated",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Condition of grooves of traction sheave",
                "status": "Good",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Condition of main suspension ropes",
                "status": "Good",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Condition of ropes of over speed governor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "S",
                "check": "Condition of wiring at control panel",
                "status": "Grouped",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Operation of up final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Operation of down final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "5. Inspection of Floor Landings",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of delocking arrangement at every landing",
                "status": "Yes, Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Condition of landing doors at every floor",
                "status": "Intact but making noise while opening closing",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Condition of hall buttons at every floor",
                "status": "In good condition",
                "remark": "Button light not working"
            },
            {
                "srNo": "D",
                "check": "Operation of landing hall buttons",
                "status": "Working properly",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Operation of Fireman switch",
                "status": "Functional",
                "remark": ""
            }
        ],
        "photos": [
            {
                "id": "lift-4-p-1",
                "caption": "Main Power Board",
                "imageUrl": "/reference-assets/vt/slide_172_img_1.jpg"
            },
            {
                "id": "lift-4-p-2",
                "caption": "Service Log not updated",
                "imageUrl": "/reference-assets/vt/slide_172_img_2.jpg"
            },
            {
                "id": "lift-4-p-3",
                "caption": "Damaged Intercom",
                "imageUrl": "/reference-assets/vt/slide_172_img_3.jpg"
            },
            {
                "id": "lift-4-p-4",
                "caption": "Open Control Panel having dirt inside",
                "imageUrl": "/reference-assets/vt/slide_172_img_4.jpg"
            },
            {
                "id": "lift-4-p-5",
                "caption": "Machine & OSG",
                "imageUrl": "/reference-assets/vt/slide_172_img_5.jpg"
            },
            {
                "id": "lift-4-p-6",
                "caption": "Non-operational Exhaust Fan",
                "imageUrl": "/reference-assets/vt/slide_172_img_6.jpg"
            }
        ],
        "isBreakdown": false
    },
    {
        "id": "lift-5",
        "equipmentId": "Lift # 5",
        "capacity": "3.6 kW",
        "location": "In Outside stair well",
        "status": "Operational",
        "type": "Service",
        "installationYear": "2004-05 (Confirmed by Site team)",
        "level": "LG to 2nd Floor",
        "observations": [
            "No Smoke Detector in Lift Machine room",
            "No Earth Leakage Circuit breaker provided in main electrical panel for safety of leakage current.",
            "Machine room is dirty and few unwanted material is stored in it.",
            "Exhaust fan of machine room is missing and the temperature of room is high.",
            "Control panel of Lift is kept open due to heating issue which cause dirt accumulation on controlling PCB and electrical contacts.",
            "No Service record logbook available in the machine room.",
            "Oil leakage from gear of machine.",
            "Intercom is not provisioned.",
            "No insulation mat provided in front of the electrical panel in machine room.",
            "Button lights of COP is not working.",
            "Lift car fan is making abnormal sound.",
            "There is huge vibration while running of the lift.",
            "ARD is not provisioned."
        ],
        "checklistPart1": [
            {
                "srNo": "1. Inspection of Lift Pit",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Clean and dry",
                "status": "No",
                "remark": "Not cleaned"
            },
            {
                "srNo": "B",
                "check": "Provision of ladder",
                "status": "Yes",
                "remark": "Ladder provided"
            },
            {
                "srNo": "C",
                "check": "Condition of buffer for car & Weight",
                "status": "Intact, Not bent",
                "remark": "Spring type Buffer"
            },
            {
                "srNo": "D",
                "check": "Vertical clearance between car and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "E",
                "check": "Vertical clearance between counterweight and buffer",
                "status": "~ 300mm",
                "remark": "Adequate"
            },
            {
                "srNo": "F",
                "check": "Counterweight guard screen",
                "status": "Provided",
                "remark": "Upto a height of 1.5 mtrs"
            },
            {
                "srNo": "G",
                "check": "Provision of pit switch and arrangement for lighting",
                "status": "Provided",
                "remark": "Some lights not working"
            },
            {
                "srNo": "H",
                "check": "Operation of pit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Condition of tension pulley of governor rope.",
                "status": "Intact",
                "remark": "It has free movement."
            },
            {
                "srNo": "J",
                "check": "Condition of rollers of limit switches",
                "status": "Worn out",
                "remark": "Recommend replacement"
            },
            {
                "srNo": "K",
                "check": "Condition of trailing cable & its termination",
                "status": "Found intact",
                "remark": "Properly terminated"
            },
            {
                "srNo": "L",
                "check": "Condition of wiring inside the lift pit",
                "status": "Connected",
                "remark": "But lot of dirt over wiring"
            },
            {
                "srNo": "2. Inspection of Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Display of Car capacity & other safety instructions",
                "status": "Yes",
                "remark": "Provided"
            },
            {
                "srNo": "B",
                "check": "Provision of fan/blower and its condition",
                "status": "Yes, Provided",
                "remark": "Fans are functional"
            },
            {
                "srNo": "C",
                "check": "Provision of emergency alarm bell and its condition",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "D",
                "check": "Provision for intercom and its working status",
                "status": "No",
                "remark": "But it is not functional."
            },
            {
                "srNo": "E",
                "check": "Provision for Floor indication",
                "status": "Provided",
                "remark": "Functional"
            },
            {
                "srNo": "F",
                "check": "Condition of car lighting",
                "status": "Functional",
                "remark": "Adequate light in lift car"
            },
            {
                "srNo": "G",
                "check": "General condition of the lift car sides, top and flooring",
                "status": "Not maintained",
                "remark": "Lot of scratches"
            },
            {
                "srNo": "H",
                "check": "Sill gap between car sill and landing sill at each landing",
                "status": "Ok",
                "remark": "18mm"
            },
            {
                "srNo": "I",
                "check": "Landing level of car with respect to landing sill at all landing for up and down direction.",
                "status": "Same level",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Experience of Jerk in the car at the time of starting or stopping.",
                "status": "Yes",
                "remark": "Huge Jerk"
            },
            {
                "srNo": "K",
                "check": "Operation of stop button (Push button type only)",
                "status": "Not functional",
                "remark": ""
            },
            {
                "srNo": "L",
                "check": "Check for ARD",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "M",
                "check": "While lift is moving, is the floor position correctly displayed?",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "3. Inspection of Top of the Lift Car",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of maintenance switch on car top",
                "status": "Yes, Provided",
                "remark": "Functional"
            },
            {
                "srNo": "B",
                "check": "Earthing of metal parts of lift car",
                "status": "Yes, Earthing connected",
                "remark": "But Earthing pit is not located at site."
            },
            {
                "srNo": "C",
                "check": "Condition of Hoist way",
                "status": "Maintained & cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Observe whether the retiring cam comes in contact with the lever of landing gate locks",
                "status": "Yes",
                "remark": "Functioning properly"
            }
        ],
        "checklistPart2": [
            {
                "srNo": "E",
                "check": "Condition of car guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": "But reasonable play is observed"
            },
            {
                "srNo": "F",
                "check": "Condition of counterweight guide shoe liners",
                "status": "Guide shoe liners are in good condition",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Condition of trailing cable",
                "status": "Insulation frayed",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Operation of safety switch on car top",
                "status": "Functional",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Lubrication of car and counterweight guides",
                "status": "No",
                "remark": "Not properly lubricated"
            },
            {
                "srNo": "J",
                "check": "Observe whether the counterweight stacks are firmly secured",
                "status": "Yes",
                "remark": "It is firmly secured"
            },
            {
                "srNo": "K",
                "check": "Condition of rope fastening of suspension ropes",
                "status": "fastened properly",
                "remark": ""
            },
            {
                "srNo": "4. Inspection of Machine Room",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Locking arrangement of the machine room",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Cross Ventilation",
                "status": "Not working",
                "remark": "Fan missing"
            },
            {
                "srNo": "C",
                "check": "Cleanliness in the machine room",
                "status": "Not cleaned",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Provision of separate main switches for power and light",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Provision of brake releasing device",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "F",
                "check": "Provision of delocking key for landing gates",
                "status": "Not available in machine room",
                "remark": ""
            },
            {
                "srNo": "G",
                "check": "Provision of maintenance log book and entries therein",
                "status": "Not available",
                "remark": ""
            },
            {
                "srNo": "H",
                "check": "Protection of lift equipment in case of phase failure or phase reversal.",
                "status": "Provided",
                "remark": ""
            },
            {
                "srNo": "I",
                "check": "Whether MCB of adequate rating provided.",
                "status": "Yes",
                "remark": ""
            },
            {
                "srNo": "J",
                "check": "Whether ELCB of adequate rating provided",
                "status": "Not provided",
                "remark": ""
            },
            {
                "srNo": "K",
                "check": "Condition of various contacts at the panel",
                "status": "Not good",
                "remark": "Contacts get carbonized"
            },
            {
                "srNo": "L",
                "check": "Earthing arrangement of main switches, lift motor, control panel, overspeed governor switch,etc.",
                "status": "Yes, Bonded",
                "remark": "Earthing pit not identified."
            },
            {
                "srNo": "M",
                "check": "Operation of Motor",
                "status": "Smooth operation",
                "remark": ""
            },
            {
                "srNo": "N",
                "check": "Operation of gear box",
                "status": "Smooth operation",
                "remark": "Oil leakage from gear"
            },
            {
                "srNo": "O",
                "check": "Lubrication of gear box",
                "status": "Yes, Lubricated",
                "remark": ""
            },
            {
                "srNo": "P",
                "check": "Condition of grooves of traction sheave",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "Q",
                "check": "Condition of main suspension ropes",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "R",
                "check": "Condition of ropes of over speed governor",
                "status": "Intact",
                "remark": "OSG not covered"
            },
            {
                "srNo": "S",
                "check": "Condition of wiring at control panel",
                "status": "Grouped",
                "remark": ""
            },
            {
                "srNo": "T",
                "check": "Operation of up final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "U",
                "check": "Operation of down final limit switch",
                "status": "Working",
                "remark": ""
            },
            {
                "srNo": "5. Inspection of Floor Landings",
                "check": "",
                "status": "",
                "remark": ""
            },
            {
                "srNo": "A",
                "check": "Provision of delocking arrangement at every landing",
                "status": "Yes, Provided",
                "remark": ""
            },
            {
                "srNo": "B",
                "check": "Condition of landing doors at every floor",
                "status": "Intact",
                "remark": ""
            },
            {
                "srNo": "C",
                "check": "Condition of hall buttons at every floor",
                "status": "In good condition",
                "remark": ""
            },
            {
                "srNo": "D",
                "check": "Operation of landing hall buttons",
                "status": "Working properly",
                "remark": ""
            },
            {
                "srNo": "E",
                "check": "Operation of Fireman switch",
                "status": "Not functional",
                "remark": ""
            }
        ],
        "photos": [
            {
                "id": "lift-5-p-1",
                "caption": "Lift Machine",
                "imageUrl": "/reference-assets/vt/slide_175_img_1.jpg"
            },
            {
                "id": "lift-5-p-2",
                "caption": "OSG without safety cover",
                "imageUrl": "/reference-assets/vt/slide_175_img_2.jpg"
            },
            {
                "id": "lift-5-p-3",
                "caption": "Oil leakage from the gear",
                "imageUrl": "/reference-assets/vt/slide_175_img_3.jpg"
            },
            {
                "id": "lift-5-p-4",
                "caption": "Open Control Panel having dirt inside",
                "imageUrl": "/reference-assets/vt/slide_175_img_4.jpg"
            },
            {
                "id": "lift-5-p-5",
                "caption": "CVT",
                "imageUrl": "/reference-assets/vt/slide_175_img_5.jpg"
            },
            {
                "id": "lift-5-p-6",
                "caption": "Manual doors",
                "imageUrl": "/reference-assets/vt/slide_175_img_6.jpg"
            }
        ],
        "isBreakdown": false
    },
    {
        "id": "lift-6",
        "equipmentId": "Lift # 6",
        "capacity": "Not mentioned",
        "motorCapacity": "3.6 kW",
        "location": "Food Court back side",
        "status": "Non-Operational",
        "type": "Service",
        "installationYear": "2004-05 (Confirmed by Site team)",
        "observations": [
            "Lift#06 which is located at back side of food court is not operational since long due to door and controlling issue.",
            "Major refurbishment of control panel, door drive mechanism, and safety gear required before bringing back into service."
        ],
        "checklistPart1": [],
        "checklistPart2": [],
        "photos": [],
        "isBreakdown": true
    }
],
  liftInspectorNote: "Note: All Lifts and Escalators are inspected by Ex. Chief Electrical Inspector & Inspector of Lifts - Delhi Mr. Krishan Lal Grover along with MEP Consultant Deekshit Kumar.",
};
