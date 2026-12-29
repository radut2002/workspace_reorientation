//Script for places creation for the cisss des Laurentides client

//Establishment
var establishments = [
	{
		"name": "CISSS des Laurentides",
		"description": "CISSS des Laurentides",
		"placeType": "ciusss",
		"placeId": "50",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "290 Rue de Montigny, Saint-Jérôme, J7Z 5T3",
		"formattedAddress": "290 Rue de Montigny, Saint-Jérôme, QC J7Z 5T3, Canada",
		"phone": "450-432-2777",
		"logoImage": "logo_CisssDesLaurentides.png",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": ["51", "52", "53", "54", "55", "56"],
		"parentPlaces": [],
		"sisterClinics": [],
		"licenseType": "full",
		"locale": "fr"
	}
];

//Hospitals
var hospitals = [
	{
		"name": "CH Saint-Eustache",
		"description": "Centre hospitalier de Saint-Eustache",
		"placeType": "hospital",
		"placeId": "51",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "520 Boulevard Arthur-Sauvé, Saint-Eustache, J7R 5B1",
		"formattedAddress": "520 Boulevard Arthur-Sauvé, Saint-Eustache, QC J7R 5B1, Canada",
		"phone": "888-234-3837",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "57",  "58",  "59",  "60", "61", "62", "63"],
		"parentPlaces": [ "50" ],
		"sisterClinics": [],
		"sectorIds": [ 9, 10, 11, 12 ]
	},
	{
		"name": "CH Saint-Jerôme",
		"description": "Hôpital Régional de Saint-Jérôme",
		"placeType": "hospital",
		"placeId": "52",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "290 Rue de Montigny, Saint-Jérôme, J7Z 5T3",
		"formattedAddress": "290 Rue de Montigny, Saint-Jérôme, QC J7Z 5T3, Canada",
		"phone": "514-890-8000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ ],
		"parentPlaces": [ "50" ],
		"sisterClinics": [],
		"sectorIds": []
	},
	{
		"name": "Hôpital Laurentien",
		"description": "Hôpital Laurentien",
		"placeType": "hospital",
		"placeId": "53",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "234 Rue Saint Vincent, Sainte-Agathe-des-Monts, J8C 2B8",
		"formattedAddress": "234 Rue Saint Vincent, Sainte-Agathe-des-Monts, QC J8C 2B8, Canada",
		"phone": "819-324-4000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "50" ],
		"sisterClinics": [],
		"sectorIds": []
	},
	{
		"name": "Centre Hospitalier D'Argenteuil",
		"description": "Centre multiservices de santé et services sociaux d'Argenteuil",
		"placeType": "hospital",
		"placeId": "54",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "145 avenue de la Providence, Lachute, J8H 4C7",
		"formattedAddress": "145 Avenue de la Providence, Lachute, QC J8H 4C7, Canada",
		"phone": "450-562-3761",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "50" ],
		"sisterClinics": [],
		"sectorIds": []
	},
	{
		"name": "Centre de services Rivière-Rouge",
		"description": "Centre de services Rivière-Rouge",
		"placeType": "hospital",
		"placeId": "55",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "1525 rue de l’Annonciation Nord, Rivière-Rouge, J0T 1T0",
		"formattedAddress": "1525 rue de l’Annonciation Nord, Rivière-Rouge, J0T 1T0, Canada",
		"phone": "819-275-2118",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "50" ],
		"sisterClinics": [],
		"sectorIds": []
	},
	{
		"name": "Hôpital de Mont-Laurier",
		"description": "Hôpital de Mont-Laurier",
		"placeType": "hospital",
		"placeId": "56",
		"hours": {},
		"blockedHours": {},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "2561 chemin de la Lièvre-Sud, Mont-Laurier, J9L 3G3",
		"formattedAddress": "2561 chemin de la Lièvre-Sud, Mont-Laurier, J9L 3G3, Canada",
		"phone": "819-440-4350",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "50" ],
		"sisterClinics": [],
		"sectorIds": []
	}
];
//Clinics
var clinics = [
	{
		"name": "GMF des Générations",
		"description": "GMF Centre médical des Générations",
		"placeType": "clinic",
		"placeId": "57",
		"hours": {
			"mon": {
				"open": 480,
				"close": 1200
			},
			"tue": {
				"open": 480,
				"close": 1020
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
				"close": 1020
			},
			"sat": {
				"open": 480,
				"close": 780
			},
			"sun": {
				"open": 480,
				"close": 780
			},
			"holiday": {
				"open": 480,
				"close": 780
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020 ],
			"wed": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020 ],
			"sat": [ 480, 510, 540, 570, 600, 660, 690, 720 ],
			"sun": [ 480, 510, 540, 570, 600, 660, 690, 720 ],
			"holiday": [ 480, 510, 540, 570, 600, 660, 690, 720 ]
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 1,
			"sun": 1,
			"holiday": 1
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 504,
				"active": true,
				"blocId": 6,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "465 Rue Bibeau bureau 200, Saint-Eustache, J7R 0C8",
		"formattedAddress": "465 Rue Bibeau bureau 200, Saint-Eustache, QC J7R 0C8, Canada",
		"phone": "450 472-1955",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
	{
		"name": "Polyclinique Saint-Eustache",
		"description": "Polyclinique Saint-Eustache",
		"placeType": "clinic",
		"placeId": "58",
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
				"close": 720
			},
			"sun": {
				"open": 480,
				"close": 720
			},
			"holiday": {
				"open": 480,
				"close": 720
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"sat": [ 480, 510, 540, 570, 630, 660, 690, 720 ],
			"sun": [ 480, 510, 540, 570, 630, 660, 690, 720 ],
			"holiday": [ 480, 510, 540, 570, 630, 660, 690, 720 ]
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 1,
			"sun": 1,
			"holiday": 1
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "75 Rue Grignon, Saint-Eustache, J7P 4J2",
		"formattedAddress": "75 Rue Grignon, Saint-Eustache, QC J7P 4J2, Canada",
		"phone": "450-970-2697",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
	{
		"name": "GMF Chapleau",
		"description": "GMF Chapleau",
		"placeType": "clinic",
		"placeId": "59",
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
				"close": 990
			},
			"sat": {
				"open": 540,
				"close": 900
			},
			"sun": {
				"open": 540,
				"close": 870
			},
			"holiday": {
				"open": 540,
				"close": 870
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990 ],
			"sat": [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900 ],
			"sun": [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870 ],
			"holiday": [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870 ],
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 302,
				"active": true,
				"blocId": 2,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 303,
				"active": true,
				"blocId": 2,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 504,
				"active": true,
				"blocId": 6,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "87 Montée Gagnon, Bois-des-Filion, J6Z 4C4",
		"formattedAddress": "87 Montée Gagnon, Bois-des-Filion, QC J6Z 4C4, Canada",
		"phone": "450-621-7420",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
	{
		"name": "Centre Médical Fontainebleau",
		"description": "Centre Médical Fontainebleau",
		"placeType": "clinic",
		"placeId": "60",
		"hours": {
			"mon": {
				"open": 510,
				"close": 1230
			},
			"tue": {
				"open": 510,
				"close": 1230
			},
			"wed": {
				"open": 510,
				"close": 1230
			},
			"thu": {
				"open": 510,
				"close": 1230
			},
			"fri": {
				"open": 510,
				"close": 1230
			},
			"sat": {
				"open": 540,
				"close": 780
			},
			"sun": {
				"open": 540,
				"close": 780
			},
			"holiday": {
				"open": 540,
				"close": 780
			}
		},
		"blockedHours": {
			"mon": [ 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230 ],
			"tue": [ 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230 ],
			"wed": [ 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230 ],
			"thu": [ 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230 ],
			"fri": [ 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230 ],
			"sat": [ 540, 570, 600, 660, 690, 720, 750, 780 ],
			"sun": [ 540, 570, 600, 660, 690, 720, 750, 780 ],
			"holiday": [ 540, 570, 600, 660, 690, 720, 750, 780]
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 1,
			"sun": 1,
			"holiday": 1
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "10 Boulevard des Châteaux, Suite 102, Blainville, J7B 1Z5",
		"formattedAddress": "10 Boulevard des Châteaux, Suite 102, Blainville, QC J7B 1Z5, Canada",
		"phone": "450-419-8811",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
	{
		"name": "Clinique Montée de la Baie",
		"description": "Clinique Médicale Montée de la Baie",
		"placeType": "clinic",
		"placeId": "61",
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
				"open": 540,
				"close": 780
			},
			"sun": {
				"open": 540,
				"close": 780
			},
			"holiday": {
				"open": 540,
				"close": 780
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"sat": [ 540, 570, 600, 630, 660, 690, 720, 750 ],
			"sun": [ 540, 570, 600, 630, 660, 690, 720, 750 ],
			"holiday": [ 540, 570, 600, 630, 660, 690, 720, 750],
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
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
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "3942 chemin d'Oka, Saint-Joseph-du-Lac, J0N 1M0",
		"formattedAddress": "3942 chemin d'Oka, Saint-Joseph-du-Lac, QC J0N 1M0, Canada",
		"phone": "450-473-3930",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
	{
		"name": "GMF Lorraine",
		"description": "Clinique Médicale Lorraine",
		"placeType": "clinic",
		"placeId": "62",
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
				"close": 720
			},
			"sun": {
				"open": 480,
				"close": 720
			},
			"holiday": {
				"open": 480,
				"close": 720
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"sat": [ 480, 510, 540, 570, 630, 660, 690, 720 ],
			"sun": [ 480, 510, 540, 570, 630, 660, 690, 720 ],
			"holiday": [ 480, 510, 540, 570, 630, 660, 690, 720],
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 1,
			"sun": 1,
			"holiday": 1
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "99 Boulevard de Gaulle, Lorraine, QC J6Z 3Z9",
		"formattedAddress": "99 Boulevard de Gaulle, Lorraine, QC J6Z 3Z9, Canada",
		"phone": "450-621-1444",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
	{
		"name": "GMF Deux-Montagnes",
		"description": "Clinique Médicale Deux-Montagnes",
		"placeType": "clinic",
		"placeId": "63",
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
				"close": 720
			},
			"sun": {
				"open": 480,
				"close": 720
			},
			"holiday": {
				"open": 480,
				"close": 720
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 600, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 600, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 600, 660, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"sat": [ 480, 510, 540, 570, 600, 630, 660, 690, 720 ],
			"sun": [ 480, 510, 540, 570, 600, 630, 660, 690, 720 ],
			"holiday": [ 480, 510, 540, 570, 600, 630, 660, 690, 720],
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 302,
				"active": true,
				"blocId": 2,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 303,
				"active": true,
				"blocId": 2,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": false,
		"active": false,
		"address": "201 9e Avenue, Deux-Montagnes, QC J7R 3M1",
		"formattedAddress": "201 9e Avenue, Deux-Montagnes, QC J7R 3M1, Canada",
		"phone": "450-472-7520",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	},
];

var sectors = [
	{
		"sectorId": 9,
		"language": {
			"fr": {
				"name": "Secteur Saint-Eustache",
				"description": "Secteur de l'Hôpital Saint-Eustache"
			},
			"en": {
				"name": "Saint-Eustache Sector",
				"description": "Sector of Hôpital Saint-Eustache"
			},
		},
		"clinicIds":["57", "58", "63"]
	},
	{
		"sectorId": 10,
		"language": {
			"fr": {
				"name": "Secteur Blainville",
				"description": "Secteur de l'Hôpital Saint-Eustache (Blainville)"
			},
			"en": {
				"name": "Blainville Sector",
				"description": "Sector of Hôpital Saint-Eustache (Blainville)"
			},
		},
		"clinicIds":["60"]
	},
	{
		"sectorId": 11,
		"language": {
			"fr": {
				"name": "Secteur Bois-des-Filion Lorraine",
				"description": "Secteur de l'Hôpital Saint-Eustache (Bois-des-Filion et Lorraine)"
			},
			"en": {
				"name": "Bois-des-Filion Lorraine Sector",
				"description": "Sector of Hôpital Saint-Eustache (Bois-des-Filion and Lorraine)"
			},
		},
		"clinicIds":["59", "62"]
	},
	{
		"sectorId": 12,
		"language": {
			"fr": {
				"name": "Secteur Saint-Joseph-du-Lac",
				"description": "Secteur de l'Hôpital Saint-Eustache (Secteur Saint-Joseph-du-Lac)"
			},
			"en": {
				"name": "Saint-Joseph-du-Lac Sector",
				"description": "Sector of Hôpital Saint-Eustache (Secteur Saint-Joseph-du-Lac)"
			},
		},
		"clinicIds":["61"]
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
}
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