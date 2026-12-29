//Script for places creation for the cisss Ouest-de-l'ile client
load("../../utils/moment.js");
//Establishment
var establishments = [
	{
		"name": "CIUSSS Ouest-de-l’Île",
		"description": "CIUSSS de l’Ouest-de-l’Île-de-Montréal",
		"placeType": "ciusss",
		"placeId": "109",
		"registrable": false,
		"active": true,
		"address": "8585 Terrasse Champlain, Lasalle, Québec H8P 1C1",
		"formattedAddress": "8585 Terrasse Champlain, Lasalle, Québec H8P 1C1, Canada",
		"phone": "",
		"logoImage": "logo_CiusssOuestDeLile.png",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": ["111", "112",'113'],
		"parentPlaces": [],
		"licenseType": "full",
		"locale": "en",
		"timezone": "America/New_York"
	}
];

//Hospitals
var hospitals = [
	{
		"name": "Centre hospitalier de St-Mary's",
		"description": "Centre hospitalier de St-Mary's",
		"placeType": "hospital",
		"placeId": "111",
		"registrable": true,
		"active": true,
		"address": "3830 avenue Lacombe, Montréal, Québec H3T 1M5",
		"formattedAddress": "3830 avenue Lacombe, Montréal, Québec H3T 1M5, Canada",
		"phone": "514-345-3511",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "114" ],
		"parentPlaces": [ "109" ],
		"sectorIds": [37]
	},
	{
		"name": "Hôpital de LaSalle",
		"description": "Hôpital de LaSalle",
		"placeType": "hospital",
		"placeId": "112",
		"registrable": true,
		"active": true,
		"address": "8585 terrasse Champlain, LaSalle, Québec H8P 1C1",
		"formattedAddress": "8585 terrasse Champlain, LaSalle, Québec H8P 1C1, Canada",
		"phone": "514-362-8000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "25", "120", "121", "122", "123"],
		"parentPlaces": [ "109" ],
		"sectorIds": [34, 35]
	},
	{
		"name": "Hôpital général du Lakeshore",
		"description": "Hôpital général du Lakeshore",
		"placeType": "hospital",
		"placeId": "113",
		"registrable": true,
		"active": true,
		"address": "160 avenue Stillview, Pointe-Claire, Québec H9R 2Y2",
		"formattedAddress": "160 avenue Stillview, Pointe-Claire, Québec H9R 2Y2, Canada",
		"phone": "514-630-2225",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "115", "116", "117", "118", "119", "121", "122"],
		"parentPlaces": [ "109" ],
		"sectorIds": [33, 35, 36]
	}
];

//Clinics
var clinics = [
	{
		"name": "GMF-U St-Mary's",
		"description": "GMF-U St-Mary's",
		"placeType": "clinic",
		"placeId": "114",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "3777, rue Jean-Brillant, Montréal, Quebec H3T 1M5",
		"formattedAddress": "3777, rue Jean-Brillant, Montréal, Quebec H3T 1M5, Canada",
		"phone": "514-734-2677",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"111"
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
		"name": "GMF Brunswick",
		"description": "GMF Brunswick",
		"placeType": "clinic",
		"placeId": "115",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "955, Boulevard St-Jean, Pointe-Claire, Quebec H9R 5K3",
		"formattedAddress": "955, Boulevard St-Jean, Pointe-Claire, Quebec H9R 5K3, Canada",
		"phone": "514-426-6677",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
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
		"name": "GMF Medistat",
		"description": "GMF Medistat",
		"placeType": "clinic",
		"placeId": "116",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "4965, rue St-Pierre, Pierrefonds, Quebec H9H 5M9",
		"formattedAddress": "4965, rue St-Pierre, Pierrefonds, Quebec H9H 5M9, Canada",
		"phone": "514-624-4774",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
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
		"name": "GMF Stillview",
		"description": "GMF Stillview",
		"placeType": "clinic",
		"placeId": "117",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "175, avenue Stillview, #155, Pointe-Claire, Quebec H9R 4S3",
		"formattedAddress": "175, avenue Stillview, #155, Pointe-Claire, Quebec H9R 4S3, Canada",
		"phone": "514-312-9552",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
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
		"name": "GMF-R Statcare",
		"description": "GMF-R Statcare",
		"placeType": "clinic",
		"placeId": "118",
		"registrable": true,
		"active": false,
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"address": "175, avenue Stillview, #155, Pointe-Claire, Quebec H9R 4S3",
		"formattedAddress": "175, avenue Stillview, #155, Pointe-Claire, Quebec H9R 4S3, Canada",
		"phone": "514-694-9282",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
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
		"name": "GMF Elna DDO",
		"description": "GMF Elna DDO",
		"placeType": "clinic",
		"placeId": "119",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 1001,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1002,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1003,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1004,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			}
		],
		"registrable": true,
		"active": false,
		"address": "3400,rue du Marché, #203, Dollard-des-Ormeaux, Quebec H9B 2Y1",
		"formattedAddress": "3400,rue du Marché, #203, Dollard-des-Ormeaux, Quebec H9B 2Y1, Canada",
		"phone": "514-685-3531",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"113"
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
		"name": "GMF Mednam",
		"description": "GMF Mednam",
		"placeType": "clinic",
		"placeId": "120",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "2000, rue Notre Dame Ouest, #301, Lachine, Quebec H8S 2G4",
		"formattedAddress": "2000, rue Notre Dame Ouest, #301, Lachine, Quebec H8S 2G4, Canada",
		"phone": "514-780-1873",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"112"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"locale": "fr",
		"licenseType": "full"
	},
	{
		"name": "GMF Dorval - Jardins Dorval",
		"description": "GMF Dorval - Jardins Dorval",
		"placeType": "clinic",
		"placeId": "121",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "352, Avenue Dorval #204, Dorval, Quebec H9S 3H8",
		"formattedAddress": "352, Avenue Dorval #204, Dorval, Quebec H9S 3H8, Canada",
		"phone": "514-631-6086",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"112", "113"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"locale": "fr",
		"licenseType": "full"
	},
	{
		"name": "GMF Dorval - CMP",
		"description": "GMF Dorval - Centre médical et professionnel",
		"placeType": "clinic",
		"placeId": "122",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "667 Chemin Bord-du-Lac, Dorval, Quebec H9S 2B7",
		"formattedAddress": "667 Chemin Bord-du-Lac, Dorval, Quebec H9S 2B7, Canada",
		"phone": "514-633-1510",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"112", "113"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"locale": "fr",
		"licenseType": "full"
	},
	{
		"name": "GMF Medicentre Lasalle",
		"description": "GMF Medicentre Lasalle",
		"placeType": "clinic",
		"placeId": "123",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": false,
		"address": "1500 Avenue Dollard #201, Lasalle, Quebec H8N 1T5",
		"formattedAddress": "1500 Avenue Dollard #201, Lasalle, Quebec H8N 1T5, Canada",
		"phone": "514-366-4507",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"112"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"locale": "fr",
		"licenseType": "full"
	},
	{
		"name": "CM pour enfants - Lasalle",
		"description": "Centre médical pour enfants de Lasalle",
		"placeType": "clinic",
		"placeId": "124",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
			"dateTo" : new Date(8640000000000000),
			"hours": {
				"mon": {
					"open": 420,
					"close": 420
				},
				"tue": {
					"open": 420,
					"close": 420
				},
				"wed": {
					"open": 420,
					"close": 420
				},
				"thu": {
					"open": 420,
					"close": 420
				},
				"fri": {
					"open": 420,
					"close": 420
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
				"mon": [],
				"tue": [],
				"wed": [],
				"thu": [],
				"fri": [],
				"sat": [],
				"sun": [],
				"holiday": []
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [
			{
				"pathologyId": 1001,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1002,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1003,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			},
			{
				"pathologyId": 1004,
				"active": true,
				"blocId": 7,
				"effectiveDate": moment().set({ years:2020, months:5, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate()
			}
		],
		"registrable": true,
		"active": false,
		"address": "1791 Avenue Dollard, Lasalle, Quebec H8N 1T9",
		"formattedAddress": "1791 Avenue Dollard, Lasalle, Quebec H8N 1T9, Canada",
		"phone": "514-368-0441",
		"sendEmail": true,
		"ownPatientOnly": true,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"112"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"locale": "fr",
		"licenseType": "full"
	}
];

var existingClinics = [
	{
		"placeId": "25",
		"updates": {
			"parentPlaces": [ "21", "112" ],
			"locale":"fr"
		}
	}
];

//Sectors
// New Sectors
var newSectors = [
	{
		"sectorId": 37,
		"language": {
			"fr": {
				"name": "Secteur Côte-Des-Neiges",
				"description": "Secteur Côte-Des-Neiges"
			},
			"en": {
				"name": "Côte-Des-Neiges sector",
				"description": "Côte-Des-Neiges sector"
			},
		},
		"clinicIds":[ "114" ]
	},
	{
		"sectorId": 33,
		"language": {
			"fr": {
				"name": "Secteur Pointe-Claire",
				"description": "Secteur Pointe-Claire"
			},
			"en": {
				"name": "Pointe-Claire sector",
				"description": "Pointe-Claire sector"
			},
		},
		"clinicIds":[ "115",  "117", "118" ]
	},
	{
		"sectorId": 34,
		"language": {
			"fr": {
				"name": "Secteur Lachine-Lasalle",
				"description": "Secteur  Lachine-Lasalle"
			},
			"en": {
				"name": " Lachine-Lasalle sector",
				"description": " Lachine-Lasalle sector"
			},
		},
		"clinicIds":[ "25", "120", "123", ]
	},
	{
		"sectorId": 35,
		"language": {
			"fr": {
				"name": "Secteur Dorval",
				"description": "Secteur Dorval"
			},
			"en": {
				"name": "Dorval sector",
				"description": "Dorval sector"
			},
		},
		"clinicIds":[ "121", "122" ]
	},
	{
		"sectorId": 36,
		"language": {
			"fr": {
				"name": "Secteur Pierrefonds",
				"description": "Secteur Pierrefonds"
			},
			"en": {
				"name": "Pierrefonds sector",
				"description": "Pierrefonds sector"
			},
		},
		"clinicIds":[ "116","119" ]
	},
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
};

//Inserts
print('--Establishment--');
establishments.forEach(insertPlace);

print('--Hospitals--');
hospitals.forEach(insertPlace);

print('--Clinics--');
clinics.forEach(insertPlace);

// Operations, update existing clinics
existingClinics.forEach(function(clinic) {
	print('Updating Clinic "' + clinic.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: clinic.placeId }},
			{ $set: clinic.updates }
		)
	);
});

print('--Sectors--');
newSectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});

