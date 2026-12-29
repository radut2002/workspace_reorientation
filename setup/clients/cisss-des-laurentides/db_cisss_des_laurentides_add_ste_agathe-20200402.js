load("../../utils/moment.js");

//Installations
const installations = [
	{
		"placeId": "53",
		"updates": {
			"childPlaces": [ "90", "91", "92" ],
			"sectorIds": [25, 26]
		}
	},
];

const clinics = [
	{
		"name": "Clinique du Grand Tremblant",
		"description": "Clinique du Grand Tremblant",
		"placeType": "clinic",
		"placeId": "90",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 540,
						"close": 990
					},
					"tue": {
						"open": 540,
						"close": 990
					},
					"wed": {
						"open": 540,
						"close": 990
					},
					"thu": {
						"open": 540,
						"close": 1260
					},
					"fri": {
						"open": 540,
						"close": 990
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
					"mon": [570, 630, 690, 750, 780, 810, 840, 870, 900, 930, 960],
					"tue": [570, 630, 690, 750, 780, 810, 840, 870, 900, 930, 960],
					"wed": [570, 630, 690, 750, 780, 810, 840, 870, 900, 930, 960],
					"thu": [570, 630, 690, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [570, 630, 690, 750, 780, 810, 840, 870, 900, 930, 960],
					"sat": [570, 630, 690, 750],
					"sun": [570, 630, 690, 750],
					"holiday": [570, 630, 690, 750]
				},
				"openSlotAgreementAmount": {
					"mon": 4,
					"tue": 4,
					"wed": 4,
					"thu": 4,
					"fri": 4,
					"sat": 4,
					"sun": 4,
					"holiday": 4
				}
			}
		],
		"address": "585 Rue Labelle, suite 201, Mont-Tremblant, Québec J8E 3H2",
		"formattedAddress": "585 Rue Labelle, suite 201, Mont-Tremblant, Québec J8E 3H2, Canada",
		"phone": "819-717-1551",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"53"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "Clinique 201",
		"description": "Clinique 201",
		"placeType": "clinic",
		"placeId": "91",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 480,
						"close": 960
					},
					"tue": {
						"open": 480,
						"close": 960
					},
					"wed": {
						"open": 480,
						"close": 1230
					},
					"thu": {
						"open": 480,
						"close": 1230
					},
					"fri": {
						"open": 480,
						"close": 960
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
                    "mon": [480, 510, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930],
					"tue": [480, 510, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930],
					"wed": [480, 510, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930],
					"sat": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"sun": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"holiday": [540, 570, 600, 630, 660, 690, 720, 750, 780]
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
			}
		],
		"address": "104 Rue Sainte-Agathe, Sainte-Agathe-des-Monts, Québec J8C 2K3",
		"formattedAddress": "104 Rue Sainte-Agathe, Sainte-Agathe-des-Monts, Québec J8C 2K3, Canada",
		"phone": "819-326-2020",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"53"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "Clinique médicale des Sommets",
		"description": "Clinique médicale des Sommets",
		"placeType": "clinic",
		"placeId": "92",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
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
                    "mon": [480, 510, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990],
					"fri": [480, 510, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990],
					"sat": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"sun": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"holiday": [540, 570, 600, 630, 660, 690, 720, 750, 780]
				},
				"openSlotAgreementAmount": {
					"mon": 6,
					"tue": 6,
					"wed": 6,
					"thu": 6,
					"fri": 6,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}
		],
		"address": "1070 Rue Principale Est, Sainte-Agathe-des-Monts, Québec J8C 1L6",
		"formattedAddress": "1070 Rue Principale Est, Sainte-Agathe-des-Monts, Québec J8C 1L6, Canada",
		"phone": "819-321-1212",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"53"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
];

//Sectors
// New Sectors
const newSectors = [
	{
		"sectorId": 25,
		"language": {
			"fr": {
				"name": "Secteur Ste-Agathe",
				"description": "Secteur Ste-Agathe"
			},
			"en": {
				"name": "Ste-Agathe Sector",
				"description": "Ste-Agathe Sector"
			},
		},
		"clinicIds": [ "91", "92" ],
		"supportPandemic": false
	},
	{
		"sectorId": 26,
		"language": {
			"fr": {
				"name": "Secteur Mont-Tremblant",
				"description": "Secteur Mont-Tremblant"
			},
			"en": {
				"name": "Mont-Tremblant Sector",
				"description": "Mont-Tremblant Sector"
			},
		},
		"clinicIds": [ "90" ],
		"supportPandemic": false
	}
];


//Small functions to insert with some output
const insertPlace = function (elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({ "placeId": elem.placeId }, elem, { upsert: true }));
}

const insertSector = function (elem) {
	print('Adding/Updating:' + elem.language.fr.name);
	printjson(db.sectors.replaceOne({ "sectorId": elem.sectorId }, elem, { upsert: true }));
}



print('--Installations--');
// Operations, update Installations for new clinics and new sector
installations.forEach(function (installation) {
	print('Updating Installation "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId } },
			{ $set: installation.updates }
		)
	);
});

print('--Clinics--');
clinics.forEach(insertPlace);

print('--Sectors--');
newSectors.forEach(insertSector);
