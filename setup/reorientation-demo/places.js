var places = [{
	"placeId": "10",
	"placeType": "ciusss",
	"name": "CIUSSS de l'Est",
	"description": "CIUSSS de démo de l'Est",
	"parentPlaces": [],
	"childPlaces": ["11", "12", "13"],
	"locale": "fr",
	"sendEmail": false,
	"active": true,
	"registrable": false,
	"logoImage": "logo_CiusssNordDeIle.png",
	"hours": {},
	"holidays": [],
	"punctualClosures": [],
	"pathologies": "all",
	"__v": 0,
	"address": "3520 boul. Gouin Est, Montréal-Nord, H1H 4W4",
	"formattedAddress": "3520 Boulevard Gouin E, Montréal-Nord, QC H1H 4W4, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6498148, 45.5909934]
	}
},
	{
		"placeId": "11",
		"placeType": "hospital",
		"name": "Hopital A",
		"description": "Hopital de démo A",
		"parentPlaces": ["10"],
		"childPlaces": ["31", "32"],
		"active": true,
		"registrable": true,
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"pathologies": "all",
		"__v": 0,
		"address": "601 boul. Henri-Bourassa Est, Montréal, H2C 1E3",
		"formattedAddress": "601 Boul Henri-Bourassa E, Montréal, QC H2C 1E3, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.6679371, 45.5563305]
		},
		"sectorIds": [1, 2, 3]
	},
	{
		"placeId": "12",
		"placeType": "hospital",
		"name": "Hopital B",
		"description": "Hopital de démo B",
		"parentPlaces": ["10"],
		"childPlaces": ["33"],
		"active": true,
		"registrable": true,
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"pathologies": "all",
		"__v": 0,
		"address": "555 boul. Gouin Ouest, Montréal, H3L 3W3",
		"formattedAddress": "555 Boul Gouin O, Montréal, QC H3L 3W3, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.68752359999999, 45.5473608]
		},
		"sectorIds": [2, 1, 3]
	},
	{
		"placeId": "13",
		"placeType": "hospital",
		"name": "Hopital C",
		"description": "Hopital de démo C",
		"parentPlaces": ["10"],
		"childPlaces": ["34", "35"],
		"active": true,
		"registrable": true,
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"pathologies": "all",
		"__v": 0,
		"address": "5636 boul. Henri-Bourassa Est, Montréal-Nord, H1G 4J8",
		"formattedAddress": "5636 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 4J8, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.6197759, 45.6057458]
		},
		"sectorIds": [3, 1, 2]
	},
	{
		"placeId": "20",
		"placeType": "ciusss",
		"name": "CIUSSS de l'Ouest",
		"description": "CIUSSS de démo de l'Ouest",
		"parentPlaces": [],
		"childPlaces": ["21", "22"],
		"locale": "fr",
		"sendEmail": false,
		"active": true,
		"registrable": false,
		"logoImage": "logo_CiusssNordDeIle.png",
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"pathologies": "all",
		"__v": 0,
		"address": "850 rue Saint-Denis, Montréal, H2X 0A9",
		"formattedAddress": "850 Rue Saint-Denis, Montréal, QC H2X 0A9, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.55507759999999, 45.510503]
		}
	},
	{
		"placeId": "22",
		"placeType": "hospital",
		"name": "Hopital Z",
		"description": "Hopital de démo Z",
		"parentPlaces": ["20"],
		"childPlaces": ["36", "37"],
		"active": true,
		"registrable": true,
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"pathologies": "all",
		"__v": 0,
		"address": "150 rue Sainte-Catherine Ouest, Niveau 4, Tour Hyatt CP 65, Montreal, H2X 3Y2",
		"formattedAddress": "150 Rue Sainte-Catherine O, Niveau, 4, Tour Hyatt CP 65, Montreal, Quebec H2X 3Y2, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.564439, 45.5075108]
		},
		"sectorIds": [5, 4]
	},
	{
		"placeId": "21",
		"placeType": "hospital",
		"name": "Hopital Y",
		"description": "Hopital de démo Y",
		"parentPlaces": ["20"],
		"childPlaces": ["34", "35"],
		"active": true,
		"registrable": true,
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"pathologies": "all",
		"__v": 0,
		"address": "1055 rue Sanguinet, Montréal, H2X 3E4",
		"formattedAddress": "1055 Rue Sanguinet, Montréal, QC H2X 3E4, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.5581157, 45.5113722]
		},
		"sectorIds": [4, 5]
	},
	{
		"placeId": "31",
		"placeType": "clinic",
		"name": "Clinique 1",
		"description": "Clinique Médicale de démo 1",
		"parentPlaces": ["11"],
		"childPlaces": [],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [],
			"sat": [],
			"fri": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"thu": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"wed": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"tue": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"mon": [510, 570, 630, 690, 810, 930, 990, 1050, 1170]
		},
		"hours": {
			"sun": {
				"open": 480,
				"close": 960
			},
			"sat": {
				"open": 480,
				"close": 960
			},
			"fri": {
				"open": 480,
				"close": 1200
			},
			"thu": {
				"open": 480,
				"close": 1200
			},
			"wed": {
				"open": 480,
				"close": 1200
			},
			"tue": {
				"open": 480,
				"close": 1200
			},
			"mon": {
				"open": 480,
				"close": 1200
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "5651 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 2T4",
		"phone": "(581) 555-9001",
		"excludedPathologies": [],
		"ownPatientOnly": false,
		"__v": 0,
		"formattedAddress": "5651 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 2T4, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.626366, 45.6048959]
		}
	},
	{
		"placeId": "32",
		"placeType": "clinic",
		"name": "Clinique 2",
		"description": "Clinique Médicale de démo 2",
		"parentPlaces": ["11"],
		"childPlaces": [],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [],
			"sat": [],
			"fri": [570, 630, 690, 810, 930, 990, 1050],
			"thu": [570, 630, 690, 810, 930, 990, 1050],
			"wed": [570, 630, 690, 810, 930, 990, 1050],
			"tue": [570, 630, 690, 810, 930, 990, 1050],
			"mon": [570, 630, 690, 810, 930, 990, 1050]
		},
		"hours": {
			"sun": {
				"open": 540,
				"close": 900
			},
			"sat": {
				"open": 540,
				"close": 900
			},
			"fri": {
				"open": 510,
				"close": 1140
			},
			"thu": {
				"open": 510,
				"close": 1140
			},
			"wed": {
				"open": 510,
				"close": 1140
			},
			"tue": {
				"open": 510,
				"close": 1140
			},
			"mon": {
				"open": 510,
				"close": 1140
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "2171 Rue Fleury E, Montréal, QC H2B 1J9",
		"phone": "(581) 555-9001",
		"excludedPathologies": [],
		"ownPatientOnly": false,
		"__v": 0,
		"formattedAddress": "2171 Rue Fleury E, Montréal, QC H2B 1J9, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.650463, 45.5720445]
		}
	},
	{
		"placeId": "33",
		"placeType": "clinic",
		"name": "Clinique 3",
		"description": "Clinique Médicale de démo 3",
		"parentPlaces": ["12"],
		"childPlaces": [],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [],
			"sat": [],
			"fri": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"thu": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"wed": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"tue": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"mon": [510, 570, 630, 690, 810, 930, 990, 1050, 1170]
		},
		"hours": {
			"sun": {
				"open": 480,
				"close": 960
			},
			"sat": {
				"open": 480,
				"close": 960
			},
			"fri": {
				"open": 480,
				"close": 1200
			},
			"thu": {
				"open": 480,
				"close": 1200
			},
			"wed": {
				"open": 480,
				"close": 1200
			},
			"tue": {
				"open": 480,
				"close": 1200
			},
			"mon": {
				"open": 480,
				"close": 1200
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "6854 rue Viau, Montreal, QC H1T 2Z1",
		"formattedAddress": "6854 rue Viau, Montreal, QC H1T 2Z1, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.578653, 45.5729611]
		},
		"phone": "(581) 555-9001",
		"excludedPathologies": [{
			"pathologyId": 102,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2019-01-25T01:00:00.000Z"
		}, {
			"pathologyId": 104,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2019-01-25T01:00:00.000Z"
		}, {
			"pathologyId": 106,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2019-01-25T01:00:00.000Z"
		}, {
			"pathologyId": 107,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2019-01-25T01:00:00.000Z"
		}],
		"ownPatientOnly": false,
		"__v": 0
	},
	{
		"placeId": "34",
		"placeType": "clinic",
		"name": "Clinique 4",
		"description": "Clinique Médicale de démo 4",
		"parentPlaces": ["13", "21"],
		"childPlaces": [],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [],
			"sat": [],
			"fri": [570, 630, 690, 810, 930, 990, 1050],
			"thu": [570, 630, 690, 810, 930, 990, 1050],
			"wed": [570, 630, 690, 810, 930, 990, 1050],
			"tue": [570, 630, 690, 810, 930, 990, 1050],
			"mon": [570, 630, 690, 810, 930, 990, 1050]
		},
		"hours": {
			"sun": {
				"open": 540,
				"close": 900
			},
			"sat": {
				"open": 540,
				"close": 900
			},
			"fri": {
				"open": 510,
				"close": 1140
			},
			"thu": {
				"open": 510,
				"close": 1140
			},
			"wed": {
				"open": 510,
				"close": 1140
			},
			"tue": {
				"open": 510,
				"close": 1140
			},
			"mon": {
				"open": 510,
				"close": 1140
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "622 Rosemont Blvd, Montreal, Québec H2G 1S1",
		"formattedAddress": "622 Rosemont Blvd, Montreal, Québec H2G 1S1, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.597470, 45.5321201]
		},
		"phone": "(581) 555-9001",
		"excludedPathologies": [],
		"ownPatientOnly": false,
		"__v": 0
	},
	{
		"placeId": "35",
		"placeType": "clinic",
		"name": "Clinique 5",
		"description": "Clinique Médicale de démo 5",
		"parentPlaces": ["13", "21"],
		"childPlaces": [],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [],
			"sat": [],
			"fri": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"thu": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"wed": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"tue": [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
			"mon": [510, 570, 630, 690, 810, 930, 990, 1050, 1170]
		},
		"hours": {
			"sun": {
				"open": 480,
				"close": 960
			},
			"sat": {
				"open": 480,
				"close": 960
			},
			"fri": {
				"open": 480,
				"close": 1200
			},
			"thu": {
				"open": 480,
				"close": 1200
			},
			"wed": {
				"open": 480,
				"close": 1200
			},
			"tue": {
				"open": 480,
				"close": 1200
			},
			"mon": {
				"open": 480,
				"close": 1200
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "433 Boulevard St-Joseph Est, Montréal, Québec H1Y 2A2",
		"formattedAddress": "433 Boulevard St-Joseph Est, Montréal, Québec H1Y 2A2, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.587729, 45.5267524]
		},
		"phone": "(581) 555-9001",
		"excludedPathologies": [],
		"ownPatientOnly": false,
		"__v": 0
	},
	{
		"placeId": "36",
		"placeType": "clinic",
		"name": "Clinique 6",
		"description": "Clinique Médicale de démo 6",
		"parentPlaces": ["22"],
		"childPlaces": [],
		"sisterClinics": ["37"],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [570, 630, 690, 750, 810],
			"sat": [570, 630, 690, 750, 810],
			"fri": [570, 630, 690, 750, 810],
			"thu": [570, 630, 690, 750, 810],
			"wed": [570, 630, 690, 750, 810],
			"tue": [570, 630, 690, 750, 810],
			"mon": [570, 630, 690, 750, 810]
		},
		"hours": {
			"sun": {
				"open": 540,
				"close": 840
			},
			"sat": {
				"open": 540,
				"close": 840
			},
			"fri": {
				"open": 540,
				"close": 840
			},
			"thu": {
				"open": 540,
				"close": 840
			},
			"wed": {
				"open": 540,
				"close": 840
			},
			"tue": {
				"open": 540,
				"close": 840
			},
			"mon": {
				"open": 540,
				"close": 840
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "5925 Avenue Monkland, Montréal, Québec H4A 1G7",
		"formattedAddress": "5925 Avenue Monkland, Montréal, Québec H4A 1G7, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.626211, 45.4721185]
		},
		"phone": "(581) 555-9001",
		"excludedPathologies": [],
		"ownPatientOnly": false,
		"__v": 0
	},
	{
		"placeId": "37",
		"placeType": "clinic",
		"name": "Clinique 6 CNESST",
		"description": "Clinique Médicale de démo 6, CNESST",
		"parentPlaces": ["22"],
		"childPlaces": [],
		"sisterClinics": ["36"],
		"active": true,
		"registrable": true,
		"pathologies": "all",
		"blockedHours": {
			"sun": [600, 660, 720, 780],
			"sat": [600, 660, 720, 780],
			"fri": [600, 660, 720, 780],
			"thu": [600, 660, 720, 780],
			"wed": [600, 660, 720, 780],
			"tue": [600, 660, 720, 780],
			"mon": [600, 660, 720, 780]
		},
		"hours": {
			"sun": {
				"open": 570,
				"close": 810
			},
			"sat": {
				"open": 570,
				"close": 810
			},
			"fri": {
				"open": 570,
				"close": 810
			},
			"thu": {
				"open": 570,
				"close": 810
			},
			"wed": {
				"open": 570,
				"close": 810
			},
			"tue": {
				"open": 570,
				"close": 810
			},
			"mon": {
				"open": 570,
				"close": 810
			}
		},
		"holidays": [],
		"punctualClosures": [],
		"address": "5925 Avenue Monkland, Montréal, Québec H4A 1G7",
		"formattedAddress": "5925 Avenue Monkland, Montréal, Québec H4A 1G7, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.626211, 45.4721185]
		},
		"phone": "(581) 555-9001",
		"excludedPathologies": [],
		"ownPatientOnly": false,
		"csstPatientOnly": true,
		"__v": 0
	}
];

var insertElement = function (elem) {
	print('Adding/Updating: ' + elem.description);
	printjson(db.places.replaceOne({"placeId": elem.placeId}, elem, {upsert: true}));
};

//Inserts
print('--Places--');
places.forEach(insertElement);