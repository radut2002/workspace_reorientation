load("../../utils/moment.js");

//Installations
const installations = [
	{
		"placeId": "21",
		"updates": {
			"childPlaces": [ "06", "11", "22", "23", "24", "25", "26", "27", "28", "29", "41", "42", "43", "44", "98" ]
		}
	},
];

const sectors = [
	{
		"sectorId": 4,
		"updates": {
			"clinicIds": ["22", "23", "98"]
		}
	}
];

const clinics = [
	{
        "name": "CMU du Quartier Latin",
		"description": "Clinique Médicale Urbaine du Quartier Latin",
		"placeType": "clinic",
		"placeId": "98",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({
					years: 2015,
					months: 6,
					days: 15,
					hours: 0,
					minutes: 0,
					seconds: 0,
					milliseconds: 0
				}).toDate(),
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
						"close": 1080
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
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050],
					"sat": [540, 570, 600, 630, 660, 690, 720, 750],
					"sun": [540, 570, 600, 630, 660, 690, 720, 750],
					"holiday": [540, 570, 600, 630, 660, 690, 720, 750]
				},
				"openSlotAgreementAmount": {
					"mon": 26,
					"tue": 26,
					"wed": 26,
					"thu": 26,
					"fri": 18,
					"sat": 8,
					"sun": 8,
					"holiday": 8
				}
			}
		],
		"address": "1733 Rue Berri, bureau 300, Montréal, Quebec H2L 4E9",
		"formattedAddress": "1733 Rue Berri, bureau 300, Montréal, Quebec H2L 4E9, Canada",
		"phone": "514-285-5500",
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
			"21"
		],
		"sisterClinics": [],
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	}
];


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

print('--existing sectors--');
// Operations, update sectors for new clinics
sectors.forEach(function (sector) {
	print('Updating Sector "' + sector.sectorId + '"');
	printjson(
		db.sectors.updateOne(
			{sectorId: {$eq: parseInt(sector.sectorId)}},
			{$set: sector.updates}
		)
	);
});

print('--Clinics--');
clinics.forEach(insertPlace);
