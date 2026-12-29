load("../../utils/moment.js");

//Installations
const installations = [
	{
		"placeId": "52",
		"updates": {
			"childPlaces": ["67", "68", "69"],
			"sectorIds": [24, 27]
		}
	},
];

const clinics = [
	{
		"name": "Clinique médicale St-Sauveur",
		"description": "Clinique médicale St-Sauveur",
		"placeType": "clinic",
		"placeId": "67",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 480,
						"close": 1230
					},
					"tue": {
						"open": 480,
						"close": 1230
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
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 540, 570, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sat": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"sun": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"holiday": [540, 570, 600, 630, 660, 690, 720, 750, 780]
				},
				"openSlotAgreementAmount": {
					"mon": 0,
					"tue": 13,
					"wed": 13,
					"thu": 6,
					"fri": 6,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}
		],
		"address": "70 Rue Principale, Saint-Sauveur, Québec J0R 1R6",
		"formattedAddress": "70 Rue Principale, Saint-Sauveur, Québec J0R 1R6 Canada",
		"phone": "450-227-8436",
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
			"52"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "Clinique familiale des Basses-Laurentides",
		"description": "Clinique familiale des Basses-Laurentides",
		"placeType": "clinic",
		"placeId": "68",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 480,
						"close": 1080
					},
					"tue": {
						"open": 480,
						"close": 1080
					},
					"wed": {
						"open": 480,
						"close": 1080
					},
					"thu": {
						"open": 480,
						"close": 1080
					},
					"fri": {
						"open": 480,
						"close": 1020
					},
					"sat": {
						"open": 480,
						"close": 480
					},
					"sun": {
						"open": 480,
						"close": 480
					},
					"holiday": {
						"open": 480,
						"close": 480
					}
				},
				"blockedHours": {
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 900, 930, 960, 990, 1020, 1050, 1080],
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 900, 930, 960, 990, 1020, 1050, 1080],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 900, 930, 960, 990, 1020, 1050, 1080],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 900, 930, 960, 990, 1020, 1050, 1080],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 900, 930, 960, 990, 1020, 1050, 1080],
					"sat": [],
					"sun": [],
					"holiday": []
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
		"name": "Clinique familiale des Basses-Laurentides",
		"address": "2100 Boulevard du Curé-Labelle, Saint-Jérôme, Québec J7Y 1S8",
		"formattedAddress": "2100 Boulevard du Curé-Labelle, Saint-Jérôme, Québec J7Y 1S8 Canada",
		"phone": "450-565-6493",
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
			"52"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "Clinique médicale Antoine-Labelle",
		"description": "Clinique médicale Antoine-Labelle",
		"placeType": "clinic",
		"placeId": "69",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo": new Date(8640000000000000),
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
						"open": 540,
						"close": 780
					},
					"sun": {
						"open": 540,
						"close": 780
					},
					"holiday": {
						"open": 480,
						"close": 480
					}
				},
				"blockedHours": {
					"mon": [480, 510, 570, 600, 630, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1020],
					"tue": [480, 510, 570, 600, 630, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1020],
					"wed": [480, 510, 570, 600, 630, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1020],
					"thu": [480, 510, 570, 600, 630, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1020],
					"fri": [480, 510, 570, 600, 630, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1020],
					"sat": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"sun": [540, 570, 600, 630, 660, 690, 720, 750, 780],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 3,
					"tue": 3,
					"wed": 3,
					"thu": 3,
					"fri": 3,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}],
		"address": "555 Boulevard Saint-Antoine, Saint-Jérôme, Québec J7Z 3B8",
		"formattedAddress": "5555 Boulevard Saint-Antoine, Saint-Jérôme, Québec J7Z 3B8 Canada",
		"phone": "450-438-1252",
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
			"52"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	}
];

//Sectors
// New Sectors
var newSectors = [
	{
		"sectorId": 24,
		"language": {
			"fr": {
				"name": "Secteur St-Jérôme",
				"description": "Secteur St-Jérôme"
			},
			"en": {
				"name": "St-Jérôme Sector",
				"description": "St-Jérôme Sector"
			},
		},
		"clinicIds": ["68", "69"],
		"supportPandemic": false
	},
	{
		"sectorId": 27,
		"language": {
			"fr": {
				"name": "Secteur St-Sauveur",
				"description": "Secteur St-Sauveur"
			},
			"en": {
				"name": "St-Sauveur Sector",
				"description": "St-Sauveur Sector"
			},
		},
		"clinicIds": ["67"],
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
