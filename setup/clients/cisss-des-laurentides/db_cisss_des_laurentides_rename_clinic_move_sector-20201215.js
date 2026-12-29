load("../../utils/moment.js");

//clinics
const clinics = [
	{
		"placeId": "99",
		"updates": {
			"name": "Services péd. - Ste-Agathe",
			"description": "Services pédiatriques - Ste-Agathe"
		}
	},
];

//Sectors
var sectors = [
	{
		"sectorId": 29,
		"updates": {
			"clinicIds": ["95", "96", "97"]
		}
	},
	{
		"sectorId": 25,
		"updates": {
			"clinicIds": ["91", "92", "99"]
		}
	}
];

print('--Sectors--');
// Operations, update Sectors 
sectors.forEach(function (sector) {
	print('Updating Sectors "' + sector.sectorId + '"');
	printjson(
		db.sectors.updateOne(
			{sectorId: {$eq: sector.sectorId}},
			{$set: sector.updates}
		)
	);
});

print('--Clinics--');
// Operations, update Clinics
clinics.forEach(function (clinic) {
	print('Updating Clinics "' + clinic.placeId + '"');
	printjson(
		db.places.updateOne(
			{placeId: {$eq: clinic.placeId}},
			{$set: clinic.updates}
		)
	);
});

