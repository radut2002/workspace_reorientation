//Script for places creation for angouleme client
load("../../utils/moment.js");
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "Europe/Paris";

// Data: Installation updates
const installations = [
	{
		placeId: '41',
		updates: {
			childPlaces: [
				"42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "60", "61"
			]				
		}
	}
];

//Clinics
var clinics = [
	{
		"name": "Garnaud 1",
		"description": "Garnaud",
		"placeType": "clinic",
		"placeId": "60",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
					"open": 420,
					"close": 420
				}
			},
			"blockedHours": {
				"mon":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"tue":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"wed":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"thu":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"fri":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"sat":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"sun":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"holiday":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260]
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
		}],
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "16 rempart de l’est, 1600 Angoulême",
		"formattedAddress": "16 rempart de l’est, 1600 Angoulême, France",
		"phone": "",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": ["61"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "Garnaud 2",
		"description": "Garnaud",
		"placeType": "clinic",
		"placeId": "61",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
					"open": 420,
					"close": 420
				}
			},
			"blockedHours": {
				"mon":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"tue":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"wed":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"thu":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"fri":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"sat":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"sun":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260],
				"holiday":  [420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260]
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
		}],
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "16 rempart de l’est, 1600 Angoulême",
		"formattedAddress": "16 rempart de l’est, 1600 Angoulême, France",
		"phone": "",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	}
];

// Data: New sectors.
const sectors = [
	{
		sectorId: 11,
		updates : {
			clinicIds: [ '58', '59', '60', '61' ]
		}				
	}
];

// Operations
// Utility function to upsert a place by its place ID.
const upsertPlace = function(place) {
	print('Upserting place "' + place.name + '" (' + place.placeId + ')');
	printjson(
		db.places.replaceOne({ placeId: place.placeId }, place, { upsert: true })
	);
};

// Operations: Insert new clinics.
print('-- Clinics --');
clinics.forEach(upsertPlace);

// Operations: Update sectors.
print('-- Sectors --');
sectors.forEach(function(sector) {
	print('Updating sector "' + sector.sectorId);
	printjson(
		db.sectors.updateOne(
			{ sectorId: sector.sectorId },
			{ $set: sector.updates }
		)
	);
});

// Operations: Update installations.
print('-- Installations --');
installations.forEach(function(installation) {
	print('Updating installation "' + installation.name + '" (' + installation.placeId + ')');
	printjson(
		db.places.updateOne(
			{ placeId: installation.placeId },
			{ $set: installation.updates }
		)
	);
});