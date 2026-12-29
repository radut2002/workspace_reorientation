//Script for places creation for the cisss des Laurentides client

//Hospitals
var hospitals = [
	{
		"placeId": "51",
		"childPlaces": [ "57",  "58",  "59", "60", "61", "62", "63", "64", "65", "66"],       // Added the '66'
		"sectorIds": [ 9, 10, 11, 12, 13 ]
	}
];

//Clinics
var clinics = [
	{
		"name": "Clinique Médicale Blainville",
		"description": "Clinique Médicale Blainville",
		"placeType": "clinic",
		"placeId": "66",                                                                // New place ID for the clinic
		"hours": {
			"mon": {                // 8h00 to 20h00
				"open": 480,
				"close": 1200
			},
			"tue": {                // 8h00 to 20h00
				"open": 480,
				"close": 1200
			},
			"wed": {                // 8h00 to 20h00
				"open": 480,
				"close": 1200
			},
			"thu": {                // 8h00 to 20h00
				"open": 480,
				"close": 1200
			},
			"fri": {                // 8h00 to 18h00
				"open": 480,
				"close": 1080
			},
			"sat": {                // 9h00 to 16h00
				"open": 540,
				"close": 960
			},
			"sun": {                // 9h00 to 16h00
				"open": 540,
				"close": 960
			},
			"holiday": {
				"open": 540,
				"close": 960
			}
		},
		"blockedHours": {
			"mon": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],         // Blocked everything except 11h00 and 14h00
			"tue": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],         // Blocked everything except 11h00 and 14h00
			"wed": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],         // Blocked everything except 11h00 and 14h00
			"thu": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],         // Blocked everything except 11h00 and 14h00
			"fri": [ 480, 510, 540, 570, 600, 630, 690, 720, 750, 780, 810, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200 ],         // Blocked everything except 11h00 and 14h00
			"sat": [ 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],         // Blocked everything except 11h00
			"sun": [ 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],         // Blocked everything except 11h00
			"holiday": [ 540, 570, 600, 630, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ]      // Blocked everything except 11h00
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
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "519 rue Curé-Labelle, Blainville, QC J7C 2H6",
		"formattedAddress": "519 rue Curé-Labelle, Blainville, QC J7C 2H6, Canada",
		"phone": "450 430-2221",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"51"            // CH St-Eustache as the parent place
		],
		"sisterClinics": []
	}
];

var sectors = [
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
		"clinicIds":["60", "64", "66"]          // Added the new clinic
	},
];


//Small functions to insert with some output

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
