load("../../utils/moment.js");

//new clinic placeId 99
//Installations
const installations = [
	{
		"placeId": "71",
		"updates": {
			"childPlaces": ["73", "78", "79", "80", "83", "84", "85", "87", "88", "150", "151", "152"]
		}
	},
];

//Clinics
var clinics = [
	{
		"name": "Clinique ext. péd. HCLM",
		"description": "Clinique externe de pédiatrie de HCLM",
		"placeType": "clinic",
		"placeId": "152",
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
		"address": "3120 boulevard Taschereau, 1er Étage, Local AS-140, Greenfield Park, QC, J4V 2H1",
		"formattedAddress": "3120 boulevard Taschereau, 1er Étage, Local AS-140, Greenfield Park, QC J4V 2H1, Canada",
		"phone": "450-456-5436",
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
		"supportPandemic": true,
		"home": false,
		"appointmentType": "regular",
		"automaticClosureDelay": 30,
		"licenseType": "full"
	}
]

//Sectors
var sectors = [
	{
		"sectorId": 15,
		"updates": {
			"clinicIds":["83", "87", "152"]
		}
	}
]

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
	printjson(
		db.sectors.updateOne(
			{ sectorId: { $eq: sector.sectorId } },
			{ $set: sector.updates }
		)
	);
});


print('--Clinics--');
clinics.forEach(insertPlace);