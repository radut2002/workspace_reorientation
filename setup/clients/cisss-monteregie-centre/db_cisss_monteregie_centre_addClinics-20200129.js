//Script for places creation for the cisss Monteregie-centre client
load("../../utils/moment.js");
//Installations
var installations = [
	{
		"placeId": "71",
		"updates": {
			"childPlaces": [ "73", "78", "79", "80", "83", "84", "85", "87", "88" ],
			"sectorIds": [ 14, 18, 15, 20 ]
		}
	},
	{
		"placeId": "72",
		"updates": {
			"childPlaces": [ "75", "76", "77", "81", "82", "86", "88", "89" ],
			"sectorIds": [ 19, 16, 17, 21 ]
		}
	}
];

//new Clinics
var newClinics = [
	{
		"name": "GMF St-Eugène",
		"description": "GMF Clinique médicale Saint-Eugène",
		"placeType": "clinic",
		"placeId": "81",
		"schedules": [
			{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 510,
					"close": 1230
				},
				"tue": {
					"open": 510,
					"close": 960
				},
				"wed": {
					"open": 510,
					"close": 960
				},
				"thu": {
					"open": 510,
					"close": 1230
				},
				"fri": {
					"open": 480,
					"close": 960
				},
				"sat": {
					"open": 420,
					"close": 420
				},
				"sun": {
					"open": 420,
					"close": 420
				},
				"holiday": {
					"open": 360,
					"close": 360
				}
			},
			"blockedHours": {
				"mon": [510, 540, 570, 630, 660, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170],
				"tue": [510, 540, 570, 630, 660, 690, 720, 750, 780, 810, 870, 900],
				"wed": [510, 540, 570, 630, 660, 690, 720, 750, 780, 810, 870, 900],
				"thu": [510, 540, 570, 630, 660, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170],
				"fri": [480, 510, 540, 570, 630, 660, 690, 720, 750, 780, 810, 870, 900],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "397 rue Jacques-Cartier Sud, Saint-Jean-sur-Richelieu, QC J3B 7T1",
		"formattedAddress": "397 rue Jacques-Cartier Sud, Saint-Jean-sur-Richelieu, Québec J3B 7T1, Canada",
		"phone": "450 347-3748",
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
		"name": "Clinique Fort Chambly",
		"description": "Clinique Fort Chambly",
		"placeType": "clinic",
		"placeId": "82",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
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
					"close": 1020
				},
				"sat": {
					"open": 420,
					"close": 420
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
				"mon": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"tue": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"wed": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"thu": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"fri": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 930, 960],
				"sat": [],
				"sun": [480, 510, 540, 570, 600, 630, 660],
				"holiday": [480, 510, 540, 570, 600, 630, 660]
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "1101 Boulevard Brassard, bureau 205, Chambly, QC J3L 5R4",
		"formattedAddress": "1101 Boulevard Brassard, bureau 205, Chambly, Québec J3L 5R4, Canada",
		"phone": "450 658-6000",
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
		"name": "GMF-U Saint-Hubert",
		"description": "GMF-U Saint-Hubert",
		"placeType": "clinic",
		"placeId": "83",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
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
				"mon": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1170],
				"tue": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110],
				"wed": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110],
				"thu": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110],
				"fri": [480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110],
				"sat": [480, 510, 540, 570, 600, 630],
				"sun": [480, 510, 540, 570, 600, 630],
				"holiday": [480, 510, 540, 570, 600, 630]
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "6800 Boulevard Cousineau, Saint-Hubert, QC J3Y 8Z4",
		"formattedAddress": "6800 Boulevard Cousineau, Saint-Hubert, Québec J3Y 8Z4, Canada",
		"phone": "450 443-7400",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "GMF Dix30",
		"description": "GMF Dix30",
		"placeType": "clinic",
		"placeId": "84",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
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
					"mon": [480, 510, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170],
					"tue": [480, 510, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
					"wed": [480, 510, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
					"thu": [480, 510, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
					"fri": [480, 510, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
					"sat": [480, 510, 570, 600, 630],
					"sun": [480, 510, 570, 600, 630],
					"holiday": [480, 510, 540, 570, 600, 630, 660]
				},
				"openSlotAgreementAmount": {
					"mon": 3,
					"tue": 3,
					"wed": 3,
					"thu": 3,
					"fri": 3,
					"sat": 2,
					"sun": 2,
					"holiday": 0
				}
			}
		],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "9090 Boulevard Leduc, bureau 520, Brossard, Québec J4Y 0E9",
		"formattedAddress": "9090 Boulevard Leduc, bureau 520, Brossard, Québec J4Y 0E9, Canada",
		"phone": "450 550-8858",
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
	{
		"name": "Clinique d'hiver Azur 2",
		"description": "Clinique d'hiver Azur 2",
		"placeType": "clinic",
		"placeId": "85",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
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
					"close": 1260
				},
				"sun": {
					"open": 480,
					"close": 1260
				},
				"holiday": {
					"open": 480,
					"close": 1260
				}
			},
			"blockedHours": {
				"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"sat": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"sun": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"holiday": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200]
			},
			"openSlotAgreementAmount": {
				"mon": 0,
				"tue": 0,
				"wed": 0,
				"thu": 0,
				"fri": 0,
				"sat": 0,
				"sun": 0,
				"holiday": 0
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "2984 Boulevard Taschereau, 4e étage, Greenfield Park, Québec J4V 2G9",
		"formattedAddress": "2984 Boulevard Taschereau, 4e étage, Greenfield Park, Québec J4V 2G9, Canada",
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
		"name": "GMF-R Medi-Soleil 2",
		"description": "GMF-R Medi-Soleil 2",
		"placeType": "clinic",
		"placeId": "86",
		"schedules":[{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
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
				"mon": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"tue": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"wed": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"thu": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"fri": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"sat": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"sun": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"holiday": [450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200]
			},
			"openSlotAgreementAmount": {
				"mon": 0,
				"tue": 0,
				"wed": 0,
				"thu": 0,
				"fri": 0,
				"sat": 0,
				"sun": 0,
				"holiday": 0
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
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
		"sisterClinicType": "GENERIC",
		"plannedHours": []
	},
	{
		"name": "GMF CLSC Samuel de Champlain",
		"description": "GMF CLSC Samuel de Champlain",
		"placeType": "clinic",
		"placeId": "87",
		"schedules":[{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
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
					"open": 420,
					"close": 420
				},
				"sun": {
					"open": 420,
					"close": 420
				},
				"holiday": {
					"open": 480,
					"close": 720
				}
			},
			"blockedHours": {
				"mon": [480, 510, 570, 600, 630, 660, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"tue": [480, 510, 570, 600, 630, 660, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"wed": [480, 510, 570, 600, 630, 660, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"thu": [480, 510, 570, 600, 630, 660, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"fri": [480, 510, 570, 600, 630, 660, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140],
				"sat": [540, 570, 600, 630, 720, 750, 780, 810, 840, 870, 900],
				"sun": [540, 570, 600, 630, 720, 750, 780, 810, 840, 870, 900],
				"holiday": [480, 510, 570, 600, 630]
			},
			"openSlotAgreementAmount": {
				"mon": 2,
				"tue": 2,
				"wed": 2,
				"thu": 2,
				"fri": 2,
				"sat": 0,
				"sun": 0,
				"holiday": 2
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "5811 Boulevard Taschereau, bureau 100, Brossard, Québec J4Z 1A5",
		"formattedAddress": "5811 Boulevard Taschereau, bureau 100, Brossard, Québec J4Z 1A5, Canada",
		"phone": "450 445-4452",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "Clinique d'urgences pédiatriques UP",
		"description": "Clinique d'urgences pédiatriques UP",
		"placeType": "clinic",
		"placeId": "88",
		"schedules":[{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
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
				},
				"holiday": {
					"open": 480,
					"close": 1200
				}
			},
			"blockedHours": {
				"mon": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"tue": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"wed": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"thu": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"fri": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"sat": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"sun": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
				"holiday": [480, 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110]
			},
			"openSlotAgreementAmount": {
				"mon": 10,
				"tue": 10,
				"wed": 10,
				"thu": 10,
				"fri": 10,
				"sat": 10,
				"sun": 10,
				"holiday": 10
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 302,
				"active": true,
				"blocId": 2,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 303,
				"active": true,
				"blocId": 2,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1001,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1002,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1003,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1004,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			}
		],
		"registrable": true,
		"active": true,
		"address": "9090 Boulevard Leduc, suite 420, Brossard, Québec J4Y 0E2",
		"formattedAddress": "9090 Boulevard Leduc, suite 420, Brossard, Québec J4Y 0E2, Canada",
		"phone": "450 693-0323",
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
	{
		"name": "GMF St-Luc",
		"description": "GMF Clinique Médicale Saint-Luc",
		"placeType": "clinic",
		"placeId": "89",
		"schedules":[{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 510,
					"close": 990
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
					"close": 990
				},
				"fri": {
					"open": 480,
					"close": 900
				},
				"sat": {
					"open": 510,
					"close": 750
				},
				"sun": {
					"open": 510,
					"close": 750
				},
				"holiday": {
					"open": 510,
					"close": 750
				}
			},
			"blockedHours": {
				"mon": [510, 540, 570, 630, 660, 720, 750, 780, 840, 870, 930],
				"tue": [510, 540, 570, 630, 660, 720, 750, 780, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170],
				"wed": [510, 540, 570, 630, 660, 720, 750, 780, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170],
				"thu": [510, 540, 570, 630, 660, 720, 750, 780, 840, 870, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170],
				"fri": [480, 510, 540, 570, 630, 660, 720, 750, 780],
				"sat": [510, 540, 570, 600, 630, 660, 690],
				"sun": [510, 540, 570, 600, 630, 660, 690],
				"holiday": [510, 540, 570, 600, 630, 660, 690]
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": moment().set({ years:2020, months:1, days:1, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
			}
		],
		"registrable": true,
		"active": true,
		"address": "264 Boulevard Saint-Luc bureau 100, Saint-Jean-sur-Richelieu, Québec J2W 1C3",
		"formattedAddress": "264 Boulevard Saint-Luc bureau 100, Saint-Jean-sur-Richelieu, Québec J2W 1C3, Canada",
		"phone": "450 693-0323",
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
	}
];

var existingClinics = [
	{
		"placeId": "73",
		"updates": {
			"name": "Clinique d'hiver Azur 1",
			"description": "Clinique d'hiver Azur 1",
			"sisterClinics": [ "85" ]
		}
	},
	{
		"placeId": "76",
		"updates": {
			"name": "GMF-R Medi-Soleil 1",
			"description": "GMF-R Medi-Soleil 1",
			"sisterClinics": [ "86" ]
		}
	}
];
//update existing clinics

//Sectors
// New Sectors
var newSectors = [
	{
	"sectorId": 17,
	"language": {
		"fr": {
			"name": "Secteur Chambly",
			"description": "Secteur Chambly"
		},
		"en": {
			"name": "Chambly sector",
			"description": "Chambly sector"
		},
	},
	"clinicIds":["77", "82"]
	},
	{
		"sectorId": 18,
		"language": {
			"fr": {
				"name": "Clinique d'hiver Azur",
				"description": "Secteur clinique d'hiver Azur"
			},
			"en": {
				"name": "Azur Winter clinic",
				"description": "Azur Winter clinic sector"
			},
		},
		"clinicIds":["73", "85"]
	},
	{
		"sectorId": 19,
		"language": {
			"fr": {
				"name": "Clinique Medi-Soleil",
				"description": "Secteur clinique Medi-Soleil"
			},
			"en": {
				"name": "Medi-Soleil clinic",
				"description": "Medi-Soleil clinic sector"
			},
		},
		"clinicIds":["76", "86"]
	},
	{
		"sectorId": 20,
		"language": {
			"fr": {
				"name": "Secteur Dix30",
				"description": "Secteur Dix30"
			},
			"en": {
				"name": "Dix30 sector",
				"description": "Dix30 sector"
			},
		},
		"clinicIds":["84", "88"]
	},
	{
		"sectorId": 21,
		"language": {
			"fr": {
				"name": "Secteur Dix30",
				"description": "Secteur Dix30"
			},
			"en": {
				"name": "Dix30 sector",
				"description": "Dix30 sector"
			},
		},
		"clinicIds":["88"]
	}
];

// Existing Sectors
var existingSectors = [
	{
		"sectorId": 15,
		"updates": {
			"clinicIds":["83", "87"]
		}
	},
	{
		"sectorId": 16,
		"updates": {
			"clinicIds":["75", "81", "89"]
		}
	}];


//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
};

//Inserts
print('--Installations--');
// Operations, update Installations for new clinics
installations.forEach(function(installation) {
	print('Updating Installation "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId }},
			{ $set: installation.updates }
		)
	);
});

print('--Clinics--');
newClinics.forEach(insertPlace);

// Operations, update existing clinics
existingClinics.forEach(function(clinic) {
	print('Updating Clinic "' + clinic.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: clinic.placeId }},
			{ $set: clinic.updates }
		)
	);
});


print('--Sectors--');
newSectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});

// Operations, update existing sectors
existingSectors.forEach(function(sector) {
	print('Updating Sector "' + sector.sectorId + '"');
	printjson(
		db.sectors.updateOne(
			{ sectorId: { $eq: sector.sectorId }},
			{ $set: sector.updates }
		)
	);
});