//Script for places creation for the cisss Monteregie-centre client

//Establishment
var establishments = [
	{
		"name": "CISSS Montérégie-Centre",
		"description": "CISSS de la Montérégie-Centre",
		"placeType": "ciusss",
		"placeId": "70",
		"registrable": false,
		"active": true,
		"address": "3120 Boulevard Taschereau 7e étage, Greenfield Park, QC J4V 2H1",
		"formattedAddress": "3120 Boulevard Taschereau, Greenfield Park, QC J4V 2H1, Canada",
		"phone": "450-466-5000",
		"logoImage": "logo_CisssMonteregieCentre.png",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "71", "72" ],
		"parentPlaces": [],
		"licenseType": "full",
		"locale": "fr",
		"timezone": "America/New_York"
	}
];

//Hospitals
var hospitals = [
	{
		"name": "Hôpital Charles-Le Moyne",
		"description": "Hôpital Charles-Le Moyne",
		"placeType": "hospital",
		"placeId": "71",
		"registrable": true,
		"active": true,
		"address": "3120 boulevard Taschereau, Greenfield Park, QC, J4V 2H1",
		"formattedAddress": "3120 boulevard Taschereau, Greenfield Park, QC J4V 2H1, Canada",
		"phone": "450-466-5000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "73", "78", "79", "80" ],
		"parentPlaces": [ "70" ],
		"sectorIds": [ 14, 15]
	},
	{
		"name": "Hôpital Haut Richelieu",
		"description": "Hôpital Haut Richelieu-Rouville",
		"placeType": "hospital",
		"placeId": "72",
		"registrable": true,
		"active": true,
		"address": "920 Boulevard Séminaire N, Saint-Jean–sur-Richelieu, QC, J3A 1B7",
		"formattedAddress": "920 Boulevard Séminaire N, Saint-Jean–sur-Richelieu, QC J3A 1B7, Canada",
		"phone": "450-359-5000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "75", "76", "77" ],
		"parentPlaces": [ "70" ],
		"sectorIds": [ 16 ]
	}
];

//Clinics
var clinics = [
	{
		"name": "Clinique d'hiver Azur",
		"description": "Clinique d'hiver Azur",
		"placeType": "clinic",
		"placeId": "73",
		"hours": {
			"mon": {
				"open": 1020,
				"close": 1260
			},
			"tue": {
				"open": 1020,
				"close": 1260
			},
			"wed": {
				"open": 1020,
				"close": 1260
			},
			"thu": {
				"open": 1020,
				"close": 1260
			},
			"fri": {
				"open": 1020,
				"close": 1260
			},
			"sat": {
				"open": 540,
				"close": 1020
			},
			"sun": {
				"open": 540,
				"close": 1020
			},
			"holiday": {
				"open": 480,
				"close": 480
			}
		},
		"blockedHours": {
			"mon": [
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"tue": [
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"wed": [
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"thu": [
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"fri": [
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"sat": [
				540,
				570,
				600,
				630,
				720,
				750,
				780,
				810,
				840,
				870,
				900
			],
			"sun": [
				540,
				570,
				600,
				630,
				720,
				750,
				780,
				810,
				840,
				870,
				900
			],
			"holiday": []
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 4,
			"sun": 4,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "2984 Taschereau Blvd, 4e étage, Greenfield Park, Quebec J4V 2G9",
		"formattedAddress": "2984 Taschereau Blvd, 4e étage, Greenfield Park, Quebec J4V 2G9, Canada",
		"phone": "450-466-4333",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	//DIX30 linked to CLM, id 74
	{
		"name": "GMF-U Saint-Jean",
		"description": "GMF-U Saint-Jean-sur-Richelieu",
		"placeType": "clinic",
		"placeId": "75",
		"hours": {
			"mon": {
				"open": 480,
				"close": 1020
			},
			"tue": {
				"open": 480,
				"close": 1200
			},
			"wed": {
				"open": 480,
				"close": 1020
			},
			"thu": {
				"open": 480,
				"close": 1200
			},
			"fri": {
				"open": 480,
				"close": 1020
			},
			"sat": {
				"open": 480,
				"close": 720
			},
			"sun": {
				"open": 480,
				"close": 480
			},
			"holiday": {
				"open": 480,
				"close": 1020
			}
		},
		"blockedHours": {
			"mon": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				900,
				930,
				960
			],
			"tue": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"wed": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				900,
				930,
				960
			],
			"thu": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"fri": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				900,
				930,
				960
			],
			"sat": [
				480,
				510,
				540,
				570,
				600,
				630,
				660
			],
			"sun": [],
			"holiday": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960
			]
		},
		"openSlotAgreementAmount": {
			"mon": 4,
			"tue": 4,
			"wed": 4,
			"thu": 4,
			"fri": 4,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "1225 rue Douglas, Saint-Jean-sur-Richelieu, Quebec J3A 1T9",
		"formattedAddress": "1225 rue Douglas, Saint-Jean-sur-Richelieu, Quebec J3A 1T9, Canada",
		"phone": "450-741-3346",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "GMF-R Medi-Soleil",
		"description": "GMF-R Medi-Soleil",
		"placeType": "clinic",
		"placeId": "76",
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
				"close": 1200
			},
			"sat": {
				"open": 450,
				"close": 1200
			},
			"sun": {
				"open": 450,
				"close": 1200
			},
			"holiday": {
				"open": 450,
				"close": 1200
			}
		},
		"blockedHours": {
			"mon": [
				450,
				690,
				930,
				990
			],
			"tue": [
				450,
				690,
				930,
				990
			],
			"wed": [
				450,
				690,
				930,
				990
			],
			"thu": [
				450,
				690,
				930,
				990
			],
			"fri": [
				450,
				690,
				930,
				990
			],
			"sat": [
				450,
				480,
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930,
				990,
				1050,
				1110,
				1140
			],
			"sun": [
				450,
				480,
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930,
				990,
				1050,
				1110,
				1140
			],
			"holiday": [
				450,
				480,
				510,
				570,
				630,
				690,
				750,
				810,
				870,
				930,
				990,
				1050,
				1110,
				1140
			]
		},
		"openSlotAgreementAmount": {
			"mon": 20,
			"tue": 20,
			"wed": 20,
			"thu": 20,
			"fri": 20,
			"sat": 10,
			"sun": 10,
			"holiday": 10
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "383 Boul du Séminaire Nord, Saint-Jean-sur-Richelieu, Quebec J3B 8C5",
		"formattedAddress": "383 Boul du Séminaire Nord, Saint-Jean-sur-Richelieu, Quebec J3B 8C5, Canada",
		"phone": "450-349-5555",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "GMF Richelieu",
		"description": "GMF Richelieu/St-Césaire",
		"placeType": "clinic",
		"placeId": "77",
		"hours": {
			"mon": {
				"open": 480,
				"close": 1260
			},
			"tue": {
				"open": 480,
				"close": 1260
			},
			"wed": {
				"open": 480,
				"close": 1260
			},
			"thu": {
				"open": 480,
				"close": 1260
			},
			"fri": {
				"open": 480,
				"close": 1020
			},
			"sat": {
				"open": 480,
				"close": 720
			},
			"sun": {
				"open": 480,
				"close": 480
			},
			"holiday": {
				"open": 480,
				"close": 720
			}
		},
		"blockedHours": {
			"mon": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1110,
				1140,
				1170,
				1200
			],
			"tue": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1110,
				1140,
				1170,
				1200
			],
			"wed": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1110,
				1140,
				1170,
				1200
			],
			"thu": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1110,
				1140,
				1170,
				1200
			],
			"fri": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"sat": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"sun": [],
			"holiday": [
				480,
				510,
				540,
				570,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			]
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 1,
			"sat": 1,
			"sun": 0,
			"holiday": 1
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			},
			{
				"pathologyId": 504,
				"active": true,
				"blocId": 6,
				"effectiveDate": "2019-12-10T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "300 Chemin de Marieville, Richelieu, Quebec J3L 3V8",
		"formattedAddress": "300 Chemin de Marieville, Richelieu, Quebec J3L 3V8, Canada",
		"phone": "450-658-7561",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "Clinique Azur 1",
		"description": "Clinique Azur",
		"placeType": "clinic",
		"placeId": "78",
		"hours": {
			"mon": {
				"open": 480,
				"close": 1260
			},
			"tue": {
				"open": 480,
				"close": 1260
			},
			"wed": {
				"open": 480,
				"close": 1260
			},
			"thu": {
				"open": 480,
				"close": 1260
			},
			"fri": {
				"open": 480,
				"close": 1260
			},
			"sat": {
				"open": 480,
				"close": 1200
			},
			"sun": {
				"open": 480,
				"close": 1200
			},
			"holiday": {
				"open": 480,
				"close": 480
			}
		},
		"blockedHours": {
			"mon": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"tue": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"wed": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"thu": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"fri": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"sat": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"sun": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"holiday": []
		},
		"openSlotAgreementAmount": {
			"mon": 10,
			"tue": 10,
			"wed": 10,
			"thu": 10,
			"fri": 10,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "2984 Taschereau Blvd, Greenfield Park, Quebec J4V 2G9",
		"formattedAddress": "2984 Taschereau Blvd, Greenfield Park, Quebec J4V 2G9, Canada",
		"phone": "450-466-4333",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [ "79", "80"],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "Clinique Azur 2",
		"description": "Clinique Azur",
		"placeType": "clinic",
		"placeId": "79",
		"hours": {
			"mon": {
				"open": 480,
				"close": 1260
			},
			"tue": {
				"open": 480,
				"close": 1260
			},
			"wed": {
				"open": 480,
				"close": 1260
			},
			"thu": {
				"open": 480,
				"close": 1260
			},
			"fri": {
				"open": 480,
				"close": 1260
			},
			"sat": {
				"open": 480,
				"close": 1200
			},
			"sun": {
				"open": 480,
				"close": 1200
			},
			"holiday": {
				"open": 480,
				"close": 480
			}
		},
		"blockedHours": {
			"mon": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"tue": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"wed": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"thu": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"fri": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"sat": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"sun": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"holiday": []
		},
		"openSlotAgreementAmount": {
			"mon": 10,
			"tue": 10,
			"wed": 10,
			"thu": 10,
			"fri": 10,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "2984 Taschereau Blvd, Greenfield Park, Quebec J4V 2G9",
		"formattedAddress": "2984 Taschereau Blvd, Greenfield Park, Quebec J4V 2G9, Canada",
		"phone": "450-466-4333",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": []
	},
	{
		"name": "Clinique Azur 3",
		"description": "Clinique Azur",
		"placeType": "clinic",
		"placeId": "80",
		"hours": {
			"mon": {
				"open": 480,
				"close": 1260
			},
			"tue": {
				"open": 480,
				"close": 1260
			},
			"wed": {
				"open": 480,
				"close": 1260
			},
			"thu": {
				"open": 480,
				"close": 1260
			},
			"fri": {
				"open": 480,
				"close": 1260
			},
			"sat": {
				"open": 480,
				"close": 1200
			},
			"sun": {
				"open": 480,
				"close": 1200
			},
			"holiday": {
				"open": 480,
				"close": 480
			}
		},
		"blockedHours": {
			"mon": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"tue": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"wed": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"thu": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"fri": [
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140,
				1170,
				1200
			],
			"sat": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"sun": [
				480,
				510,
				540,
				570,
				600,
				630,
				660,
				690,
				720,
				750,
				780,
				810,
				840,
				870,
				900,
				930,
				960,
				990,
				1020,
				1050,
				1080,
				1110,
				1140
			],
			"holiday": []
		},
		"openSlotAgreementAmount": {
			"mon": 10,
			"tue": 10,
			"wed": 10,
			"thu": 10,
			"fri": 10,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "2984 Taschereau Blvd, Greenfield Park, Quebec J4V 2G9",
		"formattedAddress": "2984 Taschereau Blvd, Greenfield Park, Quebec J4V 2G9, Canada",
		"phone": "450-466-4333",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": []
	}

];

//Sectors
// starting at 14
var sectors = [
	{
		"sectorId": 14,
		"language": {
			"fr": {
				"name": "Clinique Azur",
				"description": "Secteur clinique Azur"
			},
			"en": {
				"name": "Azur clinic",
				"description": "Azur clinic sector"
			},
		},
		"clinicIds":["78", "79", "80"]
	},
	{
		"sectorId": 15,
		"language": {
			"fr": {
				"name": "Secteur Charles-Le Moyne",
				"description": "Secteur Charles-Le Moyne"
			},
			"en": {
				"name": "Charles-Le Moyne sector",
				"description": "Charles-Le Moyne sector"
			},
		},
		"clinicIds":["73"]
	},
	{
		"sectorId": 16,
		"language": {
			"fr": {
				"name": "Secteur Haut Richelieu",
				"description": "Secteur Haut Richelieu"
			},
			"en": {
				"name": "Haut Richelieu sector",
				"description": "Haut Richelieu sector"
			},
		},
		"clinicIds":["75", "76", "77"]
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
};

//Inserts
print('--Establishment--');
establishments.forEach(insertPlace);

print('--Hospitals--');
hospitals.forEach(insertPlace);

print('--Clinics--');
clinics.forEach(insertPlace);

sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});