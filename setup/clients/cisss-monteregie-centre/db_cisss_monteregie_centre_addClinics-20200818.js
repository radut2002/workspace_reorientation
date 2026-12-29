// Script to add two new clinics to the Monteregie-Centre CISSS + rename Azur clinics.
load('../../utils/moment.js');
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "America/New_York";

const installations = [
	{
		placeId: '71',
		updates: {
			childPlaces: [ '73', '78', '79', '80', '83', '84', '85', '87', '88', '150', '151' ]
		}
	}
];

const newClinics = [
    {
        "name": "Azur 4",
		"description": "Azur 4",
		"placeType": "clinic",
        "placeId": "150",
        "address": "2984 Boulevard Taschereau, suite 103 (rez-de-chaussée), Greenfield Park, Quebec J4V 2G9",
		"formattedAddress": "2984 Boulevard Taschereau, suite 103, Greenfield Park, Quebec J4V 2G9, Canada",
		"phone": "450-466-4333",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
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
        "name": "Azur 5",
		"description": "Azur 5",
		"placeType": "clinic",
        "placeId": "151",
        "address": "2984 Boulevard Taschereau, suite 103 (rez-de-chaussée), Greenfield Park, Quebec J4V 2G9",
		"formattedAddress": "2984 Boulevard Taschereau, suite 103, Greenfield Park, Quebec J4V 2G9, Canada",
		"phone": "450-466-4333",
		"schedules": [{
			"_id" : new ObjectId(),
			"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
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
			}
		}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"71"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic": false,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 120,
		"licenseType": "full"
    }
];

const clinicUpdates = [
    {
        placeId: '78',
        updates: {
            sisterClinics: [ '79', '80', '150', '151' ],
            name: 'Azur 1',
            description: 'Azur 1'
        }
    },
    {
        placeId: '79',
        updates: {
            name: 'Azur 2',
            description: 'Azur 2'
        }
    },
    {
        placeId: '80',
        updates: {
            name: 'Azur 3',
            description: 'Azur 3'
        }
    }
];

const sectorUpdates = [
    {
        sectorId: 14,
        updates: {
            clinicIds: [ '78', '79', '80', '150', '151' ]
        }
    }
]


/* Operations */

// Utility function to upsert a place by its place ID.
const upsertPlace = (place) => {
	print('Upserting place "' + place.name + '" (' + place.placeId + ')');
	printjson(
		db.places.replaceOne({ placeId: place.placeId }, place, { upsert: true })
	);
};

// Operations: Insert new clinics.
print('-- Clinics --');
newClinics.forEach(upsertPlace);

// Operations: Update existing clinics
clinicUpdates.forEach((clinic) => {
	print('Updating clinic ' + clinic.placeId);
	printjson(
		db.places.updateOne({ placeId: clinic.placeId }, { $set: clinic.updates })
	);
});

print('-- Sectors --');
// Operations: Update existing sectors
sectorUpdates.forEach(function(sector) {
	print('Updating sector ' + sector.sectorId);
	printjson(
		db.sectors.updateOne({ sectorId: sector.sectorId }, { $set: sector.updates })
	);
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
