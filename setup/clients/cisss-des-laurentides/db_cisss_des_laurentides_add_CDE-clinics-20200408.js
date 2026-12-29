load("../../utils/moment.js");

//Installations
const installations = [
	{
		"placeId": "51",
		"updates": {
			"childPlaces": [ "57", "58", "59", "60", "61", "62", "63", "64", "65", "66", "95" ],
			"sectorIds": [29, 9, 10, 11, 12, 13]
		}
	},
	{
		"placeId": "52",
		"updates": {
			"childPlaces": [ "67", "68", "69", "93", "94", "96" ],
			"sectorIds": [29, 28, 24, 27]
		}
	},
	{
		"placeId": "53",
		"updates": {
			"childPlaces": [ "90", "91", "92", "97" ],
			"sectorIds": [29, 25, 26]
		}
	},
];

const clinics = [
	{
		"name": "CDE Boisbriand",
		"description": "CDE Boisbriand",
		"placeType": "clinic",
		"placeId": "95",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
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
					"mon": [],
					"tue": [],
					"wed": [],
					"thu": [],
					"fri": [],
					"sat": [],
					"sun": [],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 23,
					"tue": 23,
					"wed": 23,
					"thu": 23,
					"fri": 23,
					"sat": 23,
					"sun": 23,
					"holiday": 23
				}
			}
		],
		"address": "4800 Rue Ambroise-Lafortune, Boisbriand, Québec J7H 1S6",
		"formattedAddress": "4800 Rue Ambroise-Lafortune, Boisbriand, Québec J7H 1S6, Canada",
		"phone": "",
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
			"51"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false
    },
    {
		"name": "GMF-U Lafontaine",
		"description": "GMF-U Lafontaine",
		"placeType": "clinic",
		"placeId": "96",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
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
					"mon": [],
					"tue": [],
					"wed": [],
					"thu": [],
					"fri": [],
					"sat": [],
					"sun": [],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 23,
					"tue": 23,
					"wed": 23,
					"thu": 23,
					"fri": 23,
					"sat": 23,
					"sun": 23,
					"holiday": 23
				}
			}
		],
		"address": "1000 Rue Labelle, Saint-Jérôme, Québec J7Z 5N6",
		"formattedAddress": "1000 Rue Labelle, Saint-Jérôme, Québec J7Z 5N6, Canada",
		"phone": "",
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
		"supportPandemic": true,
		"home": false
    },
    {
		"name": "CDE Ste-Agathe",
		"description": "CDE Ste-Agathe",
		"placeType": "clinic",
		"placeId": "97",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({ years: 2015, months: 6, days: 15, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).toDate(),
				"dateTo": new Date(8640000000000000),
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
					"mon": [],
					"tue": [],
					"wed": [],
					"thu": [],
					"fri": [],
					"sat": [],
					"sun": [],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 23,
					"tue": 23,
					"wed": 23,
					"thu": 23,
					"fri": 23,
					"sat": 23,
					"sun": 23,
					"holiday": 23
				}
			}
		],
		"address": "36 Rue Brissette, Ste-Agathe-des-Monts, Québec J8C 1T4",
		"formattedAddress": "36 Rue Brissette, Ste-Agathe-des-Monts, Québec J8C 1T4, Canada",
		"phone": "819-326-8911 #4100",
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
		"supportPandemic": true,
		"home": false
    }
];

//Sectors
var existingSectors = [
	{
		"sectorId": 12,
		"updates": {
			"language": {
				"fr": {
					"name": "Secteur St-Joseph-du-Lac",
					"description": "Secteur de l'Hôpital St-Eustache (Secteur St-Joseph-du-Lac)"
				},
				"en": {
					"name": "St-Joseph-du-Lac Sector",
					"description": "Sector of Hôpital St-Eustache (Secteur St-Joseph-du-Lac)"
				}
			}
		}
	}
]

// New Sectors
var newSectors = [
	{
		"sectorId": 29,
		"language": {
			"fr": {
				"name": "COVID-19 (Laur.)",
				"description": "COVID-19 (Laur.)"
			},
			"en": {
				"name": "COVID-19 (Laur.)",
				"description": "COVID-19 (Laur.)"
			},
		},
		"clinicIds":["95", "96", "97"],
		"supportPandemic" : true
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

print('--Sectors--');
// Operations, update Installations for new clinics and new sector
existingSectors.forEach(function (sector) {
	print('Updating Sectors "' + sector.sectorId + '"');
	printjson(
		db.sectors.updateOne(
			{ sectorId: { $eq: sector.sectorId } },
			{ $set: sector.updates }
		)
	);
});

print('--Clinics--');
clinics.forEach(insertPlace);

print('--Sectors--');
newSectors.forEach(insertSector);
