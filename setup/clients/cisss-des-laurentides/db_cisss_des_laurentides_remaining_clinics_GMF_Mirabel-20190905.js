//Script for places creation for the cisss des Laurentides client

//Hospitals
var hospitals = [
	{
		"placeId": "51",
		"childPlaces": [ "57",  "58",  "59", "60", "61", "62", "63", "64"],
		"sectorIds": [ 9, 10, 11, 12, 13 ]
	}
];

//Clinics
var clinics = [
	{
		"name": "Clinique Cité Mirabel",
		"description": "Clinique médicale Cité Mirabel",
		"placeType": "clinic",
		"placeId": "64",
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
				"close": 1080
			},
			"sat": {
				"open": 480,
				"close": 840
			},
			"sun": {
				"open": 480,
				"close": 840
			},
			"holiday": {
				"open": 480,
				"close": 840
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"tue": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"wed": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"thu": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"fri": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],
			"sat": [ 480, 510, 540, 570, 600, 630, 660, 690, 750, 780, 810, 840 ],
			"sun": [ 480, 510, 540, 570, 600, 630, 660, 690, 750, 780, 810, 840 ],
			"holiday": [ 480, 510, 540, 570, 600, 630, 660, 690, 750, 780, 810, 840]
		},
		"openSlotAgreementAmount": {
			"mon": 2,
			"tue": 2,
			"wed": 2,
			"thu": 2,
			"fri": 2,
			"sat": 1,
			"sun": 1,
			"holiday": 1
		},
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2019-09-01T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": false,
		"address": "11800 rue de Chaumont suite 300, Mirabel, QC J7J 0T8",
		"formattedAddress": "11800 rue de Chaumont #300, Mirabel, QC J7J 0T8, Canada",
		"phone": "450-508-1012",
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
		"clinicIds":["57", "58"]
	},
	{
		"sectorId": 10,
		"language": {
			"fr": {
				"name": "Secteur Blainville/Mirabel",
				"description": "Secteur de l'Hôpital Saint-Eustache (Blainville/Mirabel)"
			},
			"en": {
				"name": "Blainville/Mirabel Sector",
				"description": "Sector of Hôpital Saint-Eustache (Blainville/Mirabel)"
			}
		},
		"clinicIds":["60", "64"]
	},
	{
		"sectorId": 11,
		"language": {
			"fr": {
				"name": "Secteur Bois-des-Filion",
				"description": "Secteur de l'Hôpital Saint-Eustache (Bois-des-Filion)"
			},
			"en": {
				"name": "Bois-des-Filion Sector",
				"description": "Sector of Hôpital Saint-Eustache (Bois-des-Filion)"
			},
		},
		"clinicIds":["59", "62"]
	},
	{
		"sectorId": 13,
		"language": {
			"fr": {
				"name": "Secteur Deux-Montagnes",
				"description": "Secteur de l'Hôpital Saint-Eustache (Secteur Deux-Montagnes)"
			},
			"en": {
				"name": "Deux-Montagnes Sector",
				"description": "Sector of Hôpital Saint-Eustache (Deux-Montagnes Sector)"
			}
		},
		"clinicIds":["63"]
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.updateOne({"placeId":  elem.placeId}, { $set: elem}, { upsert: true }));
}

print('--Instalations--');
hospitals.forEach(insertPlace);

print('--Clinics--');
clinics.forEach(insertPlace);

sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});