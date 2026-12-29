// Clinics
var clinics = [
	{
		"name": "GMF Medico Mont-Royal",
		"description": "Medico Centre Mont-Royal",
		"placeType": "clinic",
		"placeId": "26",
		"hours": {
			"mon": { "open": 510, "close": 1350 },
			"tue": { "open": 510, "close": 1350 },
			"wed": { "open": 510, "close": 1350 },
			"thu": { "open": 510, "close": 1350 },
			"fri": { "open": 510, "close": 1350 },
			"sat": { "open": 600, "close": 1080 },
			"sun": { "open": 600, "close": 1080 }
		},
		"blockedHours": {
			"mon": [ 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350 ],
			"tue": [ 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350 ],
			"wed": [ 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350 ],
			"thu": [ 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350 ],
			"fri": [ 510, 540, 570, 630, 690, 750, 810, 870, 930, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350 ],
			"sat": [ 600, 630, 690, 750, 810, 870, 930, 960, 990, 1020, 1050, 1080 ],
			"sun": [ 600, 630, 690, 750, 810, 870, 930, 960, 990, 1020, 1050, 1080 ]
		},
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"address": "4689 Avenue Papineau, Montréal, QC H2H 1V4",
		"formattedAddress":"4689 Avenue Papineau, Montreal, QC H2H 1V4, Canada",
		"phone": "514-521-5555",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"21"
		],
		"licenseType": "full"
	}
];
var installations = [
	{
		placeId: '21',
		updates: {
			childPlaces: [ "06", "11", "22", "23", "24", "25", "26", "41", "42", "43", "44" ],
			sectorIds: [ 4, 5, 6, 8, 7 ]
		}
	}
];
var sectors = [
	{
		"sectorId": 8,
		"language": {
			"fr": {
				"name": "Secteur Plateau Mont-Royal",
				"description": "Plateau Mont-Royal - Secteur pour le CHUM"
			},
			"en": {
				"name": "Plateau Mont-Royal Sector",
				"description": "Plateau Mont-Royal - Sector for CHUM"
			},
		},
		"clinicIds":["26"]
	}
];
// Operations, add new clinic to new sector 8
sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});

// Operations, add new clinic to sector 5
installations.forEach(function(installation) {
	print('Updating sector "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId }},
			{ $set: installation.updates }
		)
	);
});

//Small function to insert with some output
var insertElement = function(elem) {
	print('Adding: ' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
}

print('--Clinics--');
clinics.forEach(insertElement);
