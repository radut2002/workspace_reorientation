// This script will create basic establishments and clinics.

// Document definitions
// CIUSSS
var ciusss = [
    // 12, CIUSSS du Nord-de-l'Île-de-Montréal
    {
        "name": "CIUSSS Nord-de-l'Île-de-Montréal",
        "description": "CIUSSS du Nord-de-l'Île-de-Montréal",
        "placeType": "ciusss",
        "placeId": "12",
        "hours": {},
        "holidays": [],
        "punctualClosures": [],
        "__v": 0,
        "childPlaces": ["01", "05", "09"],
        "parentPlaces": [],
        "registrable": false,
        "active": true,
        "logoImage": "logo_CiusssNordDeIle.png",
        "sendEmail": false,
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 20, Centre hospitalier de l'université de Montréal
    {
        "name": "CHUM",
        "description": "Centre hospitalier de l'université de Montréal",
        "placeType": "ciusss",
        "placeId": "20",
        "hours": {},
        "blockedHours": {},
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": false,
        "active": true,
        "logoImage": "logo_CHUM.png",
        "address": "1000, rue St-Denis, Montréal, Québec, H2X 0C1",
        "phone": "514-890-8000",
        "sendEmail": true,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": ["21", "31", "32"],
        "parentPlaces": [],
        "sisterClinics": []
    },
];

// Hospitals
var hospitals = [
    // 01, Hôpital Sacré-Coeur de Montréal
    {
        "name": "HSCM",
        "description": "Hôpital Sacré-Coeur de Montréal",
        "placeType": "hospital",
        "placeId": "01",
        "hours": {},
        "blockedHours": {},
        "__v": 0,
        "holidays": [],
        "punctualClosures": [],
        "childPlaces": ["02", "03", "04"],
        "parentPlaces": ["12"],
        "registrable": true,
        "active": true,
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 05, Hôpital Jean-Talon
    {
        "name": "CH Jean-Talon",
        "description": "Hôpital Jean-Talon",
        "placeType": "hospital",
        "placeId": "05",
        "punctualClosures": [],
        "holidays": [],
        "hours": {},
        "blockedHours": {},
        "__v": 0,
        "childPlaces": ["06", "07", "08"],
        "parentPlaces": ["12"],
        "registrable": true,
        "active": true,
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 09, Hôpital Fleury
    {
        "name": "CH Fleury",
        "description": "Hôpital Fleury",
        "placeType": "hospital",
        "placeId": "09",
        "punctualClosures": [],
        "holidays": [],
        "hours": {},
        "blockedHours": {},
        "__v": 0,
        "childPlaces": ["10", "11", "13"],
        "parentPlaces": ["12"],
        "registrable": true,
        "active": true,
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 21, Urgence du centre hospitalier de l'université de Montréal
    {
        "name": "CHUM (urgence)",
        "description": "Urgence du centre hospitalier de l'université de Montréal",
        "placeType": "hospital",
        "placeId": "21",
        "hours": {},
        "blockedHours": {},
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": true,
        "active": true,
        "logoImage": "",
        "address": "1055 rue Sanguinet, Montréal, H2X 3E4",
        "phone": "514-890-8000",
        "sendEmail": true,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": ["22", "23"],
        "parentPlaces": ["20"],
        "sisterClinics": []
    },
    // 31, Nord de l'Ile - Secteur pour le CHUM
    {
        "name": "Nord de l'Ile",
        "description": "Nord de l'Ile - Secteur pour le CHUM",
        "placeType": "hospital",
        "placeId": "31",
        "hours": {},
        "blockedHours": {},
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": false,
        "active": true,
        "logoImage": "",
        "address": "1055 rue Sanguinet, Montréal, H2X 3E4",
        "phone": "514-890-8000",
        "sendEmail": false,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": ["06", "11"],
        "parentPlaces": ["20"],
        "sisterClinics": []
    },
    // 32, Ouest de l'Ile - Secteur pour le CHUM
    {
        "name": "Ouest de l'Ile",
        "description": "Ouest de l'Ile - Secteur pour le CHUM",
        "placeType": "hospital",
        "placeId": "32",
        "hours": {},
        "blockedHours": {},
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": false,
        "active": true,
        "logoImage": "",
        "address": "1055 rue Sanguinet, Montréal, H2X 3E4",
        "phone": "514-890-8000",
        "sendEmail": false,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": ["24", "25"],
        "parentPlaces": ["20"],
        "sisterClinics": []
    }
];

//Clinics
var clinics = [
    // 02, Clinique d'urgence Salaberry
    {
        "name": "Clinique Salaberry",
        "description": "Clinique d'urgence Salaberry",
        "placeType": "clinic",
        "placeId": "02",
        "blockedHours": {
            "sun": [360],
            "sat": [360],
            "fri": [510, 930, 990],
            "thu": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230],
            "wed": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230],
            "tue": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230],
            "mon": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230]
        },
        "hours": {
            "sun": {
                "open": 480,
                "close": 960
            },
            "sat": {
                "open": 480,
                "close": 960
            },
            "fri": {
                "open": 540,
                "close": 1080
            },
            "thu": {
                "open": 540,
                "close": 1320
            },
            "wed": {
                "open": 540,
                "close": 1320
            },
            "tue": {
                "open": 540,
                "close": 1320
            },
            "mon": {
                "open": 540,
                "close": 1320
            }
        },
        "holidays": [],
        "__v": 0,
        "punctualClosures": [],
        "childPlaces": [],
        "parentPlaces": ["01"],
        "registrable": false,
        "active": false,
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 03, Clinique d'urgence Saint-Laurent
    {
        "name": "Clinique Saint-Laurent",
        "description": "Clinique d'urgence Saint-Laurent",
        "placeType": "clinic",
        "placeId": "03",
        "blockedHours": {
            "sun": [360],
            "sat": [360],
            "fri": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
            "thu": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
            "wed": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
            "tue": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
            "mon": [510, 570, 630, 690, 810, 930, 990, 1050, 1170]
        },
        "hours": {
            "sun": {
                "open": 480,
                "close": 960
            },
            "sat": {
                "open": 480,
                "close": 960
            },
            "fri": {
                "open": 480,
                "close": 1200
            },
            "thu": {
                "open": 480,
                "close": 1200
            },
            "wed": {
                "open": 480,
                "close": 1200
            },
            "tue": {
                "open": 480,
                "close": 1200
            },
            "mon": {
                "open": 480,
                "close": 1200
            }
        },
        "holidays": [],
        "__v": 0,
        "punctualClosures": [],
        "childPlaces": [],
        "parentPlaces": ["01"],
        "registrable": true,
        "active": true,
        "address": "1605, boulevard Marcel Laurin, bureau 200",
        "phone": "514-747-2555",
        "excludedPathologies": [
            {
                "pathologyId": 102,
                "active": true,
                "blocId": 1,
                "effectiveDate": "2018-09-27T01:00:00.000Z"
            },
            {
                "pathologyId": 104,
                "active": true,
                "blocId": 1,
                "effectiveDate": "2018-09-27T21:00:00.000Z"
            },
            {
                "pathologyId": 106,
                "active": true,
                "blocId": 1,
                "effectiveDate": "2018-09-30T21:00:00.000Z"
            },
            {
                "pathologyId": 107,
                "active": true,
                "blocId": 1,
                "effectiveDate": "2018-09-30T21:00:00.000Z"
            }
        ],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 04, Centre Médical Le Plein Ciel
    {
        "name": "Clinique Le Plein Ciel",
        "description": "Centre Médical Le Plein Ciel",
        "placeType": "clinic",
        "placeId": "04",
        "blockedHours": {
            "sun": [360],
            "sat": [360],
            "fri": [510, 570, 450, 690, 810, 930, 990, 1050],
            "thu": [510, 570, 450, 690, 810, 930, 990, 1050],
            "wed": [510, 570, 450, 690, 810, 930, 990, 1050],
            "tue": [510, 570, 450, 690, 810, 930, 990, 1050],
            "mon": [510, 570, 450, 690, 810, 930, 990, 1050]
        },
        "hours": {
            "sun": {
                "open": 540,
                "close": 1020
            },
            "sat": {
                "open": 540,
                "close": 1020
            },
            "fri": {
                "open": 420,
                "close": 1140
            },
            "thu": {
                "open": 420,
                "close": 1140
            },
            "wed": {
                "open": 420,
                "close": 1140
            },
            "tue": {
                "open": 420,
                "close": 1140
            },
            "mon": {
                "open": 420,
                "close": 1140
            }
        },
        "holidays": [],
        "__v": 0,
        "punctualClosures": [],
        "childPlaces": [],
        "parentPlaces": ["01"],
        "registrable": true,
        "active": true,
        "address": "475, boul.de la Côte-Vertu, Saint-Laurent",
        "phone": "514-337-3171",
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 06, Clinique Forcemedic (Jean-Talon)
    {
        "name": "Clinique Forcemedic (J-T)",
        "description": "Clinique Forcemedic (Jean-Talon)",
        "placeType": "clinic",
        "placeId": "06",
        "punctualClosures": [],
        "holidays": [],
        "blockedHours": {
            "sun": [570, 630, 690, 990, 1050, 1110],
            "sat": [570, 630, 690, 990, 1050, 1110],
            "fri": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "thu": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "wed": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "tue": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "mon": [360, 510, 570, 630, 690, 810, 990, 1050, 1110]
        },
        "hours": {
            "sun": {
                "open": 540,
                "close": 1200
            },
            "sat": {
                "open": 540,
                "close": 1200
            },
            "fri": {
                "open": 480,
                "close": 1200
            },
            "thu": {
                "open": 480,
                "close": 1200
            },
            "wed": {
                "open": 480,
                "close": 1200
            },
            "tue": {
                "open": 480,
                "close": 1200
            },
            "mon": {
                "open": 480,
                "close": 1200
            }
        },
        "__v": 0,
        "childPlaces": [],
        "parentPlaces": ["05", "31"],
        "registrable": true,
        "active": true,
        "address": "1021, rue Jean-Talon Est",
        "phone": "514-787-1818",
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 07, Polyclinique Coeur de l'Île
    {
        "name": "Clinique Coeur de l'Île",
        "description": "Polyclinique Coeur de l'Île",
        "placeType": "clinic",
        "placeId": "07",
        "punctualClosures": [],
        "holidays": [],
        "blockedHours": {
            "sun": [360, 480, 510],
            "sat": [360, 480, 510],
            "fri": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "thu": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "wed": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "tue": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
            "mon": [360, 510, 570, 630, 690, 810, 990, 1050, 1110]
        },
        "hours": {
            "sun": {
                "open": 480,
                "close": 1020
            },
            "sat": {
                "open": 480,
                "close": 1020
            },
            "fri": {
                "open": 480,
                "close": 1200
            },
            "thu": {
                "open": 480,
                "close": 1200
            },
            "wed": {
                "open": 480,
                "close": 1200
            },
            "tue": {
                "open": 480,
                "close": 1200
            },
            "mon": {
                "open": 480,
                "close": 1200
            }
        },
        "__v": 0,
        "childPlaces": [],
        "parentPlaces": ["05"],
        "registrable": true,
        "active": true,
        "address": "529, rue Jarry Est, bureau 101",
        "phone": "514-277-4111",
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 08, GMF-R Cité Médical Villeray
    {
        "name": "GMF-R Cité Médical Villeray",
        "description": "GMF-R Cité Médical Villeray",
        "placeType": "clinic",
        "placeId": "08",
        "punctualClosures": [],
        "holidays": [],
        "blockedHours": {
            "sun": [360],
            "sat": [360],
            "fri": [360, 510, 570, 630, 690, 990, 1050, 1110],
            "thu": [360, 510, 570, 630, 690, 990, 1050, 1110],
            "wed": [360, 510, 570, 630, 690, 990, 1050, 1110],
            "tue": [360, 510, 570, 630, 690, 990, 1050, 1110],
            "mon": [360, 510, 570, 630, 690, 990, 1050, 1110]
        },
        "hours": {
            "sun": {
                "open": 480,
                "close": 960
            },
            "sat": {
                "open": 480,
                "close": 960
            },
            "fri": {
                "open": 480,
                "close": 1140
            },
            "thu": {
                "open": 480,
                "close": 1140
            },
            "wed": {
                "open": 480,
                "close": 1140
            },
            "tue": {
                "open": 480,
                "close": 1140
            },
            "mon": {
                "open": 480,
                "close": 1140
            }
        },
        "__v": 0,
        "childPlaces": [],
        "parentPlaces": ["05"],
        "registrable": true,
        "active": true,
        "address": "8560, rue Saint-Hubert",
        "phone": "514-722-0000",
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 10, GMF Ahuntsic (Clinique medicale Gouin)
    {
        "name": "Clinique medicale Gouin",
        "description": "GMF Ahuntsic (Clinique medicale Gouin)",
        "placeType": "clinic",
        "placeId": "10",
        "punctualClosures": [],
        "holidays": [],
        "blockedHours": {
            "sun": [360],
            "sat": [360],
            "fri": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
            "thu": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
            "wed": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
            "tue": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
            "mon": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110]
        },
        "hours": {
            "sun": {
                "open": 360,
                "close": 360
            },
            "sat": {
                "open": 360,
                "close": 360
            },
            "fri": {
                "open": 360,
                "close": 360
            },
            "thu": {
                "open": 360,
                "close": 360
            },
            "wed": {
                "open": 360,
                "close": 360
            },
            "tue": {
                "open": 360,
                "close": 360
            },
            "mon": {
                "open": 360,
                "close": 360
            }
        },
        "__v": 0,
        "childPlaces": [],
        "parentPlaces": ["09"],
        "registrable": false,
        "active": false,
        "address": "3520, boulevard Gouin Est",
        "phone": "514-903-9995",
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 11, Clinique Forcemedic (Henri-Bourassa)
    {
        "name": "Clinique Forcemedic (H-B)",
        "description": "Clinique Forcemedic (Henri-Bourassa)",
        "placeType": "clinic",
        "placeId": "11",
        "punctualClosures": [],
        "holidays": [],
        "blockedHours": {
            "sun": [360],
            "sat": [360],
            "fri": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
            "thu": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
            "wed": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
            "tue": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
            "mon": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110]
        },
        "hours": {
            "sun": {
                "open": 360,
                "close": 360
            },
            "sat": {
                "open": 360,
                "close": 360
            },
            "fri": {
                "open": 480,
                "close": 960
            },
            "thu": {
                "open": 480,
                "close": 960
            },
            "wed": {
                "open": 480,
                "close": 1200
            },
            "tue": {
                "open": 480,
                "close": 960
            },
            "mon": {
                "open": 720,
                "close": 1200
            }
        },
        "__v": 0,
        "childPlaces": [],
        "parentPlaces": ["09", "31"],
        "registrable": true,
        "active": true,
        "address": "601, boulevard Henri-Bourassa Est",
        "phone": "514-787-1818",
        "excludedPathologies": [],
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "sisterClinics": []
    },
    // 13, GMF Désy - Sainte-Colette
    {
        "name": "GMF Désy",
        "description": "GMF Désy - Sainte-Colette",
        "placeType": "clinic",
        "placeId": "13",
        "hours": {
            "mon": {
                "open": 480,
                "close": 1200
            },
            "tue": {
                "open": 480,
                "close": 1200
            },
            "wed": {
                "open": 480,
                "close": 1200
            },
            "thu": {
                "open": 480,
                "close": 1200
            },
            "fri": {
                "open": 480,
                "close": 1200
            },
            "sat": {
                "open": 480,
                "close": 1200
            },
            "sun": {
                "open": 480,
                "close": 1200
            }
        },
        "blockedHours": {
            "mon": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
            "tue": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
            "wed": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
            "thu": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
            "fri": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
            "sat": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
            "sun": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170]
        },
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": true,
        "active": true,
        "logoImage": "logo_CiusssNordDeIle.png",
        "address": "5636 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 2T2",
        "phone": "514-326-9060",
        "sendEmail": true,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": [],
        "parentPlaces": ["09"]
    },
    // 24, Clinique Forcemedic (Westminster)
    {
        "name": "Clinique Forcemedic (Westminster)",
        "description": "Clinique Forcemedic (Westminster)",
        "placeType": "clinic",
        "placeId": "24",
        "hours": {
            "mon": {
                "open": 480,
                "close": 1200
            },
            "tue": {
                "open": 480,
                "close": 1200
            },
            "wed": {
                "open": 480,
                "close": 1200
            },
            "thu": {
                "open": 480,
                "close": 1200
            },
            "fri": {
                "open": 480,
                "close": 1200
            },
            "sat": {
                "open": 480,
                "close": 1200
            },
            "sun": {
                "open": 480,
                "close": 1200
            }
        },
        "blockedHours": {
            "mon": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
            "tue": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
            "wed": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
            "thu": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
            "fri": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
            "sat": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
            "sun": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170]
        },
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": true,
        "active": true,
        "logoImage": "",
        "address": "1 Ave Westminster N., Montréal-Ouest, QC H4X 1Y8",
        "phone": "514-787-1818",
        "sendEmail": true,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": [],
        "parentPlaces": ["32"],
        "sisterClinics": []
    },
    // 25, Clinique Forcemedic (Lasalle)
    {
        "name": "Clinique Forcemedic (Lasalle)",
        "description": "Clinique Forcemedic (Lasalle)",
        "placeType": "clinic",
        "placeId": "25",
        "hours": {
            "mon": {
                "open": 480,
                "close": 1020
            },
            "tue": {
                "open": 480,
                "close": 1020
            },
            "wed": {
                "open": 480,
                "close": 1020
            },
            "thu": {
                "open": 480,
                "close": 1020
            },
            "fri": {
                "open": 480,
                "close": 1020
            },
            "sat": {
                "open": 360,
                "close": 360
            },
            "sun": {
                "open": 360,
                "close": 360
            }
        },
        "blockedHours": {
            "mon": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
            "tue": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
            "wed": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
            "thu": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
            "fri": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
            "sat": [],
            "sun": []
        },
        "holidays": [],
        "punctualClosures": [],
        "excludedPathologies": [],
        "registrable": true,
        "active": true,
        "logoImage": "",
        "address": "2229 Ave. Dollard, 2e étage, Lasalle, QC H8N 1S2",
        "phone": "514-787-1818",
        "sendEmail": true,
        "ownPatientOnly": false,
        "csstPatientOnly": false,
        "childPlaces": [],
        "parentPlaces": ["32"],
        "sisterClinics": []
    }
];

// Small function to insert with some output
var insertElement = function(elem) {
    print('Inserting: "' + elem.name + '" ("' + elem.placeId + '")');
    printjson(db.places.insert(elem));
}
// Inserts
print('--CIUSSS--');
ciusss.forEach(insertElement);

print('--Hospitals--');
hospitals.forEach(insertElement);

print('--Clinics--');
clinics.forEach(insertElement);