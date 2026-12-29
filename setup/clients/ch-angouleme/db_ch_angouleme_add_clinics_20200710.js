//Script for places creation for angouleme client
load("../../utils/moment.js");
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "Europe/Paris";

// Data: Installation updates
const installations = [
	{
		placeId: '41',
		updates: {
			childPlaces: [
				"42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59"
			],
			sectorIds: [ 7, 11, 5, 6, 8, 9, 10 ]
		}
	}
];

//Clinics
var clinics = [
	{
		"name": "La maison médical de Vars 1",
		"description": "La maison médical de Vars 1",
		"placeType": "clinic",
		"placeId": "56",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "5 rue du Basilic, 16330 Vars",
		"formattedAddress": "5 rue du Basilic, 16330 Vars, France",
		"phone": "05 45 39 75 07",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": ["57"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "La maison médical de Vars 2",
		"description": "La maison médical de Vars 2",
		"placeType": "clinic",
		"placeId": "57",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "5 rue du Basilic, 16330 Vars",
		"formattedAddress": "5 rue du Basilic, 16330 Vars, France",
		"phone": "05 45 39 75 07",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CM de Lavalette 1",
		"description": "Cabinet médical de Lavalette 1",
		"placeType": "clinic",
		"placeId": "58",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "32 rue de Lavalette, 16000 Angoulême",
		"formattedAddress": "32 rue de Lavalette, 16000 Angoulême, France",
		"phone": "05 45 95 23 42",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": ["59"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CM de Lavalette 2",
		"description": "Cabinet médical de Lavalette 2",
		"placeType": "clinic",
		"placeId": "59",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
			"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
		"punctualOpenings": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "32 rue de Lavalette, 16000 Angoulême",
		"formattedAddress": "32 rue de Lavalette, 16000 Angoulême, France",
		"phone": "05 45 95 23 42",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	}
];

// Data: New sectors.
const sectors = [
	{
		sectorId: 10,
		language: {
			fr: {
				name: 'Vars',
				description: 'Vars'
			}
		},
		clinicIds: [ '56', '57' ]
	},
	{
		sectorId: 11,
		language: {
			fr: {
				name: 'Angoulême-Est',
				description: 'Angoulême-Est'
			}
		},
		clinicIds: [ '58', '59' ]
	}
];

// Operations
// Utility function to upsert a place by its place ID.
const upsertPlace = function(place) {
	print('Upserting place "' + place.name + '" (' + place.placeId + ')');
	printjson(
		db.places.replaceOne({ placeId: place.placeId }, place, { upsert: true })
	);
};

// Operations: Insert new clinics.
print('-- Clinics --');
clinics.forEach(upsertPlace);

// Operations: Insert new sectors.
print('-- Sectors --');
sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});

// Operations: Update installations.
print('-- Installations --');
installations.forEach(function(installation) {
	print('Updating installation "' + installation.name + '" (' + installation.placeId + ')');
	printjson(
		db.places.updateOne(
			{ placeId: installation.placeId },
			{ $set: installation.updates }
		)
	);
});