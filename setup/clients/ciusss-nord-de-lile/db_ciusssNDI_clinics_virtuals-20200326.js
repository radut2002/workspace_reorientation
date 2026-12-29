//Script for places creation for the cisss Monteregie-centre client
load("../../utils/moment.js");
//Installations
var installations = [
	{
		"placeId": "01",
		"updates": {
			"childPlaces": [ "02", "03", "04", "14", "15", "16", "17" ],
			"sectorIds": [ 22, 1, 2, 3 ]
		}
	},
	{
		"placeId": "05",
		"updates": {
			"childPlaces": [ "06", "07", "08", "14", "15", "16", "17" ],
			"sectorIds": [ 22, 2, 1, 3 ]
		}
	},
	{
		"placeId": "09",
		"updates": {
			"childPlaces": [ "10", "11", "13", "14", "15", "16", "17" ],
			"sectorIds": [ 22, 3, 1, 2 ]
		}
	}
];


//new Clinics
var newClinics = [
	{
		"name": "Maison 1 (NIM)",
		"description": "Maison (NIM)",
		"placeType": "clinic",
		"placeId": "14",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 420,
						"close": 1320
					},
					"tue": {
						"open": 420,
						"close": 1320
					},
					"wed": {
						"open": 420,
						"close": 1320
					},
					"thu": {
						"open": 420,
						"close": 1320
					},
					"fri": {
						"open": 420,
						"close": 1320
					},
					"sat": {
						"open": 420,
						"close": 1320
					},
					"sun": {
						"open": 420,
						"close": 1320
					},
					"holiday": {
						"open": 420,
						"close": 1320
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
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4",
		"formattedAddress": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4, Canada",
		"phone": "000 000-0000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"01"
		],
		"sisterClinics": ["15", "16", "17"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic" : true,
		"home" : true
	},
	{
		"name": "Maison 2 (NIM)",
		"description": "Maison (NIM)",
		"placeType": "clinic",
		"placeId": "15",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 420,
						"close": 1320
					},
					"tue": {
						"open": 420,
						"close": 1320
					},
					"wed": {
						"open": 420,
						"close": 1320
					},
					"thu": {
						"open": 420,
						"close": 1320
					},
					"fri": {
						"open": 420,
						"close": 1320
					},
					"sat": {
						"open": 420,
						"close": 1320
					},
					"sun": {
						"open": 420,
						"close": 1320
					},
					"holiday": {
						"open": 420,
						"close": 1320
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
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4",
		"formattedAddress": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4, Canada",
		"phone": "000 000-0000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"01"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic" : true,
		"home" : true
	},
	{
		"name": "Maison 3 (NIM)",
		"description": "Maison (NIM)",
		"placeType": "clinic",
		"placeId": "16",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 420,
						"close": 1320
					},
					"tue": {
						"open": 420,
						"close": 1320
					},
					"wed": {
						"open": 420,
						"close": 1320
					},
					"thu": {
						"open": 420,
						"close": 1320
					},
					"fri": {
						"open": 420,
						"close": 1320
					},
					"sat": {
						"open": 420,
						"close": 1320
					},
					"sun": {
						"open": 420,
						"close": 1320
					},
					"holiday": {
						"open": 420,
						"close": 1320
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
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4",
		"formattedAddress": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4, Canada",
		"phone": "000 000-0000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"01"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic" : true,
		"home" : true
	},
	{
		"name": "Maison 4 (NIM)",
		"description": "Maison (NIM)",
		"placeType": "clinic",
		"placeId": "17",
		"schedules": [
			{
				"_id" : new ObjectId(),
				"dateFrom" : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
				"dateTo" : new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 420,
						"close": 1320
					},
					"tue": {
						"open": 420,
						"close": 1320
					},
					"wed": {
						"open": 420,
						"close": 1320
					},
					"thu": {
						"open": 420,
						"close": 1320
					},
					"fri": {
						"open": 420,
						"close": 1320
					},
					"sat": {
						"open": 420,
						"close": 1320
					},
					"sun": {
						"open": 420,
						"close": 1320
					},
					"holiday": {
						"open": 420,
						"close": 1320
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
					"mon": 30,
					"tue": 30,
					"wed": 30,
					"thu": 30,
					"fri": 30,
					"sat": 30,
					"sun": 30,
					"holiday": 30
				}
			}],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": true,
		"address": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4",
		"formattedAddress": "5400 Boulevard Gouin Ouest, Montréal, Québec H4J 1C4, Canada",
		"phone": "000 000-0000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"01"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic" : true,
		"home" : true
	}
];


//Sectors
// New Sectors
var newSectors = [
	{
		"sectorId": 22,
		"language": {
			"fr": {
				"name": "Secteur COVID-19 (NIM)",
				"description": "Secteur COVID-19 (NIM)"
			},
			"en": {
				"name": "COVID-19 Sector (NIM)",
				"description": "COVID-19 Sector (NIM)"
			},
		},
		"clinicIds":["14", "15", "16", "17"],
		"supportPandemic" : true
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
};

//Inserts
print('--Installations--');
// Operations, update Installations for new clinics and new sector
installations.forEach(function(installation) {
	print('Updating Installation "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId }},
			{ $set: installation.updates }
		)
	);
});

print('--Clinics--');
newClinics.forEach(insertPlace);

print('--Sectors--');
newSectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});