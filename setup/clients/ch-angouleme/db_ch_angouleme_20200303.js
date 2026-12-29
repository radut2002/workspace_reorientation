load("../../utils/moment.js");
//Establishment
var establishments = [{
	"name": "CH d'Angoulême (Établissement)",
	"description": "Centre Hospitalier d'Angoulême",
	"placeType": "ciusss",
	"placeId": "40",
	"registrable": false,
	"active": true,
	"address": "Rond point de Girac, 16959 Angoulême",
	"formattedAddress": "Rond point de Girac, 16959 Angoulême, France",
	"phone": "05 45 24 42 37",
	"logoImage": "logo_CHAngouleme.png",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [ "41" ],
	"parentPlaces": [],
	"licenseType": "full",
	"locale": "fr-fr",
	"timezone": "Europe/Paris"
}];

//Hospitals
var hospitals = [
	{
		"name": "CH d'Angoulême",
		"description": "Centre Hospitalier d'Angoulême",
		"placeType": "hospital",
		"placeId": "41",
		"registrable": true,
		"active": true,
		"address": "Rond point de Girac, 16959 Angoulême",
		"formattedAddress": "Rond point de Girac, 16959 Angoulême, France",
		"phone": "05 45 24 40 43",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "42", "43", "44"],
		"parentPlaces": [ "40" ],
		"sectorIds": [  7, 5, 6 ]
	}
];

//Clinics
var clinics = [
	{
		"name": "CM Deloor-Demay & Févre",
		"description": "Cabinet médical Deloor-Demay et Févre",
		"placeType": "clinic",
		"placeId": "42",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 480,
						"close": 1140
					},
					"tue": {
						"open": 480,
						"close": 1140
					},
					"wed": {
						"open": 480,
						"close": 1140
					},
					"thu": {
						"open": 480,
						"close": 1140
					},
					"fri": {
						"open": 480,
						"close": 1140
					},
					"sat": {
						"open": 420,
						"close": 420
					},
					"sun": {
						"open": 420,
						"close": 420
					},
					"holiday": {
						"open": 420,
						"close": 420
					}
				},
				"blockedHours": {
					"mon": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1170
					],
					"tue": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930,
						990,
						1020,
						1050,
						1080,
						1170
					],
					"wed": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1050,
						1080,
						1170
					],
					"thu": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1170
					],
					"fri": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1170
					],
					"sat": [],
					"sun": [],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 1,
					"tue": 1,
					"wed": 1,
					"thu": 1,
					"fri": 1,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 302,
				"active": true,
				"blocId": 2,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 303,
				"active": true,
				"blocId": 2,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 504,
				"active": true,
				"blocId": 6,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "41 Impasse des Rouges-Gorges, 16430 Champniers",
		"formattedAddress": "41 Impasse des Rouges-Gorges, 16430 Champniers, France",
		"phone": "05 45 69 91 00",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "41" ],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "CM de la Clé d'Or",
		"description": "Cabinet médical de la Clé d'Or",
		"placeType": "clinic",
		"placeId": "43",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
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
						"close": 1200
					},
					"sat": {
						"open": 420,
						"close": 420
					},
					"sun": {
						"open": 420,
						"close": 420
					},
					"holiday": {
						"open": 420,
						"close": 420
					}
				},
				"blockedHours": {
					"mon": [
						450,
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						840,
						870,
						900,
						960,
						1020,
						1050,
						1110,
						1140,
						1170
					],
					"tue": [
						450,
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1110,
						1140,
						1170
					],
					"wed": [
						450,
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						840,
						870,
						900,
						960,
						1020,
						1050,
						1110,
						1140,
						1170
					],
					"thu": [
						450,
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						840,
						870,
						900,
						960,
						990,
						1020,
						1050,
						1080,
						1110,
						1140,
						1170
					],
					"fri": [
						450,
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						1020,
						1050,
						1110,
						1140,
						1170
					],
					"sat": [],
					"sun": [],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 4,
					"tue": 0,
					"wed": 4,
					"thu": 2,
					"fri": 2,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 504,
				"active": true,
				"blocId": 6,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "39 BIS Rue de la Clef d'Or, 16410 Dignac",
		"formattedAddress": "39 Rue de la Clef d'Or, 16410 Dignac, France",
		"phone": "05 45 24 55 24",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "41" ],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "SCM Waldeck Rousseau",
		"description": "SCM Waldeck Rousseau",
		"placeType": "clinic",
		"placeId": "44",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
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
						"close": 720
					},
					"sun": {
						"open": 420,
						"close": 420
					},
					"holiday": {
						"open": 420,
						"close": 420
					}
				},
				"blockedHours": {
					"mon": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1110,
						1140,
						1170
					],
					"tue": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1110,
						1140,
						1170
					],
					"wed": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1110,
						1140,
						1170
					],
					"thu": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1020,
						1050,
						1080,
						1110,
						1140,
						1170
					],
					"fri": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720,
						780,
						810,
						840,
						870,
						900,
						930,
						960,
						990,
						1020,
						1080,
						1110,
						1140,
						1170
					],
					"sat": [
						480,
						510,
						540,
						570,
						600,
						630,
						660,
						690,
						720
					],
					"sun": [],
					"holiday": []
				},
				"openSlotAgreementAmount": {
					"mon": 1,
					"tue": 1,
					"wed": 0,
					"thu": 1,
					"fri": 1,
					"sat": 0,
					"sun": 0,
					"holiday": 0
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 102,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 104,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 106,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 107,
				"active": true,
				"blocId": 1,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 701,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 702,
				"active": true,
				"blocId": 4,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 805,
				"active": true,
				"blocId": 5,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			},
			{
				"pathologyId": 504,
				"active": true,
				"blocId": 6,
				"effectiveDate": "2020-03-01T01:00:00.000Z"
			}
		],
		"registrable": true,
		"active": true,
		"address": "51 Rue Waldeck Rousseau, 16000 Angoulême",
		"formattedAddress": "51 Rue Waldeck Rousseau, 16000 Angoulême, France",
		"phone": "05 45 95 14 93",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "41" ],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	}
];

//Sectors
// starting at 5
var sectors = [
	{
		"sectorId": 5,
		"language": {
			"fr": {
				"name": "Secteur Champniers",
				"description": "Secteur Champniers"
			}
		},
		"clinicIds":[ "42" ]
	},
	{
		"sectorId": 6,
		"language": {
			"fr": {
				"name": "Secteur Dignac",
				"description": "Secteur Dignac"
			}
		},
		"clinicIds":[ "43" ]
	},
	{
		"sectorId": 7,
		"language": {
			"fr": {
				"name": "Secteur Angoulême",
				"description": "Secteur Angoulême"
			}
		},
		"clinicIds":[ "44" ]
	}
];

//Small function to insert with some output
var insertElement = function(elem) {
	print('Adding: ' + elem.name);
	printjson(db.places.insert(elem));
	//Insert or update?
	//printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
}
//Inserts
print('--Establishment--');
establishments.forEach(insertElement);

print('--Hospitals--');
hospitals.forEach(insertElement);

print('--Clinics--');
clinics.forEach(insertElement);

sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});