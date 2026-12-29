//Script for places creation for the CHUM client

//Establishment
var establishments = [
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
		"distance": 0,
		"travelTime": 0,
		"mapImage": "",
		"logoImage": "logo_CHUM.png",
		"address": "1000, rue St-Denis, Montréal, Québec, H2X 0C1",
		"phone": "514-890-8000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [
			"21",
			"31",
			"32"
		],
		"parentPlaces": [],
		"sisterClinics": []
	}
];

//Hospitals
var hospitals = [
	{
		"name": "CHUM (urgence)",		//TODO could this be only "CHUM" ? Does same name cause any collision?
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
		"distance": 0,
		"travelTime": 0,
		"mapImage": "",
		"logoImage": "",
		"address": "1055 rue Sanguinet, Montréal, H2X 3E4",
		"phone": "514-890-8000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [
			"22",
			"23"
		],
		"parentPlaces": [
			"20"
		],
		"sisterClinics": []
	},
	{
		"name": "Nord de l'Ile",		//TODO This is wrong, we will need to split the sector concept from installation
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
		"distance": 0,
		"travelTime": 0,
		"mapImage": "",
		"logoImage": "",
		"address": "1055 rue Sanguinet, Montréal, H2X 3E4",
		"phone": "514-890-8000",
		"sendEmail": false,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [
			"06",
			"11"
		],
		"parentPlaces": [
			"20"
		],
		"sisterClinics": []
	},
	{
		"name": "Ouest de l'Ile",		//TODO This is wrong, we will need to split the sector concept from installation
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
		"distance": 0,
		"travelTime": 0,
		"mapImage": "",
		"logoImage": "",
		"address": "1055 rue Sanguinet, Montréal, H2X 3E4",
		"phone": "514-890-8000",
		"sendEmail": false,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [
			"24",
			"25"
		],
		"parentPlaces": [
			"20"
		],
		"sisterClinics": []
	}
];
//Clinics
var clinics = [
	{
		"name": "En route - Desjardins",
		"description": "Clinique médicale en route - Complexe Desjardins",
		"placeType": "clinic",
		"placeId": "22",
		"hours": {
			"mon": {
				"open": 450,
				"close": 1200
			},
			"tue": {
				"open": 450,
				"close": 1200
			},
			"wed": {
				"open": 450,
				"close": 1200
			},
			"thu": {
				"open": 450,
				"close": 1200
			},
			"fri": {
				"open": 450,
				"close": 1080
			},
			"sat": {
				"open": 480,
				"close": 960
			},
			"sun": {
				"open": 480,
				"close": 960
			}
		},
		"blockedHours": {
			"mon": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"tue": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"wed": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"thu": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"fri": [
				480,
				540,
				600,
				630,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1050
			],
			"sat": [
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930
			],
			"sun": [
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930
			]
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"distance": 1.1,
		"travelTime": 7,
		"mapImage": "map_Enroute_desjardins.png",
		"logoImage": "",
		"address": "150 Ste-Catherine O., Tour Hyatt niv. 4, CP65, Montréal, QC H5B 1B2",
		"phone": "514-312-7777",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"21"
		],
		"sisterClinics": []
	},
	{
		"name": "En route - Griffintown",
		"description": "Clinique médicale en route - Griffintown",
		"placeType": "clinic",
		"placeId": "23",
		"hours": {
			"mon": {
				"open": 450,
				"close": 1200
			},
			"tue": {
				"open": 450,
				"close": 1200
			},
			"wed": {
				"open": 450,
				"close": 1200
			},
			"thu": {
				"open": 450,
				"close": 1200
			},
			"fri": {
				"open": 450,
				"close": 1080
			},
			"sat": {
				"open": 480,
				"close": 960
			},
			"sun": {
				"open": 480,
				"close": 960
			}
		},
		"blockedHours": {
			"mon": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"tue": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"wed": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"thu": [
				480,
				540,
				570,
				600,
				660,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1020,
				1050,
				1110,
				1170
			],
			"fri": [
				480,
				540,
				600,
				630,
				690,
				720,
				780,
				810,
				870,
				900,
				930,
				990,
				1050
			],
			"sat": [
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930
			],
			"sun": [
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930
			]
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-01-25T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"distance": 2.7,
		"travelTime": 12,
		"mapImage": "map_Enroute_griffintown.png",
		"logoImage": "",
		"address": "1000 rue Wellington, #201, Montréal, QC H3C 1V4",
		"phone": "514-316-5454",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"21"
		],
		"sisterClinics": []
	},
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
			"mon": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			],
			"tue": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			],
			"wed": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			],
			"thu": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			],
			"fri": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			],
			"sat": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			],
			"sun": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1050,
				1080,
				1110,
				1140,
				1170
			]
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"distance": 12.4,
		"travelTime": 23,
		"mapImage": "map_chum_Fm_westminster.png",
		"logoImage": "",
		"address": "1 Ave Westminster N., Montréal-Ouest, QC H4X 1Y8",
		"phone": "514-787-1818",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"32"
		],
		"sisterClinics": []
	},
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
			"mon": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				930,
				960,
				990
			],
			"tue": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				930,
				960,
				990
			],
			"wed": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				930,
				960,
				990
			],
			"thu": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				930,
				960,
				990
			],
			"fri": [
				480,
				510,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				810,
				840,
				870,
				930,
				960,
				990
			],
			"sat": [],
			"sun": []
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"distance": 12.5,
		"travelTime": 22,
		"mapImage": "map_chum_Fm_lasalle.png",
		"logoImage": "",
		"address": "2229 Ave. Dollard, 2e étage, Lasalle, QC H8N 1S2",
		"phone": "514-787-1818",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"32"
		],
		"sisterClinics": []
	}
];

//Small function to insert with some output
var insertElement = function(elem) {
	print('Adding: ' + elem.name);
	printjson(db.places.insert(elem));
	//Insert or update?
	//printjson(db.places.replaceOne({"complaintId":  elem.palceId}, elem, { upsert: true }));
}
//Inserts
print('--Establishment--');
establishments.forEach(insertElement);

print('--Hospitals--');
hospitals.forEach(insertElement);

print('--Clinics--');
clinics.forEach(insertElement);