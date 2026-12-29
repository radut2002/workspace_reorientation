load("../../utils/moment.js");

//Installations
const installations = [
	{
		"placeId": "111",
		"updates": {
			"sectorIds": [38, 37]
		}
	},
	{
		"placeId": "112",
		"updates": {
			"sectorIds": [38, 34, 35]
		}
	},
	{
		"placeId": "113",
		"updates": {
			"childPlaces": [ "115", "116", "117", "118", "119", "121", "122", "154", "155" ],
			"sectorIds": [38, 33, 35, 36]
		}
	}
];

const clinics = [
	{
		"name": "CDÉ ODI (Adulte)",
		"description": "CDÉ Ouest-de-l'Île (Adulte)",
		"placeType": "clinic",
		"placeId": "154",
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
		"address": "151 Place Frontenac, Pointe-Claire, Québec H9R 4Z7",
		"formattedAddress": "151 Place Frontenac, Pointe-Claire, Québec H9R 4Z7, Canada",
		"phone": "",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
		],
		"sisterClinics": [ '155' ],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": true,
		"home": false
	},
	{
		"name": "CDÉ ODI (Péd.)",
		"description": "CDÉ Ouest-de-l'Île (Pédiatrique)",
		"placeType": "clinic",
		"placeId": "155",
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
		"address": "151 Place Frontenac, Pointe-Claire, Québec H9R 4Z7",
		"formattedAddress": "151 Place Frontenac, Pointe-Claire, Québec H9R 4Z7, Canada",
		"phone": "",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false
	}
];

// New Sectors
var newSectors = [
	{
		"sectorId": 38,
		"language": {
			"fr": {
				"name": "CDÉ Ouest de l’île",
				"description": "CDÉ Ouest de l’île"
			},
			"en": {
				"name": "CDE West Island",
				"description": "CDE West Island"
			}
	},
		"clinicIds":["154", "155"],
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
installations.forEach(function (item) {
	print('Updating Installation "' + item.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: item.placeId } },
			{ $set: item.updates }
		)
	);
});




print('--Clinics--');
clinics.forEach(insertPlace);

print('--Sectors--');
newSectors.forEach(insertSector);