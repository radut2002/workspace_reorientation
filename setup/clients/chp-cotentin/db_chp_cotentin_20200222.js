load("../../utils/moment.js");
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "Europe/Paris";

//Establishment
var establishments = [{
	"name": "CHP du Cotentin",
	"description": "Centre Hospitalier Public du Cotentin",
	"placeType": "ciusss",
	"placeId": "70",
	"registrable": false,
	"active": true,
	"address": "46 Rue du Val de Saire, 50100 Cherbourg-en-Cotentin",
	"formattedAddress": "46 Rue du Val de Saire, 50100 Cherbourg-en-Cotentin, France",
	"phone": "02 33 20 70 00",
	"logoImage": "logo_CHPCotentin.png",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [ "71", "72" ],
	"parentPlaces": [],
	"licenseType": "full",
	"locale": "fr-fr",
	"timezone": "Europe/Paris"
}];

//Hospitals
var hospitals = [
	{
		"name": "CHPC - Adulte",
		"description": "Centre Hospitalier Public du Cotentin - Adulte",
		"placeType": "hospital",
		"placeId": "71",
		"registrable": true,
		"active": true,
		"address": "46 Rue du Val de Saire, 50100 Cherbourg-en-Cotentin",
		"formattedAddress": "46 Rue du Val de Saire, 50100 Cherbourg-en-Cotentin, France",
		"phone": "02 33 20 70 00",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": ["73", "74", "75"],
		"parentPlaces": [ "70" ],
		"sectorIds": [ 12, 13 ]
	},
	{
		"name": "CHPC - Pédiatrique",
		"description": "Centre Hospitalier Public du Cotentin - Pédiatrique",
		"placeType": "hospital",
		"placeId": "72",
		"registrable": true,
		"active": true,
		"address": "46 Rue du Val de Saire, 50100 Cherbourg-en-Cotentin",
		"formattedAddress": "46 Rue du Val de Saire, 50100 Cherbourg-en-Cotentin, France",
		"phone": "02 33 20 70 00",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": ["73", "74", "75"],
		"parentPlaces": [ "70" ],
		"sectorIds": [ 12, 14 ]
	}
];

var existingHospitals= [
	{
		"placeId": "32",
		"updates": {
			"name": "SOS Médecins Nancy",
			"description": "SOS Médecins Nancy",
		}
	}
]

var clinics = [
	{
		"name": "SOS Médecins Cherbourg",
		"description": "SOS Médecins Cherbourg",
		"placeType": "clinic",
		"placeId": "73",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(),// month 5 : june
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
			"hours": {
				"mon": {
					"open": 420,
					"close": 1230
				},
				"tue": {
					"open": 420,
					"close": 1230
				},
				"wed": {
					"open": 420,
					"close": 1230
				},
				"thu": {
					"open": 420,
					"close": 1230
				},
				"fri": {
					"open": 420,
					"close": 1230
				},
				"sat": {
					"open": 420,
					"close": 1230
				},
				"sun": {
					"open": 420,
					"close": 1230
				},
				"holiday": {
					"open": 420,
					"close": 1230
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
				"mon": 999,
					"tue": 999,
					"wed": 999,
					"thu": 999,
					"fri": 999,
					"sat": 999,
					"sun": 999,
					"holiday": 999
			},
			"unknownPatientLimit": {
				"mon": 999,
					"tue": 999,
					"wed": 999,
					"thu": 999,
					"fri": 999,
					"sat": 999,
					"sun": 999,
					"holiday": 999
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "Avenue du Thivet, 50130 Cherbourg-en-Cotentin",
		"formattedAddress": "Avenue du Thivet, 50130 Cherbourg-en-Cotentin, France",
		"phone": "02 33 01 58 58",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71", "72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CS Brès-Croizat - Adulte",
		"description": "Centre de Santé Brès-Croizat - Adulte",
		"placeType": "clinic",
		"placeId": "74",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(),// month 5 : june
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
			"hours": {
				"mon": {
					"open": 420,
					"close": 1230
				},
				"tue": {
					"open": 420,
					"close": 1230
				},
				"wed": {
					"open": 420,
					"close": 1230
				},
				"thu": {
					"open": 420,
					"close": 1230
				},
				"fri": {
					"open": 420,
					"close": 1230
				},
				"sat": {
					"open": 420,
					"close": 1230
				},
				"sun": {
					"open": 420,
					"close": 1230
				},
				"holiday": {
					"open": 420,
					"close": 1230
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
				"mon": 999,
				"tue": 999,
				"wed": 999,
				"thu": 999,
				"fri": 999,
				"sat": 999,
				"sun": 999,
				"holiday": 999
			},
			"unknownPatientLimit": {
				"mon": 999,
				"tue": 999,
				"wed": 999,
				"thu": 999,
				"fri": 999,
				"sat": 999,
				"sun": 999,
				"holiday": 999
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "31 Place Louis Darinot, 50100 Cherbourg-en-Cotentin",
		"formattedAddress": "31 Place Louis Darinot, 50100 Cherbourg-en-Cotentin, France",
		"phone": "02 58 24 00 30",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": ["75"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CS Brès-Croizat - Pédiatrique",
		"description": "Centre de Santé Brès-Croizat - Pédiatrique",
		"placeType": "clinic",
		"placeId": "75",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(),// month 5 : june
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
			"hours": {
				"mon": {
					"open": 420,
					"close": 1230
				},
				"tue": {
					"open": 420,
					"close": 1230
				},
				"wed": {
					"open": 420,
					"close": 1230
				},
				"thu": {
					"open": 420,
					"close": 1230
				},
				"fri": {
					"open": 420,
					"close": 1230
				},
				"sat": {
					"open": 420,
					"close": 1230
				},
				"sun": {
					"open": 420,
					"close": 1230
				},
				"holiday": {
					"open": 420,
					"close": 1230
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
				"mon": 999,
				"tue": 999,
				"wed": 999,
				"thu": 999,
				"fri": 999,
				"sat": 999,
				"sun": 999,
				"holiday": 999
			},
			"unknownPatientLimit": {
				"mon": 999,
				"tue": 999,
				"wed": 999,
				"thu": 999,
				"fri": 999,
				"sat": 999,
				"sun": 999,
				"holiday": 999
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "31 Place Louis Darinot, 50100 Cherbourg-en-Cotentin",
		"formattedAddress": "31 Place Louis Darinot, 50100 Cherbourg-en-Cotentin, France",
		"phone": "02 58 24 00 30",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	}
];

// New Sectors
var sectors = [
	{
		"sectorId": 12,
		"language": {
			"fr": {
				"name": "Secteur Ouest",
				"description": "Secteur Ouest"
			}
		},
		"clinicIds":["73"],
		"supportPandemic" : false
	},
	{
		"sectorId": 13,
		"language": {
			"fr": {
				"name": "Secteur Centre",
				"description": "Secteur Centre"
			}
		},
		"clinicIds":["74"],
		"supportPandemic" : false
	},
	{
		"sectorId": 14,
		"language": {
			"fr": {
				"name": "Secteur Centre",
				"description": "Secteur Centre"
			}
		},
		"clinicIds":["74", "75"],
		"supportPandemic" : false
	},
];


//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding: ' + elem.name);
	//printjson(db.places.insert(elem));
	//Insert or update?
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
}

var insertSector = function(elem) {
	print('Adding: ' + elem.language.fr.name);
	//printjson(db.sectors.insert(elem));
	//Insert or update?
	printjson(db.sectors.replaceOne({"sectorId":  elem.sectorId}, elem, { upsert: true }));
}

//Inserts
print('--Establishment--');
establishments.forEach(insertPlace);

print('--Hospitals--');
hospitals.forEach(insertPlace);

print('--Clinics--');
clinics.forEach(insertPlace);

print('--Sectors--');
sectors.forEach(insertSector);

// Operations, update existing clinics
existingHospitals.forEach(function(item) {
	print('Updating Hospital "' + item.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: {
					$eq: item.placeId }},
			{ $set: item.updates }
		)
	);
});


