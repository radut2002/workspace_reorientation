//Script for places creation for the cisss Monteregie-centre client
load("../../utils/moment.js");
//Installations
var installations = [
	{
		"name": "SAD-paramédecine",
		"description": "SAD-paramédecine",
		"placeType": "hospital",
		"placeId": "110",
		"registrable": true,
		"active": true,
		"address": "5811 boulevard Taschereau, Brossard, QC, J4Z 1A5",
		"formattedAddress": "5811 boulevard Taschereau, Brossard, QC J4Z 1A5, Canada",
		"phone": "450-462-5120",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "70" ],
		"sectorIds": [ 14 ]
	}
];

var existingEtabs = [
	{
		"placeId": "70",
		"updates": {
			"childPlaces": [ "71", "72", "110" ]
		}
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding/Updating:' + elem.name);
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
};

//Inserts
// Operations, update Installations
print('--Installations--');
installations.forEach(insertPlace);

// Operations, update existing etabs
existingEtabs.forEach(function(etab) {
	print('Updating Etab "' + etab.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: etab.placeId }},
			{ $set: etab.updates }
		)
	);
});