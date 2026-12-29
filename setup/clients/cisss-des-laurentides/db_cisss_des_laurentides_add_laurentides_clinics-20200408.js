load("../../utils/moment.js");

//Installations
const installations = [
	{
		"placeId": "52",
		"updates": {
			"childPlaces": ["67", "68", "69", "93", "94"],
			"sectorIds": [28, 24, 27]
		}
	},
];

const sectors = [
	{
		"sectorId": 24,
		"updates": {
			"clinicIds": ["68", "94"],
			"language": {
				"fr": {
					"name": "Secteur St-Jérôme Nord",
					"description": "Secteur St-Jérôme Nord"
				},
				"en": {
					"name": "St-Jérôme North Sector",
					"description": "St-Jérôme North Sector"
				}
			}
		}
	}
];

const newSectors = [
	{
		"sectorId": 28,
		"clinicIds": ["69", "93"],
		"language": {
			"fr": {
				"name": "Secteur St-Jérôme Sud",
				"description": "Secteur St-Jérôme Sud"
			},
			"en": {
				"name": "St-Jérôme South Sector",
				"description": "St-Jérôme South Sector"
			}
		},
		"supportPandemic": false
	}


];


const clinics = [
	{
		"name": "Clinique médicale St-Antoine",
		"description": "Clinique médicale St-Antoine",
		"placeType": "clinic",
		"placeId": "93",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({
					years: 2015,
					months: 6,
					days: 15,
					hours: 0,
					minutes: 0,
					seconds: 0,
					milliseconds: 0
				}).toDate(),
				"dateTo": new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 480,
						"close": 1230
					},
					"tue": {
						"open": 480,
						"close": 1230
					},
					"wed": {
						"open": 480,
						"close": 1230
					},
					"thu": {
						"open": 480,
						"close": 1230
					},
					"fri": {
						"open": 480,
						"close": 1230
					},
					"sat": {
						"open": 540,
						"close": 1230
					},
					"sun": {
						"open": 540,
						"close": 1230
					},
					"holiday": {
						"open": 540,
						"close": 1230
					}
				},
				"blockedHours": {
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sat": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sun": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"holiday": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230]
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
			}
		],
		"address": "305 Rue du Docteur-Charles-Léonard, bureau 300, Saint-Jérôme, Quebec J7Z 5H9",
		"formattedAddress": "305 Rue du Docteur-Charles-Léonard, bureau 300, Saint-Jérôme Quebec J7Z 5H9, Canada",
		"phone": "450-432-3308",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"52"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	},
	{
		"name": "GMF-U Saint-Jérôme",
		"description": "GMF-U Saint-Jérôme",
		"placeType": "clinic",
		"placeId": "94",
		"schedules": [
			{
				"_id": new ObjectId(),
				"dateFrom": moment().set({
					years: 2015,
					months: 6,
					days: 15,
					hours: 0,
					minutes: 0,
					seconds: 0,
					milliseconds: 0
				}).toDate(),
				"dateTo": new Date(8640000000000000),
				"hours": {
					"mon": {
						"open": 480,
						"close": 1230
					},
					"tue": {
						"open": 480,
						"close": 1230
					},
					"wed": {
						"open": 480,
						"close": 1230
					},
					"thu": {
						"open": 480,
						"close": 1230
					},
					"fri": {
						"open": 480,
						"close": 1230
					},
					"sat": {
						"open": 540,
						"close": 1230
					},
					"sun": {
						"open": 540,
						"close": 1230
					},
					"holiday": {
						"open": 540,
						"close": 1230
					}
				},
				"blockedHours": {
					"mon": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"tue": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"wed": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"thu": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"fri": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sat": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"sun": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230],
					"holiday": [480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230]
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
			}
		],
		"address": "1000 Rue Labelle, bureau 2100, Saint-Jérôme, Quebec J7Z 5N6",
		"formattedAddress": "1000 Rue Labelle, bureau 2100, Saint-Jérôme, Quebec J7Z 5N6, Canada",
		"phone": "450-569-4860",
		"holidays": [],
		"punctualClosures": [],
		"excludedPathologies": [],
		"registrable": false,
		"active": false,
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [
			"52"
		],
		"sisterClinics": [],
		"sisterClinicType": "GENERIC",
		"plannedHours": [],
		"supportPandemic": false,
		"home": false
	}
];


//Small functions to insert with some output
const insertSector = function (elem) {
	print('Adding/Updating:' + elem.sectorId);
	printjson(db.sectors.replaceOne({"sectorId": elem.sectorId}, elem, {upsert: true}));
}

//Small functions to insert with some output
const insertPlace = function (elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId": elem.placeId}, elem, {upsert: true}));
}

print('--Installations--');
// Operations, update Installations for new clinics and new sector
installations.forEach(function (installation) {
	print('Updating Installation "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{placeId: {$eq: installation.placeId}},
			{$set: installation.updates}
		)
	);
});

print('--existing sectors--');
// Operations, update sectors for new clinics
sectors.forEach(function (sector) {
	print('Updating Sector "' + sector.sectorId + '"');
	printjson(
		db.sectors.updateOne(
			{sectorId: {$eq: parseInt(sector.sectorId)}},
			{$set: sector.updates}
		)
	);
});

print('--new sectors--');
newSectors.forEach(insertSector);

print('--Clinics--');
clinics.forEach(insertPlace);
