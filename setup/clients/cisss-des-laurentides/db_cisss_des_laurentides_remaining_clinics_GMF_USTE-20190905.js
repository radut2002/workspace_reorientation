//Script for places creation for the cisss des Laurentides client

//Hospitals
var hospitals = [
	{
		"placeId": "51",
		"childPlaces": [ "57",  "58",  "59", "60", "61", "62", "63", "64", "65"]
	}
];

//Clinics
var clinics = [
	{
		"name": "GMF-U St-Eustache",
		"description": "L'unité de médecine familiale Saint-Eustache",
		"placeType": "clinic",
		"placeId": "65",
		"hours": {
			"mon": {
				"open": 480,
				"close": 960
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
				"close": 960
			},
			"fri": {
				"open": 480,
				"close": 1200
			},
			"sat": {
				"open": 360,
				"close": 360
			},
			"sun": {
				"open": 360,
				"close": 360
			},
			"holiday": {
				"open": 480,
				"close": 960
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 930, 960 ],
			"tue": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 930, 960 ],
			"fri": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"sat": [],
			"sun": [],
			"holiday": [ 480, 510, 540, 570, 600, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ]
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 3,
			"wed": 1,
			"thu": 2,
			"fri": 2,
			"sat": 0,
			"sun": 0,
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
			}
		],
		"registrable": false,
		"active": false,
		"address": "57 Boulevard Industriel bureau 2200, Saint-Eustache, QC J7R 5B9",
		"formattedAddress": "57 Boulevard Industriel bureau 2200, Saint-Eustache, QC J7R 5B9, Canada",
		"phone": "450-491-6001",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"
		],
		"sisterClinics": []
	}
];

var sectors = [
	{
		"sectorId": 9,
		"language": {
			"fr": {
				"name": "Secteur St-Eustache",
				"description": "Secteur de l'Hôpital Saint-Eustache"
			},
			"en": {
				"name": "St-Eustache Sector",
				"description": "Sector of Hôpital Saint-Eustache"
			}
		},
		"clinicIds":["57", "58", "65"]
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.updateOne({"placeId":  elem.placeId}, {$set: elem}, { upsert: true }));
}

print('--Instalations--');
hospitals.forEach(insertPlace);

print('--Clinics--');
clinics.forEach(insertPlace);

sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});