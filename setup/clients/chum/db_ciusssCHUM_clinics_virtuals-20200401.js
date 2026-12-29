//Script for places creation for the cisss Monteregie-centre client
load("../../utils/moment.js");
//Installations
var installations = [
	{
		"placeId": "21",
		"updates": {
			"childPlaces": [ "22", "23", "06", "11", "24", "25", "26", "27", "28", "29", "30", "41", "42", "43", "44" ],
			"sectorIds": [ 23, 4, 5, 6, 8, 7 ]
		}
	},
];


//new Clinics
var newClinics = [
	{
		"name": "Maison 1 (CHUM)",
		"description": "Maison (CHUM)",
		"placeType": "clinic",
		"placeId": "27",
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
		"address": "850 Rue Saint-Denis, Montréal, QC H2X 0A9",
		"formattedAddress": "850 Rue Saint-Denis, Montréal, QC H2X 0A9, Canada",
		"phone": "000 000-0000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"21"
		],
		"sisterClinics": ["28", "29", "30"],
		"sisterClinicType": null,
		"plannedHours": [],
		"supportPandemic" : true,
		"home" : true
	},
	{
		"name": "Maison 2 (CHUM)",
		"description": "Maison (CHUM)",
		"placeType": "clinic",
		"placeId": "28",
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
		"address": "850 Rue Saint-Denis, Montréal, QC H2X 0A9",
		"formattedAddress": "850 Rue Saint-Denis, Montréal, QC H2X 0A9, Canada",
		"phone": "000 000-0000",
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
		"supportPandemic" : true,
		"home" : true
	},
	{
		"name": "Maison 3 (CHUM)",
		"description": "Maison (CHUM)",
		"placeType": "clinic",
		"placeId": "29",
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
		"address": "850 Rue Saint-Denis, Montréal, QC H2X 0A9",
		"formattedAddress": "850 Rue Saint-Denis, Montréal, QC H2X 0A9, Canada",
		"phone": "000 000-0000",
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
		"supportPandemic" : true,
		"home" : true
	},
	{
		"name": "Maison 4 (CHUM)",
		"description": "Maison (CHUM)",
		"placeType": "clinic",
		"placeId": "30",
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
		"address": "850 Rue Saint-Denis, Montréal, QC H2X 0A9",
		"formattedAddress": "850 Rue Saint-Denis, Montréal, QC H2X 0A9, Canada",
		"phone": "000 000-0000",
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
		"supportPandemic" : true,
		"home" : true
	}
];


//Sectors
// New Sectors
var newSectors = [
	{
		"sectorId": 23,
		"language": {
			"fr": {
				"name": "Secteur COVID-19 (CHUM)",
				"description": "Secteur COVID-19 (CHUM)"
			},
			"en": {
				"name": "COVID-19 Sector (CHUM)",
				"description": "COVID-19 Sector (CHUM)"
			},
		},
		"clinicIds":["27", "28", "29", "30"],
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