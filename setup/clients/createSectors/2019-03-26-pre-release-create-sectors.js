// Script to update installation and create new sectors.
// - adds sectors to places, type installation
// - create sectors.
//To run before the release

// Data
var sectors = [
	{
		"sectorId": 1,
		"language": {
			"fr": {
				"name": "Secteur HSCM",
				"description": "Secteur de l'Hôpital Sacré-Coeur de Montréal"
			},
			"en": {
				"name": "HSCM Sector",
				"description": "Sector of Hôpital Sacré-Coeur de Montréal"
			},
		},
		"clinicIds":["02", "03", "04"]
	},
	{
		"sectorId": 2,
		"language": {
			"fr": {
				"name": "Secteur Jean-Talon",
				"description": "Secteur de l'Hôpital Jean-Talon"
			},
			"en": {
				"name": "Jean-Talon Sector",
				"description": "Sector of Hôpital Jean-Talon"
			},
		},
		"clinicIds":["06", "07", "08"]
	},
	{
		"sectorId": 3,
		"language": {
			"fr": {
				"name": "Secteur Fleury",
				"description": "Secteur de l'Hôpital Fleury"
			},
			"en": {
				"name": "Fleury Sector",
				"description": "Sector of Hôpital Fleury"
			},
		},
		"clinicIds":["10", "11", "13"]
	},
	{
		"sectorId": 4,
		"language": {
			"fr": {
				"name": "Secteur Centre-ville",
				"description": "Secteur du Centre-ville - Secteur pour le CHUM"
			},
			"en": {
				"name": "Downtown Sector",
				"description": "Downtown Sector - Sector for CHUM"
			},
		},
		"clinicIds":["22", "23"]
	},
	{
		"sectorId": 5,
		"language": {
			"fr": {
				"name": "Secteur Nord de l'Ile",
				"description": "Nord de l'Ile - Secteur pour le CHUM"
			},
			"en": {
				"name": "North Island Sector",
				"description": "North Island Sector - Sector for CHUM"
			},
		},
		"clinicIds":["06", "11"]
	},
	{
		"sectorId": 6,
		"language": {
			"fr": {
				"name": "Secteur Ouest de l'Ile",
				"description": "Ouest de l'Ile - Secteur pour le CHUM"
			},
			"en": {
				"name": "West Island Sector",
				"description": "West Island Sector - Sector for CHUM"
			},
		},
		"clinicIds":["24", "25"]
	},
	{
		"sectorId": 7,
		"language": {
			"fr": {
				"name": "Cas de CNESST",
				"description": "Cas de CNESST"
			},
			"en": {
				"name": "CNESST Case",
				"description": "CNESST Case"
			},
		},
		"clinicIds":["41", "42", "43", "44"]
	}
];

var installations = [
	{
		placeId: '01',
		updates: {
			sectorIds: [ 1, 2, 3 ]
		}
	},
	{
		placeId: '05',
		updates: {
			sectorIds: [ 2, 1, 3 ]
		}
	},
	{
		placeId: '09',
		updates: {
			sectorIds: [ 3, 1, 2 ]
		}
	},
	{
		placeId: '21',
		updates: {
			sectorIds: [ 4, 5, 6, 7 ]
		}
	},
	{
		placeId: '31',
		updates: {
			sectorIds: [ ]
		}
	},
	{
		placeId: '32',
		updates: {
			sectorIds: [  ]
		}
	},
	{
		placeId: '40',
		updates: {
			sectorIds: [  ]
		}
	}
];

// Operations
installations.forEach(function(installation) {
	print('Updating place "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId }},
			{ $set: installation.updates }
		)
	);
});

sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});

