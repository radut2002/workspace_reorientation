// Script to add two new clinics to the Monteregie-Centre CISSS
load('../../utils/moment.js');
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "America/New_York";


const installations = [
	{
		placeId: '72',
		updates: {
			childPlaces: ["75", "76", "77", "81", "82", "86", "88", "89", "100", "101", "102", "103", "104", "180", "181", "182"]
		}
	}
];

//Clinics
var clinics = [
	{
		"name": "CDÉ Saint-Grégoire",
		"description": "CDÉ Saint-Grégoire",
		"placeType": "clinic",
		"placeId": "180",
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
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "201 rue Saint-Vincent, Sainte-Agathe-Des-Monts, Québec  J8C 2B6",
		"formattedAddress": "201 rue Saint-Vincent, Sainte-Agathe-Des-Monts, Québec  J8C 2B6 Canada",
		"phone": "",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CDÉ Sainte-Sabine",
		"description": "CDÉ Sainte-Sabine",
		"placeType": "clinic",
		"placeId": "181",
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
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "201 rue Saint-Vincent, Sainte-Agathe-Des-Monts, Québec  J8C 2B6",
		"formattedAddress": "201 rue Saint-Vincent, Sainte-Agathe-Des-Monts, Québec  J8C 2B6 Canada",
		"phone": "",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CDÉ Saint-Bernard",
		"description": "CDÉ Saint-Bernard",
		"placeType": "clinic",
		"placeId": "182",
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
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "201 rue Saint-Vincent, Sainte-Agathe-Des-Monts, Québec  J8C 2B6",
		"formattedAddress": "201 rue Saint-Vincent, Sainte-Agathe-Des-Monts, Québec  J8C 2B6 Canada",
		"phone": "",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"72"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	}
]

//Sectors
var sectors = [
	{
		"sectorId": 40,
		"language": {
			"fr": {
				"name": "Secteur Saint-Grégoire",
				"description": "Secteur Saint-Grégoire"
			},
			"en": {
				"name": "Saint-Grégoire Sector",
				"description": "Saint-Grégoire Sector"
			},
		},
		"clinicIds":["180"]
	},
	{
		"sectorId": 41,
		"language": {
			"fr": {
				"name": "Secteur Sainte-Sabine",
				"description": "Secteur Sainte-Sabine"
			},
			"en": {
				"name": "Sainte-Sabine Sector",
				"description": "Sainte-Sabine Sector"
			},
		},
		"clinicIds":["181"]
	},
	{
		"sectorId": 42,
		"language": {
			"fr": {
				"name": "Secteur Saint-Bernard",
				"description": "Secteur Saint-Bernard"
			},
			"en": {
				"name": "Saint-Bernard Sector",
				"description": "Saint-Bernard Dector"
			},
		},
		"clinicIds":["182"]
	}
];

//Small functions to insert with some output
const insertPlace = function (elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({ "placeId": elem.placeId }, elem, { upsert: true }));
}

print('--Installations--');
// Operations, update Installations for new clinics and new sector
installations.forEach(function (installation) {
	print('Updating Installation "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId } },
			{ $set: installation.updates }
		)
	);
});

print('--Sectors--');
// Operations, update Installations for new clinics and new sector
sectors.forEach(function (sector) {
	print('Updating Sectors "' + sector.sectorId + '"');
	printjson(db.sectors.replaceOne({ "sectorId": sector.sectorId }, sector, { upsert: true }));

});


print('--Clinics--');
clinics.forEach(insertPlace);