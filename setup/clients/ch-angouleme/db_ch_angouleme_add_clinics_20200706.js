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
				"42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55"
			],
			sectorIds: [ 7, 5, 6, 8, 9 ]
		}
	}
];

//Clinics
var clinics = [
	{
		"name": "CM Maison D’ardoise 1",
		"description": "Cabinet Médical De La Maison D’ardoise 1",
		"placeType": "clinic",
		"placeId": "54",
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
		"address": "2 Avenue de Montbron, 16340 L’Isle-d’Espagnac",
		"formattedAddress": "2 Avenue de Montbron, 16340 L’Isle-d’Espagnac, France",
		"phone": "05 45 69 37 25",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": ["55"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
	},
	{
		"name": "CM Maison D’ardoise 2",
		"description": "Cabinet Médical De La Maison D’ardoise 2",
		"placeType": "clinic",
		"placeId": "55",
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
		"address": "2 Avenue de Montbron, 16340 L’Isle-d’Espagnac",
		"formattedAddress": "2 Avenue de Montbron, 16340 L’Isle-d’Espagnac, France",
		"phone": "05 45 69 37 25",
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

var existingClinics = [
	{
		placeId: "43",
		updates: {
			name: "CM de la Clé d’Or 1",
			description: "Cabinet médical de la Clé d’Or 1",
			address: "39 BIS Rue de la Clef d’Or, 16410 Dignac",
			formattedAddress: "39 BIS Rue de la Clef d’Or, 16410 Dignac, France",
		}
	},
	{
		placeId: "48",
		updates: {
			name: "CM de la Clé d’Or 2",
			description: "Cabinet médical de la Clé d’Or 2",
			address: "39 BIS Rue de la Clef d’Or, 16410 Dignac",
			formattedAddress: "39 BIS Rue de la Clef d’Or, 16410 Dignac, France",
		}
	},
	{
		placeId: "45",
		updates: {
			name: "M. de santé de Ruelle 1",
		}
	},
	{
		placeId: "50",
		updates: {
			name: "M. de santé de Ruelle 2",
		}
	},
	{
		placeId: "52",
		updates: {
			name: "SCM GM La Rochefoucauld 1",
		}
	},
	{
		placeId: "53",
		updates: {
			name: "SCM GM La Rochefoucauld 2",
		}
	},
]


// Data:  sectors.
const existingSectors = [
	{
		sectorId: 5,
		updates: {
			language: {
				fr: {
					name: 'Champniers',
					description: 'Champniers'
				}
			}
		}
	},
	{
		sectorId: 6,
		updates: {
			language: {
				fr: {
					name: 'Dignac',
					description: 'Dignac'
				}
			}
		}
	},
	{
		sectorId: 7,
		updates: {
			language: {
				fr: {
					name: 'Angoulême-Centre',
					description: 'Angoulême-Centre'
				}
			}
		}
	},
	{
		sectorId: 8,
		updates: {
			language: {
				fr: {
					name: 'Ruelle-sur-Touvre',
					description: 'Ruelle-sur-Touvre'
				}
			},
			clinicIds: ['45', '50', '54', '55']
		}
	},
	{
		sectorId: 9,
		updates: {
			language: {
				fr: {
					name: 'La Rochefoucauld',
					description: 'La Rochefoucauld'
				}
			}
		}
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

// Operations, update existing clinics
existingClinics.forEach(function(clinic) {
	print('Updating Clinic "' + clinic.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: {
				$eq: clinic.placeId }},
			{ $set: clinic.updates }
		)
	);
});
// Operations: Insert new sectors.
print('-- Sectors --');
existingSectors.forEach(function(sector) {
	print('Upserting sector "' + '" (' + sector.sectorId + ')');
	printjson(
		db.sectors.updateOne(
			{ sectorId: sector.sectorId  },
			{ $set: sector.updates }
		)
	);
});

// Operations: Update installations.
print('-- Installations --');
installations.forEach(function(installation) {
	print('Updating installation "' + installation.placeId );
	printjson(
		db.places.updateOne(
			{ placeId: installation.placeId },
			{ $set: installation.updates }
		)
	);
});