load("../../utils/moment.js");
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "America/Toronto";

//Installations
const installations = [
	{
		"placeId": "55",
		"updates": {
			"childPlaces": ["157"],
			"sectorIds": [39],
			"registrable": true,
			"active": true,
			"doctorRedirection": false
		}
	},
	{
		"placeId": "56",
		"updates": {
			"childPlaces": ["158", "159"],
			"sectorIds": [40],
			"registrable": true,
			"active": true,
			"doctorRedirection": false
		}
	}
]

const sectors = [
	{
		"sectorId": 39,
		"clinicIds": ["157"],
		"language": {
			"fr": {
				"name": "Secteur Rivière-Rouge",
				"description": "Secteur Rivière-Rouge"
			},
			"en": {
				"name": "Rivière-Rouge Sector",
				"description": "Rivière-Rouge Sector"
			}
		},
		"supportPandemic": false
	},
	{
		"sectorId": 40,
		"clinicIds": ["158", "159"],
		"language": {
			"fr": {
				"name": "Secteur Mont-Laurier",
				"description": "Secteur Mont-Laurier"
			},
			"en": {
				"name": "Mont-Laurier Sector",
				"description": "Mont-Laurier Sector"
			}
		},
		"supportPandemic": false
	}
]

const clinics = [
	{
		"name": "GMF de la Rouge",
		"description": "GMF de la Rouge",
		"placeType": "clinic",
		"placeId": "157",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(),// month 5 : june
				"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
						"close": 1230
					},
					"sat": {
						"open": 540,
						"close": 1230
					},
					"sun": {
						"open": 540,
						"close": 1230
					},
					"holiday": {
						"open": 540,
						"close": 1230
					}
				},
				"blockedHours": {
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sat": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sun": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"holiday": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230]
				},
				"openSlotAgreementAmount": {
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				},
				"patientLimit": {
					"mon": 0,
					"tue": 0,
					"wed": 0,
					"thu": 0,
					"fri": 0,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}
		],
		"address": "1525, Boulevard de L'Annonciation Nord, Rivière-Rouge, Quebec J0T 1T0",
		"formattedAddress": "1525, Boulevard de L'Annonciation Nord, Rivière-Rouge, Quebec J0T 1T0, Canada",
		"phone": "819-275-2118",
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
			"55"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "GMF de la Lièvre",
		"description": "GMF de la Lièvre",
		"placeType": "clinic",
		"placeId": "158",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(),// month 5 : june
				"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
						"close": 1230
					},
					"sat": {
						"open": 540,
						"close": 1230
					},
					"sun": {
						"open": 540,
						"close": 1230
					},
					"holiday": {
						"open": 540,
						"close": 1230
					}
				},
				"blockedHours": {
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sat": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sun": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"holiday": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230]
				},
				"openSlotAgreementAmount": {
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				},
				"patientLimit": {
					"mon": 0,
					"tue": 0,
					"wed": 0,
					"thu": 0,
					"fri": 0,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}
		],
		"address": "924, Boulevard Albiny-Paquette, Mont-Laurier, Quebec J9L 1L4",
		"formattedAddress": "924, Boulevard Albiny-Paquette, Mont-Laurier, Quebec J9L 1L4, Canada",
		"phone": "819-440-2345",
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
			"56"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "GMF-U des Hautes-Laurentides",
		"description": "GMF-U des Hautes-Laurentides",
		"placeType": "clinic",
		"placeId": "159",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(), // month 5 : june
				"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
						"close": 1230
					},
					"sat": {
						"open": 540,
						"close": 1230
					},
					"sun": {
						"open": 540,
						"close": 1230
					},
					"holiday": {
						"open": 540,
						"close": 1230
					}
				},
				"blockedHours": {
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sat": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sun": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"holiday": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230]
				},
				"openSlotAgreementAmount": {
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				},
				"patientLimit": {
					"mon": 0,
					"tue": 0,
					"wed": 0,
					"thu": 0,
					"fri": 0,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}
		],
		"address": "757, rue de la Madone, Mont-Laurier, Quebec J9L 1T3",
		"formattedAddress": "757, rue de la Madone, Mont-Laurier, Quebec J9L 1T3, Canada",
		"phone": "819-440-2348",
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
			"56"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	}
]

//Small functions to insert with some output
const insertSector = function (elem) {
	print('Adding/Updating:' + elem.sectorId);
	printjson(db.sectors.replaceOne({"sectorId": elem.sectorId}, elem, {upsert: true}));
}

//Small functions to insert with some output
const insertPlace = function (elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId": elem.placeId}, elem, {upsert: true}));
}

print('--Installations--');
// Operations, update Installations for new clinics and new sector
installations.forEach(function (installation) {
	print('Updating Installation "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{placeId: {$eq: installation.placeId}},
			{$set: installation.updates}
		)
	);
});

print('--Sectors--');
sectors.forEach(insertSector);
^
print('--Clinics--');
clinics.forEach(insertPlace);