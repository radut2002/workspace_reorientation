load("../../utils/moment.js");
//Establishment
var establishments = [{
	"name": "CHRU de Nancy (Établissement)",
	"description": "Centre Hospitalier Régional et Universitaire de Nancy",
	"placeType": "ciusss",
	"placeId": "20",
	"registrable": false,
	"active": true,
	"address": "29 Avenue du Maréchal de Lattre de Tassigny, 54035 Nancy",
	"formattedAddress": "29 Avenue du Maréchal de Lattre de Tassigny, 54035 Nancy, France",
	"phone": "03 83 85 85 85",
	"logoImage": "logo_CHRUNancy.png",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [ "21", "22", "23", "24", "25", "26", "27" ],
	"parentPlaces": [],
	"licenseType": "full",
	"locale": "fr-fr",
	"timezone": "Europe/Paris"
}];

//Hospitals
var hospitals = [
	{
		"name": "CHRU de Nancy",
		"description": "Centre Hospitalier Régional et Universitaire de Nancy",
		"placeType": "hospital",
		"placeId": "21",
		"registrable": true,
		"active": true,
		"address": "29 Avenue du Maréchal de Lattre de Tassigny, 54035 Nancy",
		"formattedAddress": "29 Avenue du Maréchal de Lattre de Tassigny, 54035 Nancy, France",
		"phone": "03 83 85 85 85",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "30", "31", "32"],
		"parentPlaces": [ "20" ],
		"sectorIds": [ 1, 2, 3]
	},
	{
		"name": "CHR de Metz - Hôpital de Mercy",
		"description": "Centre Hospitalier Régional de Metz - Hôpital de Mercy",
		"placeType": "hospital",
		"placeId": "22",
		"registrable": false,
		"active": false,
		"address": "1 Allée du Château, 57245 Ars-Laquenexy",
		"formattedAddress": "1 Allée du Château, 57245 Ars-Laquenexy, France",
		"phone": "03 87 55 31 31",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ ],
		"parentPlaces": [ "20" ],
		"sectorIds": [ ]
	},
	{
		"name": "CH Émile Durkheim",
		"description": "Centre Hospitalier Émile Durkheim",
		"placeType": "hospital",
		"placeId": "23",
		"registrable": false,
		"active": false,
		"address": "3 Avenue Robert Schuman, 88021 Épinal",
		"formattedAddress": "3 Avenue Robert Schuman, 88021 Épinal, France",
		"phone": "03 29 68 70 00",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "34" ],
		"parentPlaces": [ "20" ],
		"sectorIds": [ 4 ]
	},
	{
		"name": "CH Saint Charles - Saint-Dié-des-Vosges",
		"description": "Centre Hospitalier Saint Charles - Saint-Dié-des-Vosges",
		"placeType": "hospital",
		"placeId": "24",
		"registrable": false,
		"active": false,
		"address": "26 Rue du Nouvel-Hôpital, 88100 Saint-Dié-des-Vosges",
		"formattedAddress": "26 Rue du Nouvel-Hôpital, 88100 Saint-Dié-des-Vosges, France",
		"phone": "03 29 52 83 00",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ ],
		"parentPlaces": [ "20" ],
		"sectorIds": [ ]
	},
	{
		"name": "CH de Lunéville",
		"description": "Centre Hospitalier de Lunéville",
		"placeType": "hospital",
		"placeId": "25",
		"registrable": false,
		"active": false,
		"address": "6 Rue Jean Girardet, 54300 Lunéville",
		"formattedAddress": "6 Rue Jean Girardet, 54300 Lunéville, France",
		"phone": "03 83 76 12 12",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ ],
		"parentPlaces": [ "20" ],
		"sectorIds": [ ]
	},
	{
		"name": "CH Saint-Charles - Toul",
		"description": "Centre Hospitalier Saint-Charles - Toul",
		"placeType": "hospital",
		"placeId": "26",
		"registrable": false,
		"active": false,
		"address": "1 Cours Raymond Poincaré, 54201 Toul",
		"formattedAddress": "1 Cours Raymond Poincaré, 54201 Toul, France",
		"phone": "03 83 62 20 20",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ ],
		"parentPlaces": [ "20" ],
		"sectorIds": [ ]
	},
	{
		"name": "CH de Pont-à-Mousson",
		"description": "Centre Hospitalier de Pont-à-Mousson",
		"placeType": "hospital",
		"placeId": "27",
		"registrable": false,
		"active": false,
		"address": "Place Colombe, 54700 Pont-à-Mousson",
		"formattedAddress": "Place Colombe, 54700 Pont-à-Mousson, France",
		"phone": "03 83 80 20 00",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ ],
		"parentPlaces": [ "20" ],
		"sectorIds": [ ]
	}
];

//Clinics
var clinics = [
	{
		"name": "CMSI du Grand Nancy",
		"description": "CMSI du Grand Nancy",
		"placeType": "clinic",
		"placeId": "30",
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
						"close": 1200
					},
					"sun": {
						"open": 540,
						"close": 1200
					},
					"holiday": {
						"open": 540,
						"close": 1200
					}
				},
				"blockedHours": {
					"mon": [
						1170
					],
					"tue": [
						1170
					],
					"wed": [
						1170
					],
					"thu": [
						1170
					],
					"fri": [
						1170
					],
					"sat": [
						360
					],
					"sun": [
						360,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930
					],
					"holiday": [
						360,
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930
					]
				},
				"openSlotAgreementAmount": {
					"mon": 23,
					"tue": 23,
					"wed": 23,
					"thu": 23,
					"fri": 23,
					"sat": 23,
					"sun": 12,
					"holiday": 12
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
			}
		],
		"registrable": true,
		"active": true,
		"address": "7 rue Parmentier 54270 Essey-lès-Nancy",
		"formattedAddress": "7 rue Parmentier 54270 Essey-lès-Nancy, France",
		"phone": "03 83 18 83 67",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "21" ],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "Le 31",
		"description": "Le 31 (Maison Médicale de Garde)",
		"placeType": "clinic",
		"placeId": "31",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 1200,
						"close": 1320
					},
					"tue": {
						"open": 1200,
						"close": 1320
					},
					"wed": {
						"open": 1200,
						"close": 1320
					},
					"thu": {
						"open": 1200,
						"close": 1320
					},
					"fri": {
						"open": 1200,
						"close": 1320
					},
					"sat": {
						"open": 720,
						"close": 1320
					},
					"sun": {
						"open": 540,
						"close": 1320
					},
					"holiday": {
						"open": 540,
						"close": 1320
					}
				},
				"blockedHours": {
					"mon": [],
					"tue": [],
					"wed": [],
					"thu": [],
					"fri": [],
					"sat": [
						360
					],
					"sun": [
						360,
						540,
						570
					],
					"holiday": [
						360,
						540,
						570
					]
				},
				"openSlotAgreementAmount": {
					"mon": 3,
					"tue": 3,
					"wed": 3,
					"thu": 3,
					"fri": 3,
					"sat": 19,
					"sun": 23,
					"holiday": 23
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
		"address": "31 rue Lionnois 54000 Nancy",
		"formattedAddress": "31 rue Lionnois 54000 Nancy, France",
		"phone": "",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"21"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "SOS Médecins",
		"description": "SOS Médecins",
		"placeType": "clinic",
		"placeId": "32",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 540,
						"close": 1320
					},
					"tue": {
						"open": 540,
						"close": 1320
					},
					"wed": {
						"open": 540,
						"close": 1320
					},
					"thu": {
						"open": 540,
						"close": 1320
					},
					"fri": {
						"open": 540,
						"close": 1320
					},
					"sat": {
						"open": 540,
						"close": 1320
					},
					"sun": {
						"open": 540,
						"close": 1320
					},
					"holiday": {
						"open": 540,
						"close": 1320
					}
				},
				"blockedHours": {
					"mon": [
						540,
						570
					],
					"tue": [
						540,
						570
					],
					"wed": [
						540,
						570
					],
					"thu": [
						540,
						570
					],
					"fri": [
						540,
						570
					],
					"sat": [
						360,
						540,
						570
					],
					"sun": [
						360,
						540,
						570
					],
					"holiday": [
						360,
						540,
						570
					]
				},
				"openSlotAgreementAmount": {
					"mon": 23,
					"tue": 23,
					"wed": 23,
					"thu": 23,
					"fri": 23,
					"sat": 23,
					"sun": 23,
					"holiday": 23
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
			}
		],
		"registrable": true,
		"active": true,
		"address": "14 Avenue Jeanne d’Arc, 54500, Vandoeuvre-lès-Nancy",
		"formattedAddress": "14 Avenue Jeanne d’Arc, 54500, Vandoeuvre-lès-Nancy, France",
		"phone": "08 26 46 46 24",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"21"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "CMSI Épinal",
		"description": "CMSI Épinal",
		"placeType": "clinic",
		"placeId": "34",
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
						"open": 480,
						"close": 1140
					},
					"sun": {
						"open": 540,
						"close": 1140
					},
					"holiday": {
						"open": 540,
						"close": 1140
					}
				},
				"blockedHours": {
					"mon": [],
					"tue": [],
					"wed": [],
					"thu": [],
					"fri": [],
					"sat": [],
					"sun": [
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930
					],
					"holiday": [
						690,
						720,
						750,
						780,
						810,
						840,
						870,
						900,
						930
					]
				},
				"openSlotAgreementAmount": {
					"mon": 21,
					"tue": 21,
					"wed": 21,
					"thu": 21,
					"fri": 21,
					"sat": 21,
					"sun": 10,
					"holiday": 10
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
			}
		],
		"registrable": false,
		"active": false,
		"address": "9 Avenue du Rose Poirier, 88000 Épinal",
		"formattedAddress": "9 Avenue du Rose Poirier, 88000 Épinal, France",
		"phone": "03 29 29 77 76",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"23"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	}
];

//Sectors
// starting at 1
var sectors = [
	{
		"sectorId": 1,
		"language": {
			"fr": {
				"name": "Secteur Nancy",
				"description": "Secteur Nancy"
			}
		},
		"clinicIds":[ "31" ]
	},
	{
		"sectorId": 2,
		"language": {
			"fr": {
				"name": "Secteur Essey-lès-Nancy",
				"description": "Secteur Essey-lès-Nancy"
			}
		},
		"clinicIds":[ "30" ]
	},
	{
		"sectorId": 3,
		"language": {
			"fr": {
				"name": "Secteur Vandoeuvre-lès-Nancy",
				"description": "Secteur Vandoeuvre-lès-Nancy"
			}
		},
		"clinicIds":[ "32" ]
	},
	{
		"sectorId": 4,
		"language": {
			"fr": {
				"name": "Secteur Épinal",
				"description": "Secteur Épinal"
			}
		},
		"clinicIds":[ "34" ]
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