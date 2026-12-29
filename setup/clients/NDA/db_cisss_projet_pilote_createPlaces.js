//Script for places creation for the NDA client (Projet pilote). These places are fake.

//Establishment
var establishments = [
	{
		"name": "Etablissement projet pilote",
		"description": "Etablissement projet pilote",
		"placeType": "ciusss",
		"placeId": "40",
		"registrable": false,
		"active": true,
		"address": "3800 Chemin Queen Mary, Montréal, QC H3V 1H6",
		"formattedAddress": "3800 Chemin Queen Mary, Montréal, QC H3V 1H6, Canada",
		"phone": "514-555-5555",
		"logoImage": "logo_generic.png",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "41" ],
		"parentPlaces": [],
		"licenseType": "full",
		"locale": "fr",
		"timezone": "America/New_York"
	}
];

//Hospitals
var hospitals = [
	{
		"name": "Projet pilote",
		"description": "Projet pilote",
		"placeType": "hospital",
		"placeId": "41",
		"registrable": true,
		"active": true,
		"address": "3800 Chemin Queen Mary, Montréal, QC H3V 1H6",
		"formattedAddress": "3800 Chemin Queen Mary, Montréal, QC H3V 1H6, Canada",
		"phone": "514-555-5555",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [ "42", "43"],
		"parentPlaces": [ "40" ],
		"sectorIds": [ 6 ]
	}
];

//Clinics
var clinics = [
	{
		"name": "Clinique Pilote 1",
		"description": "Clinique Pilote 1",
		"placeType": "clinic",
		"placeId": "42",
		"schedules": [
			{
				"hours": {
					"mon": {
						"open": 480,
						"close": 1020
					},
					"tue": {
						"open": 480,
						"close": 1020
					},
					"wed": {
						"open": 480,
						"close": 1020
					},
					"thu": {
						"open": 480,
						"close": 1020
					},
					"fri": {
						"open": 480,
						"close": 1020
					},
					"sat": {
						"open": 480,
						"close": 1020
					},
					"sun": {
						"open": 480,
						"close": 1020
					},
					"holiday": {
						"open": 480,
						"close": 480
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
					"mon": 17,
					"tue": 17,
					"wed": 17,
					"thu": 17,
					"fri": 17,
					"sat": 17,
					"sun": 17,
					"holiday": 0
				},
				"dateFrom": new Date("2015-06-15T04:00:00.000Z"),
				"dateTo": new Date(8640000000000000),
				"approvalDate": null,
				"approvedFrom": "",
				"_id": new ObjectId()
			}
		],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "3198 Ontario St E, Montreal, Quebec H1W 1P2",
		"formattedAddress": "3198 Ontario St E, Montreal, Quebec H1W 1P2, Canada",
		"phone": "514-555-5555",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	},
	{
		"name": "Clinique Pilote 2",
		"description": "Clinique Pilote 2",
		"placeType": "clinic",
		"placeId": "43",
		"schedules": [
			{
				"hours": {
					"mon": {
						"open": 480,
						"close": 1020
					},
					"tue": {
						"open": 480,
						"close": 1020
					},
					"wed": {
						"open": 480,
						"close": 1020
					},
					"thu": {
						"open": 480,
						"close": 1020
					},
					"fri": {
						"open": 480,
						"close": 1020
					},
					"sat": {
						"open": 480,
						"close": 1020
					},
					"sun": {
						"open": 480,
						"close": 1020
					},
					"holiday": {
						"open": 480,
						"close": 480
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
					"mon": 17,
					"tue": 17,
					"wed": 17,
					"thu": 17,
					"fri": 17,
					"sat": 17,
					"sun": 17,
					"holiday": 0
				},
				"dateFrom": new Date("2015-06-15T04:00:00.000Z"),
				"dateTo": new Date(8640000000000000),
				"approvalDate": null,
				"approvedFrom": "",
				"_id": new ObjectId()
			}
		],
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": true,
		"active": true,
		"address": "263 Rue Saint Viateur O, Montréal, QC H2V 1Y1",
		"formattedAddress": "263 Rue Saint Viateur O, Montréal, QC H2V 1Y1, Canada",
		"phone": "514-555-5555",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"41"
		],
		"sisterClinics": [],
		"sisterClinicType": null,
		"plannedHours": []
	}
];

//Sectors
var sectors = [
	{
		"sectorId": 6,
		"language": {
			"fr": {
				"name": "Secteur projet pilote",
				"description": "Secteur projet pilote"
			},
			"en": {
				"name": "Pilot project sector",
				"description": "Pilot project sector"
			},
		},
		"clinicIds":["42", "43"]
	}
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

sectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});