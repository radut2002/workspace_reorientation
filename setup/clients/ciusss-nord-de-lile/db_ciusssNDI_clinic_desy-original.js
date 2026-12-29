//Script for places creation for the CHUM client

//Clinics
var clinics = [
	{
		"name": "GMF Désy",
		"description": "GMF Désy - Sainte-Colette",
		"placeType": "clinic",
		"placeId": "13",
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
			}
		},
		"blockedHours": {
			"mon": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			],
			"tue": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			],
			"wed": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			],
			"thu": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			],
			"fri": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			],
			"sat": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			],
			"sun": [
				510,
				570,
				630,
				750,
				870,
				930,
				1050,
				1110,
				1170
			]
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"distance": 5.5,
		"travelTime": 15,
		"mapImage": "map_Desy.png",
		"logoImage": "",
		"address": "5636 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 2T2",
		"phone": "514-326-9060",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"09"
		]
	}
];

//Small function to insert with some output
var insertElement = function(elem) {
	print('Adding: ' + elem.name);
	printjson(db.places.insert(elem));
	//Insert or update?
	//printjson(db.places.replaceOne({"complaintId":  elem.palceId}, elem, { upsert: true }));
}
//Inserts

print('--Clinics--');
clinics.forEach(insertElement);