import { MepLVPanelsData } from './types';

export const emptyMepLVPanelsData: MepLVPanelsData = {
  introText: '',
  sldImageUrl: '',
  sldTitle: '',
};

export const defaultMepLVPanelsData: MepLVPanelsData = {
  ...emptyMepLVPanelsData,
};

export const referenceShipraMallLVPanelsData: MepLVPanelsData = {
  introText: 'LT Panel Room comprises a Main LT panel & DG synchronization panel with incoming supply from both EB & DG feeders and required no. of outgoings. Panel room also accommodates Automatic Power Factor Control (APFC) Panels, Utility panel, emergency lighting UPS, related panel & Batteries. Busbar Material: Aluminum. Feeders below 800A: Fixed type MCCB with rotary type operating mechanism. Feeders 800A and above: Draw-out type Air Circuit Breakers (ACBs).',
  mainLT: {
    "panelName": "Main LT Panel",
    "generalSpecs": [
        {
            "slNo": "1",
            "description": "Location",
            "particulars": "Main LT Room - Energy Centre"
        },
        {
            "slNo": "2",
            "description": "Make",
            "particulars": "Adlec"
        },
        {
            "slNo": "3",
            "description": "Cable Entry",
            "particulars": "Top"
        },
        {
            "slNo": "4",
            "description": "Busbar Material",
            "particulars": "Aluminum"
        },
        {
            "slNo": "5",
            "description": "IP rating (Visual)",
            "particulars": "Not mentioned over the Panel"
        },
        {
            "slNo": "6",
            "description": "Paintwork condition",
            "particulars": "Panel is intact and its paint is not worn out."
        },
        {
            "slNo": "7",
            "description": "Nuts, Bolts, Screws tightness",
            "particulars": "Tightening required."
        },
        {
            "slNo": "8",
            "description": "Megger Test of Busbar",
            "particulars": "The panel is live, hence meggering not required."
        },
        {
            "slNo": "9",
            "description": "Continuity Test",
            "particulars": "Ok"
        },
        {
            "slNo": "10",
            "description": "Remarks/ Suggestion",
            "particulars": "The ACBs are serviced along with Secondary Injection testing of the releases. However some Low voltage relays are showing fault which need to be addressed. All switchgears (ACB) are under AMC. Tightening of bus bar and annual cleaning of entire panel is due."
        },
        {
            "slNo": "11",
            "description": "Conclusion",
            "particulars": "Main LT panel is in good condition but required bus bar tightening."
        }
    ],
    "feeders": [
        {
            "slNo": "1",
            "description": "O/G",
            "feederName": "Capacitor Panel 1",
            "currentRating": "1000A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": "400 kVAR PF 0.99"
        },
        {
            "slNo": "2",
            "description": "O/G",
            "feederName": "Mall Panel 1",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "3",
            "description": "O/G",
            "feederName": "Mall Panel 2",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "4",
            "description": "I/C",
            "feederName": "Incomer DG 1",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "5",
            "description": "I/C",
            "feederName": "Incomer Trf 3",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": "Fault in UV Relay"
        },
        {
            "slNo": "6",
            "description": "Coupler",
            "feederName": "Bus Coupler 1",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "7",
            "description": "O/G",
            "feederName": "Mall Panel 3",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "8",
            "description": "O/G",
            "feederName": "Mall Panel 4",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "9",
            "description": "I/C",
            "feederName": "Incomer DG 2",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "10",
            "description": "I/C",
            "feederName": "Incomer Trf 2",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": "Fault in UV Relay"
        },
        {
            "slNo": "11",
            "description": "O/G",
            "feederName": "Capacitor Panel 2",
            "currentRating": "1000A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": "400 kVAR PF 1  Cap Bank 1 faulty"
        },
        {
            "slNo": "12",
            "description": "Coupler",
            "feederName": "Bus Coupler 2",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "13",
            "description": "O/G",
            "feederName": "Hotel",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "14",
            "description": "Coupler",
            "feederName": "Bus Coupler 3",
            "currentRating": "1000A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "15",
            "description": "I/C",
            "feederName": "Incomer DG 3",
            "currentRating": "2500A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "16",
            "description": "O/G",
            "feederName": "Fire Fighting Panel",
            "currentRating": "1600A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        }
    ],
    "equipmentDescription": [
        "Bus bar Material: Aluminum",
        "Feeder below 800A: Fixed type MCCB with rotary type operating handle",
        "All the incoming and outgoing feeder breakers (ACB’s only) in the MLTP are of EDO & MDO type.",
        "All ACB’s and MCCB’s in the Main LT panels are with Microprocessor based releases."
    ],
    "photos": [
        {
            "caption": "Main LT Panel",
            "imageUrl": "/reference-assets/mep/slide_99_img_1.jpg",
            "id": "mlt-photo-1"
        },
        {
            "caption": "Capacitor Banks",
            "imageUrl": "/reference-assets/mep/slide_99_img_2.jpg",
            "id": "mlt-photo-2"
        },
        {
            "caption": "Power Factor Controller",
            "imageUrl": "/reference-assets/mep/slide_99_img_3.jpg",
            "id": "mlt-photo-3"
        }
    ]
},
  dgSync: {
    "panelName": "DG Synchronization Panel",
    "generalSpecs": [
        {
            "slNo": "1",
            "description": "Location",
            "particulars": "Main LT Room - Energy Centre"
        },
        {
            "slNo": "2",
            "description": "Make",
            "particulars": "Adlec"
        },
        {
            "slNo": "3",
            "description": "Cable Entry",
            "particulars": "Top"
        },
        {
            "slNo": "4",
            "description": "Busbar Material",
            "particulars": "Aluminum"
        },
        {
            "slNo": "5",
            "description": "IP rating (Visual)",
            "particulars": "Not mentioned over the Panel"
        },
        {
            "slNo": "6",
            "description": "Paintwork condition",
            "particulars": "Panel is intact and its paint is not worn out."
        },
        {
            "slNo": "7",
            "description": "Nuts, Bolts, Screws tightness",
            "particulars": "Tightening required."
        },
        {
            "slNo": "8",
            "description": "Megger Test of Busbar",
            "particulars": "The panel is live, hence meggering not required."
        },
        {
            "slNo": "9",
            "description": "Continuity Test",
            "particulars": "Ok"
        },
        {
            "slNo": "10",
            "description": "Remarks/ Suggestion",
            "particulars": "Few overheating observed in the DG Synchronization panel so bus bar tightening is required ."
        },
        {
            "slNo": "11",
            "description": "Conclusion",
            "particulars": "DG Synchronization panel is in good condition but need bus bar tightening."
        }
    ],
    "feeders": [
        {
            "slNo": "1",
            "description": "Coupler",
            "feederName": "Bus Coupler 1",
            "currentRating": "2500A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": "Spare"
        },
        {
            "slNo": "2",
            "description": "O/G",
            "feederName": "DG O/G3",
            "currentRating": "2500A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "3",
            "description": "I/C",
            "feederName": "Incomer DG 750 kVA",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "4",
            "description": "Coupler",
            "feederName": "Bus Coupler 2",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "5",
            "description": "O/G",
            "feederName": "DG O/G1",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "6",
            "description": "I/C",
            "feederName": "Incomer DG 1500 kVA",
            "currentRating": "2500A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "7",
            "description": "I/C",
            "feederName": "Incomer DG 1010 kVA",
            "currentRating": "1600A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "8",
            "description": "Coupler",
            "feederName": "Bus Coupler 3",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "9",
            "description": "I/C",
            "feederName": "Incomer DG 1250 kVA",
            "currentRating": "2000A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "10",
            "description": "I/C",
            "feederName": "Incomer DG 1500 kVA",
            "currentRating": "2500A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "11",
            "description": "O/G",
            "feederName": "DG O/G2",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "12",
            "description": "O/G",
            "feederName": "DG O/G4",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        }
    ],
    "photos": [
        {
            "caption": "DG Synchronization Panel",
            "imageUrl": "/reference-assets/mep/slide_100_img_1.jpg",
            "id": "dgsync-photo-1"
        }
    ]
},
  hvac: {
    "panelName": "HVAC Panel",
    "generalSpecs": [
        {
            "slNo": "1",
            "description": "Location",
            "particulars": "Main LT Room - Energy Centre"
        },
        {
            "slNo": "2",
            "description": "Make",
            "particulars": "Adlec"
        },
        {
            "slNo": "3",
            "description": "Cable Entry",
            "particulars": "Top"
        },
        {
            "slNo": "4",
            "description": "Busbar Material",
            "particulars": "Aluminum"
        },
        {
            "slNo": "5",
            "description": "IP rating (Visual)",
            "particulars": "Not mentioned over the Panel"
        },
        {
            "slNo": "6",
            "description": "Paintwork condition",
            "particulars": "Panel is intact and its paint is not worn out."
        },
        {
            "slNo": "7",
            "description": "Nuts, Bolts, Screws tightness",
            "particulars": "Tightening required."
        },
        {
            "slNo": "8",
            "description": "Megger Test of Busbar",
            "particulars": "The panel is live, hence meggering not required."
        },
        {
            "slNo": "9",
            "description": "Continuity Test",
            "particulars": "Ok"
        },
        {
            "slNo": "10",
            "description": "Remarks/ Suggestion",
            "particulars": "The ACBs are serviced along with Secondary Injection testing of the releases. All switchgears (ACB) are under AMC. Tightening of bus bar and annual cleaning of entire panel is due. Volt, Amp & Energy meters are out of order so need to replace all the non-working measuring instruments. Control wiring of starter panels is not dressed properly. Lot of dirt is accumulated on the contacts, bus bars and switchgears."
        },
        {
            "slNo": "11",
            "description": "Conclusion",
            "particulars": "HVAC Panel is in good condition and require repairing of some starter panels"
        }
    ],
    "feeders": [
        {
            "slNo": "1",
            "description": "O/G",
            "feederName": "Capacitor Panel",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "2",
            "description": "I/C",
            "feederName": "Incomer DG 4",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": "Meters Faulty"
        },
        {
            "slNo": "3",
            "description": "I/C",
            "feederName": "Incomer Trf 1",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": "Meters Faulty"
        },
        {
            "slNo": "4",
            "description": "O/G",
            "feederName": "Chiller 2",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": "Meters Faulty"
        },
        {
            "slNo": "5",
            "description": "O/G",
            "feederName": "Chiller 1",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not Working",
            "operatingHandle": "Working",
            "specialComments": "Meters Faulty"
        },
        {
            "slNo": "6",
            "description": "Coupler",
            "feederName": "Bus Coupler",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "7",
            "description": "I/C",
            "feederName": "Incomer DG 5",
            "currentRating": "2500A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not in use",
            "operatingHandle": "Not in use",
            "specialComments": "Spare"
        },
        {
            "slNo": "8",
            "description": "I/C",
            "feederName": "Incomer Trf 4",
            "currentRating": "3200A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not in use",
            "operatingHandle": "Not in use",
            "specialComments": "Spare"
        },
        {
            "slNo": "9",
            "description": "O/G",
            "feederName": "Chiller 3",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Working",
            "operatingHandle": "Working",
            "specialComments": ""
        },
        {
            "slNo": "10",
            "description": "O/G",
            "feederName": "Chiller 4",
            "currentRating": "1250A",
            "breakerType": "ACB",
            "faultRating": "50kA",
            "makeModel": "L&T",
            "condition": "Good",
            "indicatingLamps": "Not in use",
            "operatingHandle": "Not in use",
            "specialComments": "Spare"
        }
    ],
    "photos": [
        {
            "caption": "HVAC Panel - View 1",
            "imageUrl": "/reference-assets/mep/slide_101_img_1.jpg",
            "id": "hvac-photo-1"
        },
        {
            "caption": "HVAC Panel - View 2",
            "imageUrl": "/reference-assets/mep/slide_101_img_2.jpg",
            "id": "hvac-photo-2"
        },
        {
            "caption": "HVAC Panel - View 3",
            "imageUrl": "/reference-assets/mep/slide_101_img_3.jpg",
            "id": "hvac-photo-3"
        }
    ]
},
  mall: {
    panelName: "Mall Panel",
    generalSpecs: [
    {
        "slNo": "1",
        "description": "Location",
        "particulars": "LT Room - Terrace"
    },
    {
        "slNo": "2",
        "description": "Make",
        "particulars": "Adlec"
    },
    {
        "slNo": "3",
        "description": "Cable Entry",
        "particulars": "Top"
    },
    {
        "slNo": "4",
        "description": "Busbar Material",
        "particulars": "Aluminum"
    },
    {
        "slNo": "5",
        "description": "IP rating (Visual)",
        "particulars": "Not mentioned over the Panel"
    },
    {
        "slNo": "6",
        "description": "Paintwork condition",
        "particulars": "Paint is fade off."
    },
    {
        "slNo": "7",
        "description": "Nuts, Bolts, Screws tightness",
        "particulars": "Tightening required. Few Backside doors are opened."
    },
    {
        "slNo": "8",
        "description": "Megger Test of Busbar",
        "particulars": "The panel is live, hence meggering not required."
    },
    {
        "slNo": "9",
        "description": "Continuity Test",
        "particulars": "Ok"
    },
    {
        "slNo": "10",
        "description": "Remarks/ Suggestion",
        "particulars": "The ACBs are serviced along with Secondary Injection testing of the releases. All switchgears (ACB) are under AMC. Tightening of bus bar and annual cleaning of entire panel is due. Volt meters, Ampere meters and energy meters are out of order. Labelling of feeders is not clear."
    },
    {
        "slNo": "11",
        "description": "Conclusion",
        "particulars": "Mall panel is in good condition but required bus bar tightening."
    }
],
    feeders: [
    {
        "slNo": "1",
        "description": "O/G",
        "feederName": "Bite Inn",
        "currentRating": "250A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": ""
    },
    {
        "slNo": "2",
        "description": "I/C",
        "feederName": "Mall Feeder 1",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "3",
        "description": "Coupler",
        "feederName": "Bus Coupler 1",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "4",
        "description": "I/C",
        "feederName": "Mall Feeder 2",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "5",
        "description": "Coupler",
        "feederName": "Bus Coupler 2",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "6",
        "description": "I/C",
        "feederName": "Mall Feeder 3",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "7",
        "description": "Coupler",
        "feederName": "Bus Coupler 3",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "8",
        "description": "I/C",
        "feederName": "Mall Feeder 4",
        "currentRating": "1250A",
        "breakerType": "ACB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Working",
        "operatingHandle": "Working",
        "specialComments": "MDO"
    },
    {
        "slNo": "9",
        "description": "O/G",
        "feederName": "EVOK",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Working",
        "operatingHandle": "Working",
        "specialComments": "17B"
    },
    {
        "slNo": "10",
        "description": "O/G",
        "feederName": "SWBD - E101",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "1B"
    },
    {
        "slNo": "11",
        "description": "O/G",
        "feederName": "SWBD - E301",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "2A"
    },
    {
        "slNo": "12",
        "description": "O/G",
        "feederName": "SWBD - E401",
        "currentRating": "630A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "2B"
    },
    {
        "slNo": "13",
        "description": "O/G",
        "feederName": "Lighting DB Terrace 1",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "2C"
    },
    {
        "slNo": "14",
        "description": "O/G",
        "feederName": "Lighting DB Terrace 2",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "2D"
    },
    {
        "slNo": "15",
        "description": "O/G",
        "feederName": "SWBD - E303",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "4C"
    },
    {
        "slNo": "16",
        "description": "O/G",
        "feederName": "Spare",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "Space / 6A"
    },
    {
        "slNo": "17",
        "description": "O/G",
        "feederName": "SWBD - E102",
        "currentRating": "630A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "6B"
    },
    {
        "slNo": "18",
        "description": "O/G",
        "feederName": "Scrubber",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "6C"
    },
    {
        "slNo": "19",
        "description": "O/G",
        "feederName": "Haldiram",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "7A"
    },
    {
        "slNo": "20",
        "description": "O/G",
        "feederName": "SWBD - E202",
        "currentRating": "630A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "7B"
    },
    {
        "slNo": "21",
        "description": "O/G",
        "feederName": "Spare",
        "currentRating": "250A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "Spare / 7C"
    },
    {
        "slNo": "22",
        "description": "O/G",
        "feederName": "SWBD - E201",
        "currentRating": "630A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "8C"
    },
    {
        "slNo": "23",
        "description": "O/G",
        "feederName": "Corporate Office",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "9B"
    },
    {
        "slNo": "24",
        "description": "O/G",
        "feederName": "Lift 1",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Working",
        "operatingHandle": "Working",
        "specialComments": "9C"
    },
    {
        "slNo": "25",
        "description": "O/G",
        "feederName": "Lift 2",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "9D"
    },
    {
        "slNo": "26",
        "description": "O/G",
        "feederName": "Reliance",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "9E"
    },
    {
        "slNo": "27",
        "description": "O/G",
        "feederName": "GM Office & RO Plant",
        "currentRating": "250A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "10A"
    },
    {
        "slNo": "28",
        "description": "O/G",
        "feederName": "SWBD - E104",
        "currentRating": "800A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "10B"
    },
    {
        "slNo": "29",
        "description": "O/G",
        "feederName": "Food Court Exhaust",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "10C"
    },
    {
        "slNo": "30",
        "description": "O/G",
        "feederName": "Office",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "10D"
    },
    {
        "slNo": "31",
        "description": "O/G",
        "feederName": "SWBD - E302",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "11A"
    },
    {
        "slNo": "32",
        "description": "O/G",
        "feederName": "INOX Audi",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "11B"
    },
    {
        "slNo": "33",
        "description": "O/G",
        "feederName": "Office",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "11C"
    },
    {
        "slNo": "34",
        "description": "O/G",
        "feederName": "GM Office AC",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "11D"
    },
    {
        "slNo": "35",
        "description": "O/G",
        "feederName": "GM Office hording",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "11E"
    },
    {
        "slNo": "36",
        "description": "O/G",
        "feederName": "Spare",
        "currentRating": "200A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "15A"
    },
    {
        "slNo": "37",
        "description": "O/G",
        "feederName": "SWBD - E204",
        "currentRating": "800A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "15B"
    },
    {
        "slNo": "38",
        "description": "O/G",
        "feederName": "Lift 3",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "15C"
    },
    {
        "slNo": "39",
        "description": "O/G",
        "feederName": "Lift 4",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "15D"
    },
    {
        "slNo": "40",
        "description": "O/G",
        "feederName": "SWBD - E402",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "16A"
    },
    {
        "slNo": "41",
        "description": "O/G",
        "feederName": "Spare",
        "currentRating": "630A",
        "breakerType": "MCCB",
        "faultRating": "50kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "16B"
    },
    {
        "slNo": "42",
        "description": "O/G",
        "feederName": "AHU 39",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "16C"
    },
    {
        "slNo": "43",
        "description": "O/G",
        "feederName": "AHU 52",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "16D"
    },
    {
        "slNo": "44",
        "description": "O/G",
        "feederName": "SWBD - E304",
        "currentRating": "400A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "17A"
    },
    {
        "slNo": "45",
        "description": "O/G",
        "feederName": "Spare",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "17C"
    },
    {
        "slNo": "46",
        "description": "O/G",
        "feederName": "Mall Lighting DB",
        "currentRating": "100A",
        "breakerType": "MCCB",
        "faultRating": "36kA",
        "makeModel": "L&T",
        "condition": "Good",
        "indicatingLamps": "Not Working",
        "operatingHandle": "Working",
        "specialComments": "17D"
    }
],
    photos: [
    {
        "caption": "Mall Panel",
        "imageUrl": "/reference-assets/mep/slide_104_img_1.jpg",
        "id": "mall-photo-1"
    },
    {
        "caption": "Incoming feeder ACB",
        "imageUrl": "/reference-assets/mep/slide_104_img_2.jpg",
        "id": "mall-photo-2"
    },
    {
        "caption": "Back side of Panel",
        "imageUrl": "/reference-assets/mep/slide_104_img_3.jpg",
        "id": "mall-photo-3"
    },
    {
        "caption": "Inside cabling of Panel",
        "imageUrl": "/reference-assets/mep/slide_104_img_4.jpg",
        "id": "mall-photo-4"
    }
]
  },
  sldTitle: 'Single Line Diagram of Electrical Distribution System:',
  sldImageUrl: '/reference-assets/mep/slide_105_img_1.jpg',
  sldNotes: [
    'Single Line Diagram (SLD) illustrates dual 33kV incoming feeders, step-down to 11kV via 10 MVA oil transformer, distribution to 3 x 2000 kVA dry transformers, and 5 x DG synchronization bus.',
    'Bus coupler interlocks prevent parallel operation of grid supply and emergency backup generators.',
    'Essential and critical loads are configured on automatic transfer bus for continuous operation during grid interruption.'
  ]
};
