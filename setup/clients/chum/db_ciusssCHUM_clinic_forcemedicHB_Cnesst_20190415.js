// Clinics
var clinics = [
	{
		"placeId": "42",
		"updates": {
			"blockedHours": {
				"mon": [],
				"tue": [930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200],
				"wed": [],
				"thu": [930, 960],
				"fri": [930, 960],
				"sat": [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960],
				"sun": []
			}
		}
	}
];

print('--Clinics--');
clinics.forEach(function updateClinic(clinic) {

	print('Updating: ' + clinic.placeId);
	printjson(db.places.updateOne(
		{ placeId: clinic.placeId },
		{ $set: clinic.updates }
	));

});