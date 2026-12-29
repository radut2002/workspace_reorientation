//Script for places creation for angouleme client
load("../../utils/moment.js");
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "Europe/Paris";

// Data: Installation updates
const installations = [
	{
		placeId: '21',
		updates: {
			childPlaces: [ "30", "31", "32", "35","36","37"]
		}
	},
	{
		placeId: '23',
		updates: {
			childPlaces: ["34", "38"]
		}
	}
];

//Clinics
var clinics = [
	{
		"name": "CMSI du Grand Nancy (2)",
		"description": "CMSI du Grand Nancy",
		"placeType": "clinic",
		"placeId": "35",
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
		"address": "7 rue Parmentier 54270 Essey-lès-Nancy",
		"formattedAddress": "7 rue Parmentier 54270 Essey-lès-Nancy, France",
		"phone": "03 83 18 83 67",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "21" ],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120
	},
	{
		"name": "Le 31 (2)",
		"description": "Le 31 (Maison Médicale de Garde)",
		"placeType": "clinic",
		"placeId": "36",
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
		"registrable": false,
		"active": false,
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
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120
	},
	{
		"name": "SOS Médecins (2)",
		"description": "SOS Médecins",
		"placeType": "clinic",
		"placeId": "37",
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
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120
	},
	{
		"name": "CMSI Épinal (2)",
		"description": "CMSI Épinal",
		"placeType": "clinic",
		"placeId": "38",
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
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120
	}
];

var existingClinics = [
	{
		placeId: "30",
		updates: {
			name: "CMSI du Grand Nancy (1)",
			sisterClinics: ["35"],
		}
	},
	{
		placeId: "31",
		updates: {
			name: "Le 31 (1)",
			sisterClinics: ["36"],
		}
	},
	{
		placeId: "32",
		updates: {
			name: "SOS Médecins (1)",
			sisterClinics: ["37"],
		}
	},
	{
		placeId: "34",
		updates: {
			name: "CMSI Épinal (1)",
			sisterClinics: ["38"],
		}
	}
];

// Data:  sectors
const existingSectors = [
	{
		sectorId: 1,
		updates: {
			clinicIds: ['31', '36']
		}
	},
	{
		sectorId: 2,
		updates: {
			clinicIds: ['30', '35']
		}
	},
	{
		sectorId: 3,
		updates: {
			clinicIds: ['32', '37']
		}
	},
	{
		sectorId: 4,
		updates: {
			clinicIds: ['34', '38']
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

// Operations: update existing sectors.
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