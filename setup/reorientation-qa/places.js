var places = [
{
	"name": "HSCM",
	"description": "Hôpital Sacré-Coeur de Montréal",
	"placeType": "hospital",
	"placeId": "01",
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
			"close": 1320
		},
		"thu": {
			"open": 480,
			"close": 1320
		},
		"wed": {
			"open": 480,
			"close": 1320
		},
		"tue": {
			"open": 480,
			"close": 1320
		},
		"mon": {
			"open": 480,
			"close": 1320
		}
	},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": ["02", "03", "04"],
	"parentPlaces": ["12"],
	"registrable": true,
	"active": true,
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"address": "5400 boul. Gouin Ouest, Montréal, H4J 1C4",
	"formattedAddress": "5400 Boul Gouin O, Montréal, QC H4J 1C4, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.7141048, 45.5325192]
	},
	"sectorIds": [1, 2, 3],
},
{
	"name": "CH Jean-Talon",
	"description": "Hôpital Jean-Talon",
	"placeType": "hospital",
	"placeId": "05",
	"punctualClosures": [],
	"holidays": [],
	"hours": {
		"sun": {
			"open": 480,
			"close": 960
		},
		"sat": {
			"open": 540,
			"close": 1020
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
	"__v": 0,
	"childPlaces": ["06", "07", "08"],
	"parentPlaces": ["12"],
	"registrable": true,
	"active": true,
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"address": "1385 rue Jean-Talon Est, Montréal, H2E 1R9",
	"formattedAddress": "1385 Rue Jean-Talon Est, Montréal, QC H2E 1R9, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.60934259999999, 45.5458738]
	},
	"sectorIds": [2, 1, 3]
},
{
	"name": "CH Fleury",
	"description": "Hôpital Fleury",
	"placeType": "hospital",
	"placeId": "09",
	"punctualClosures": [],
	"holidays": [],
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
			"open": 420,
			"close": 1200
		},
		"thu": {
			"open": 420,
			"close": 1200
		},
		"wed": {
			"open": 420,
			"close": 1200
		},
		"tue": {
			"open": 420,
			"close": 1200
		},
		"mon": {
			"open": 420,
			"close": 1200
		}
	},
	"__v": 0,
	"childPlaces": ["10", "11", "13"],
	"parentPlaces": ["12"],
	"registrable": true,
	"active": true,
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"address": "2180 rue Fleury Est, Montréal, H2B 1K3",
	"formattedAddress": "2180 Rue Fleury E, Montréal, QC H2B 1K3, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6501771, 45.57214889999999]
	},
	"sectorIds": [3, 1, 2]
},
{
	"name": "Clinique Salaberry",
	"description": "Clinique d'urgence Salaberry",
	"placeType": "clinic",
	"placeId": "02",
	"blockedHours": {
		"sun": [360],
		"sat": [360],
		"fri": [510, 930, 990],
		"thu": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230],
		"wed": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230],
		"tue": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230],
		"mon": [510, 630, 690, 810, 870, 930, 990, 1050, 1110, 1170, 1230]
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
			"open": 540,
			"close": 1080
		},
		"thu": {
			"open": 540,
			"close": 1320
		},
		"wed": {
			"open": 540,
			"close": 1320
		},
		"tue": {
			"open": 540,
			"close": 1320
		},
		"mon": {
			"open": 540,
			"close": 1320
		}
	},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["01"],
	"registrable": true,
	"active": false,
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": []
},
{
	"name": "Clinique Saint-Laurent",
	"description": "Clinique d'urgence Saint-Laurent",
	"placeType": "clinic",
	"placeId": "03",
	"blockedHours": {
		"sun": [360],
		"sat": [360],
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
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["01"],
	"registrable": true,
	"active": true,
	"address": "1605 boul. Marcel-Laurin bureau 200, Saint-Laurent, H4R 0B7",
	"phone": "514-747-2555",
	"excludedPathologies": [{
		"pathologyId": 504,
		"active": true,
		"blocId": 6,
		"effectiveDate": "2018-10-16T04:00:00.000Z"
	}],
	"ownPatientOnly": true,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"formattedAddress": "1605 Boulevard Marcel-Laurin bureau 200, Saint-Laurent, QC H4R 0B7, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6963493, 45.5161755]
	}
},
{
	"name": "Clinique Le Plein Ciel",
	"description": "Centre Médical Le Plein Ciel",
	"placeType": "clinic",
	"placeId": "04",
	"blockedHours": {
		"sun": [360],
		"sat": [360],
		"fri": [510, 570, 450, 690, 810, 930, 990, 1050],
		"thu": [510, 570, 450, 690, 810, 930, 990, 1050],
		"wed": [510, 570, 450, 690, 810, 930, 990, 1050],
		"tue": [510, 570, 450, 690, 810, 930, 990, 1050],
		"mon": [510, 570, 450, 690, 810, 930, 990, 1050]
	},
	"hours": {
		"sun": {
			"open": 540,
			"close": 1020
		},
		"sat": {
			"open": 540,
			"close": 1020
		},
		"fri": {
			"open": 420,
			"close": 1140
		},
		"thu": {
			"open": 420,
			"close": 1140
		},
		"wed": {
			"open": 420,
			"close": 1140
		},
		"tue": {
			"open": 420,
			"close": 1140
		},
		"mon": {
			"open": 420,
			"close": 1140
		}
	},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["01"],
	"registrable": true,
	"active": true,
	"address": "475 boul. de la Côte-Vertu, Saint-Laurent, H4L 1X7",
	"phone": "514-337-3171",
	"excludedPathologies": [],
	"ownPatientOnly": true,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"formattedAddress": "475 Boulevard de la Côte-Vertu, Saint-Laurent, QC, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6715353, 45.524776]
	}
},
{
	"name": "Clinique Forcemedic (J-T)",
	"description": "Clinique Forcemedic (Jean-Talon)",
	"placeType": "clinic",
	"placeId": "06",
	"blockedHours": {
		"sun": [570, 630, 690, 990, 1050, 1110],
		"sat": [570, 630, 690, 990, 1050, 1110],
		"fri": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"thu": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"wed": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"tue": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"mon": [360, 510, 570, 630, 690, 810, 990, 1050, 1110]
	},
	"hours": {
		"sun": {
			"open": 540,
			"close": 1200
		},
		"sat": {
			"open": 540,
			"close": 1200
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
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["05", "21"],
	"registrable": true,
	"active": true,
	"address": "1021 rue Jean-Talon Est, Montréal, H2R 1V6",
	"phone": "514-787-1818",
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": ["41"],
	"formattedAddress": "1021 Rue Jean-Talon Est, Montréal, QC H2R 1V6, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.61253669999999, 45.5424179]
	}
},
{
	"name": "Clinique Coeur de l'Île",
	"description": "Polyclinique Coeur de l'Île",
	"placeType": "clinic",
	"placeId": "07",
	"blockedHours": {
		"sun": [360, 480, 510],
		"sat": [360, 480, 510],
		"fri": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"thu": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"wed": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"tue": [360, 510, 570, 630, 690, 810, 990, 1050, 1110],
		"mon": [360, 510, 570, 630, 690, 810, 990, 1050, 1110]
	},
	"hours": {
		"sun": {
			"open": 480,
			"close": 1020
		},
		"sat": {
			"open": 480,
			"close": 1020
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
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["05"],
	"registrable": true,
	"active": true,
	"address": "529 rue Jarry Est bureau 101, Montréal, H2P 1V4",
	"phone": "514-277-4111",
	"excludedPathologies": [
		{
			"pathologyId": 504,
			"active": true,
			"blocId": 6,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		}
	],
	"ownPatientOnly": true,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"formattedAddress": "529 Rue Jarry E bureau 101, Montréal, QC H2P 1V4, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6288418, 45.5435667]
	}
},
{
	"name": "GMF-R Cité Médical Villeray",
	"description": "GMF-R Cité Médical Villeray",
	"placeType": "clinic",
	"placeId": "08",
	"blockedHours": {
		"sun": [360],
		"sat": [360],
		"fri": [360, 510, 570, 630, 690, 990, 1050, 1110],
		"thu": [360, 510, 570, 630, 690, 990, 1050, 1110],
		"wed": [360, 510, 570, 630, 690, 990, 1050, 1110],
		"tue": [360, 510, 570, 630, 690, 990, 1050, 1110],
		"mon": [360, 510, 570, 630, 690, 990, 1050, 1110]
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
			"close": 1140
		},
		"thu": {
			"open": 480,
			"close": 1140
		},
		"wed": {
			"open": 480,
			"close": 1140
		},
		"tue": {
			"open": 480,
			"close": 1140
		},
		"mon": {
			"open": 480,
			"close": 1140
		}
	},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["05"],
	"registrable": true,
	"active": true,
	"address": "8560 rue St-Hubert, Montréal, H2P 1Z7",
	"phone": "514-722-0000",
	"excludedPathologies": [
		{
			"pathologyId": 102,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 104,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 106,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 107,
			"active": true,
			"blocId": 1,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 303,
			"active": true,
			"blocId": 2,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 602,
			"active": true,
			"blocId": 3,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 1101,
			"active": true,
			"blocId": 3,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 701,
			"active": true,
			"blocId": 4,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 702,
			"active": true,
			"blocId": 4,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
			"pathologyId": 805,
			"active": true,
			"blocId": 5,
			"effectiveDate": "2018-10-16T04:00:00.000Z"
		},
		{
		"pathologyId": 504,
		"active": true,
		"blocId": 6,
		"effectiveDate": "2018-10-16T04:00:00.000Z"
	}],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"formattedAddress": "8560 Rue St-Hubert, Montréal, QC H2P 1Z7, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.634117, 45.5485042]
	}
},
{
	"name": "Clinique Gouin",
	"description": "GMF Ahuntsic (Clinique medicale Gouin)",
	"placeType": "clinic",
	"placeId": "10",
	"blockedHours": {
		"sun": [360],
		"sat": [360],
		"fri": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
		"thu": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
		"wed": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
		"tue": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110],
		"mon": [360, 510, 570, 630, 690, 720, 750, 810, 870, 930, 990, 1050, 1110]
	},
	"hours": {
		"sun": {
			"open": 360,
			"close": 360
		},
		"sat": {
			"open": 360,
			"close": 360
		},
		"fri": {
			"open": 360,
			"close": 360
		},
		"thu": {
			"open": 360,
			"close": 360
		},
		"wed": {
			"open": 360,
			"close": 360
		},
		"tue": {
			"open": 360,
			"close": 360
		},
		"mon": {
			"open": 360,
			"close": 360
		}
	},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["09"],
	"registrable": true,
	"active": false,
	"address": "3520 boul. Gouin Est, Montréal-Nord, H1H 4W4",
	"phone": "514-903-9995",
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"formattedAddress": "3520 Boulevard Gouin E, Montréal-Nord, QC H1H 4W4, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6498148, 45.5909934]
	}
},
{
	"name": "Clinique Forcemedic (H-B)",
	"description": "Clinique Forcemedic (Henri-Bourassa)",
	"placeType": "clinic",
	"placeId": "11",
	"blockedHours": {
		"sun": [360],
		"sat": [360],
		"fri": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
		"thu": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
		"wed": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
		"tue": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110],
		"mon": [360, 510, 570, 630, 690, 750, 810, 870, 930, 990, 1050, 1110]
	},
	"hours": {
		"sun": {
			"open": 360,
			"close": 360
		},
		"sat": {
			"open": 360,
			"close": 360
		},
		"fri": {
			"open": 480,
			"close": 960
		},
		"thu": {
			"open": 480,
			"close": 960
		},
		"wed": {
			"open": 480,
			"close": 1200
		},
		"tue": {
			"open": 480,
			"close": 960
		},
		"mon": {
			"open": 720,
			"close": 1200
		}
	},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["09", "21"],
	"registrable": true,
	"active": true,
	"address": "601 boul. Henri-Bourassa Est, Montréal, H2C 1E3",
	"phone": "514-787-1818",
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": ["42"],
	"formattedAddress": "601 Boul Henri-Bourassa E, Montréal, QC H2C 1E3, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6679371, 45.5563305]
	}
},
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
		"mon": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
		"tue": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
		"wed": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
		"thu": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
		"fri": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
		"sat": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170],
		"sun": [510, 570, 630, 750, 870, 930, 1050, 1110, 1170]
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": true,
	"active": true,
	"logoImage": "",
	"address": "5636 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 2T2",
	"phone": "514-326-9060",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [],
	"parentPlaces": ["09"]
},
{
	"name": "CIUSSS Nord-de-l'Île-de-Montréal",
	"description": "CIUSSS du Nord-de-l'Île-de-Montréal",
	"placeType": "ciusss",
	"placeId": "12",
	"hours": {},
	"holidays": [],
	"punctualClosures": [],
	"__v": 0,
	"childPlaces": ["01", "05", "09"],
	"parentPlaces": [],
	"registrable": false,
	"active": true,
	"logoImage": "logo_CiusssNordDeIle.png",
	"excludedPathologies": [],
	"sendEmail": false,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"sisterClinics": [],
	"locale": "en",
	"address": "555 boul. Gouin Ouest, Montréal, H3L 3W3",
	"formattedAddress": "555 Boul Gouin O, Montréal, QC H3L 3W3, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.68752359999999, 45.5473608]
	},
	"licenseType":"full"
},
{
	"name": "CHUM",
	"description": "Centre hospitalier de l'université de Montréal",
	"placeType": "ciusss",
	"placeId": "20",
	"hours": {},
	"blockedHours": {},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": false,
	"active": true,
	"logoImage": "logo_CHUM.png",
	"address": "1000, rue St-Denis, Montréal, Québec, H2X 0C1",
	"phone": "514-890-8000",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": ["21"],
	"parentPlaces": [],
	"sisterClinics": [],
	"locale": "fr",
	"licenseType":"full"
},
{
	"name": "CHUM (urgence)",
	"description": "Urgence du centre hospitalier de l'université de Montréal",
	"placeType": "hospital",
	"placeId": "21",
	"hours": {},
	"blockedHours": {},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": true,
	"active": true,
	"logoImage": "",
	"address": "1055 rue Sanguinet, Montréal, H2X 3E4",
	"phone": "514-890-8000",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": ["22", "23", "06", "11", "24" ,"25", "41", "42", "43", "44"],
	"parentPlaces": ["20"],
	"sisterClinics": [],
	"sectorIds": [4, 5, 6, 7]
},
{
	"name": "En route - Desjardins",
	"description": "Clinique médicale en route - Complexe Desjardins",
	"placeType": "clinic",
	"placeId": "22",
	"hours": {
		"mon": {
			"open": 450,
			"close": 1200
		},
		"tue": {
			"open": 450,
			"close": 1200
		},
		"wed": {
			"open": 450,
			"close": 1200
		},
		"thu": {
			"open": 450,
			"close": 1200
		},
		"fri": {
			"open": 450,
			"close": 1080
		},
		"sat": {
			"open": 480,
			"close": 960
		},
		"sun": {
			"open": 480,
			"close": 960
		}
	},
	"blockedHours": {
		"mon": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"tue": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"wed": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"thu": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"fri": [480, 540, 600, 630, 690, 720, 780, 810, 870, 900, 930, 990, 1050],
		"sat": [510, 570, 630, 690, 750, 810, 870, 930],
		"sun": [510, 570, 630, 690, 750, 810, 870, 930]
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": false,
	"active": false,
	"logoImage": "",
	"address": "150 Ste-Catherine O., Tour Hyatt niv. 4, CP65, Montréal, QC H5B 1B2",
	"phone": "514-312-7777",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"sisterClinics": []
},
{
	"name": "En route - Griffintown",
	"description": "Clinique médicale en route - Griffintown",
	"placeType": "clinic",
	"placeId": "23",
	"hours": {
		"mon": {
			"open": 450,
			"close": 1200
		},
		"tue": {
			"open": 450,
			"close": 1200
		},
		"wed": {
			"open": 450,
			"close": 1200
		},
		"thu": {
			"open": 450,
			"close": 1200
		},
		"fri": {
			"open": 450,
			"close": 1080
		},
		"sat": {
			"open": 480,
			"close": 960
		},
		"sun": {
			"open": 480,
			"close": 960
		}
	},
	"blockedHours": {
		"mon": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"tue": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"wed": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"thu": [480, 540, 570, 600, 660, 690, 720, 780, 810, 870, 900, 930, 990, 1020, 1050, 1110, 1170],
		"fri": [480, 540, 600, 630, 690, 720, 780, 810, 870, 900, 930, 990, 1050],
		"sat": [510, 570, 630, 690, 750, 810, 870, 930],
		"sun": [510, 570, 630, 690, 750, 810, 870, 930]
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": false,
	"active": false,
	"logoImage": "",
	"address": "1000 rue Wellington, #201, Montréal, QC H3C 1V4",
	"phone": "514-316-5454",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"sisterClinics": []
},
{
	"name": "Clinique Forcemedic (Westminster)",
	"description": "Clinique Forcemedic (Westminster)",
	"placeType": "clinic",
	"placeId": "24",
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
		"mon": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
		"tue": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
		"wed": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
		"thu": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
		"fri": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
		"sat": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170],
		"sun": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 900, 930, 960, 990, 1050, 1080, 1110, 1140, 1170]
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": true,
	"active": true,
	"logoImage": "",
	"address": "1 Ave Westminster N., Montréal-Ouest, QC H4X 1Y8",
	"phone": "514-787-1818",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"sisterClinics": ["43"]
},
{
	"name": "Clinique Forcemedic (Lasalle)",
	"description": "Clinique Forcemedic (Lasalle)",
	"placeType": "clinic",
	"placeId": "25",
	"hours": {
		"mon": {
			"open": 480,
			"close": 1020
		},
		"tue": {
			"open": 480,
			"close": 1020
		},
		"wed": {
			"open": 480,
			"close": 1020
		},
		"thu": {
			"open": 480,
			"close": 1020
		},
		"fri": {
			"open": 480,
			"close": 1020
		},
		"sat": {
			"open": 360,
			"close": 360
		},
		"sun": {
			"open": 360,
			"close": 360
		}
	},
	"blockedHours": {
		"mon": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
		"tue": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
		"wed": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
		"thu": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
		"fri": [480, 510, 570, 600, 630, 660, 690, 720, 750, 810, 840, 870, 930, 960, 990],
		"sat": [],
		"sun": []
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": true,
	"active": true,
	"logoImage": "",
	"address": "2229 Ave. Dollard, 2e étage, Lasalle, QC H8N 1S2",
	"phone": "514-787-1818",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"sisterClinics": ["44"]
},
{
	"name": "FM Jean-Talon CNESST",
	"description": "Clinique Forcemedic (Jean-Talon) CNESST",
	"placeType": "clinic",
	"placeId": "41",
	"punctualClosures": [],
	"holidays": [],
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
		"mon": [],
		"tue": [],
		"wed": [],
		"thu": [],
		"fri": [],
		"sat": [],
		"sun": []
	},
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"registrable": false,
	"active": true,
	"address": "1021 rue Jean-Talon Est, Montréal, H2R 1V6",
	"phone": "514-787-1818",
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": true,
	"sisterClinics": [],
	"formattedAddress": "1021 Rue Jean-Talon Est, Montréal, QC H2R 1V6, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.61253669999999, 45.5424179]
	}
},
{
	"name": "FM Henri-Bourassa CNESST",
	"description": "Clinique Forcemedic (Henri-Bourassa) CNESST",
	"placeType": "clinic",
	"placeId": "42",
	"punctualClosures": [],
	"holidays": [],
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
			"close": 960
		},
		"fri": {
			"open": 480,
			"close": 960
		},
		"sat": {
			"open": 480,
			"close": 960
		},
		"sun": {
			"open": 360,
			"close": 360
		}
	},
	"blockedHours": {
		"mon": [],
		"tue": [],
		"wed": [],
		"thu": [],
		"fri": [],
		"sat": [],
		"sun": []
	},
	"__v": 0,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"registrable": false,
	"active": true,
	"address": "601 boul. Henri-Bourassa Est, Montréal, H2C 1E3",
	"phone": "514-787-1818",
	"excludedPathologies": [],
	"ownPatientOnly": false,
	"csstPatientOnly": true,
	"sisterClinics": [],
	"formattedAddress": "601 Boul Henri-Bourassa E, Montréal, QC H2C 1E3, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6679371, 45.5563305]
	}
},
{
	"name": "FM Westminster CNESST",
	"description": "Clinique Forcemedic (Westminster) CNESST",
	"placeType": "clinic",
	"placeId": "43",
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
		"mon": [],
		"tue": [],
		"wed": [],
		"thu": [],
		"fri": [],
		"sat": [],
		"sun": []
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": false,
	"active": true,
	"logoImage": "",
	"address": "1 av. Westminster Nord, Montréal-Ouest, H4X 1Y8",
	"phone": "514-787-1818",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": true,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"sisterClinics": [],
	"formattedAddress": "1 Avenue Westminster N, Montréal-Ouest, QC H4X 1Y8, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.6445566, 45.4528255]
	}
},
{
	"name": "FM Lasalle CNESST",
	"description": "Clinique Forcemedic (Lasalle) CNESST",
	"placeType": "clinic",
	"placeId": "44",
	"hours": {
		"mon": {
			"open": 480,
			"close": 1020
		},
		"tue": {
			"open": 480,
			"close": 1020
		},
		"wed": {
			"open": 480,
			"close": 1020
		},
		"thu": {
			"open": 480,
			"close": 1020
		},
		"fri": {
			"open": 480,
			"close": 1020
		},
		"sat": {
			"open": 360,
			"close": 360
		},
		"sun": {
			"open": 360,
			"close": 360
		}
	},
	"blockedHours": {
		"mon": [],
		"tue": [],
		"wed": [],
		"thu": [],
		"fri": [],
		"sat": [],
		"sun": []
	},
	"holidays": [],
	"punctualClosures": [],
	"excludedPathologies": [],
	"registrable": false,
	"active": true,
	"logoImage": "",
	"address": "2229 ave Dollard 2e étage, LaSalle, H8N 1S2",
	"phone": "514-787-1818",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": true,
	"childPlaces": [],
	"parentPlaces": ["21"],
	"sisterClinics": [],
	"formattedAddress": "2229 Av Dollard 2e étage, LaSalle, QC H8N 1S2, Canada",
	"location": {
		"type": "Point",
		"coordinates": [-73.63688239999999, 45.4325183]
	}
}
];

var insertElement = function(elem) {
	print('Adding/Updating: ' + elem.description);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
};

//Inserts
print('--Places--');
places.forEach(insertElement);
