var sectors = [
	{
		"sectorId": 1,
		"language": {
			"fr": {
				"name": "Secteur Nord-Est",
				"description": "Secteur Nord-Est du CIUSSS de l'Est"
			},
			"en": {
				"name": "North-East Sector",
				"description": "Sector North-East of CIUSSS de l'Est"
			}
		},
		"clinicIds": ["31", "32"]
	},
	{
		"sectorId": 2,
		"language": {
			"fr": {
				"name": "Secteur Est",
				"description": "Secteur Est du CIUSSS de l'Est"
			},
			"en": {
				"name": "East Sector",
				"description": "Sector East of CIUSSS de l'Est"
			}
		},
		"clinicIds": ["33"]
	},
	{
		"sectorId": 3,
		"language": {
			"fr": {
				"name": "Secteur Centre",
				"description": "Secteur Centre du CIUSSS de l'Est"
			},
			"en": {
				"name": "Center Sector",
				"description": "Sector Center of CIUSSS de l'Est"
			}
		},
		"clinicIds": ["34", "35"]
	},
	{
		"sectorId": 4,
		"language": {
			"fr": {
				"name": "Secteur Centre",
				"description": "Secteur Centre du CIUSSS de l'Ouest"
			},
			"en": {
				"name": "Center Sector",
				"description": "Sector Center of CIUSSS de l'Ouest"
			}
		},
		"clinicIds": ["34", "35"]
	},
	{
		"sectorId": 5,
		"language": {
			"fr": {
				"name": "Secteur Ouest",
				"description": "Secteur Ouest du CIUSSS de l'Ouest"
			},
			"en": {
				"name": "West Sector",
				"description": "Sector West of CIUSSS de l'Ouest"
			}
		},
		"clinicIds": ["36", "37"]
	}
];


var insertElement = function (elem) {
	print('Adding/Updating: ' + elem.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId": elem.sectorId}, elem, {upsert: true}));
};

//Inserts
print('--Sectors--');
sectors.forEach(insertElement);