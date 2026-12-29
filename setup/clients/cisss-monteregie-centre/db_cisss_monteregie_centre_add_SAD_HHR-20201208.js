//Script for places creation for the cisss Monteregie-centre client
load("../../utils/moment.js");
//Installations
var installations = [
	{
		"name": "SAD-CLSC VDF",
		"description": "SAD-CLSC VDF",
		"placeType": "hospital",
		"placeId": "153",
		"registrable": true,
		"active": true,
		"address": "320 Boulevard Séminaire Nord, Saint-Jean sur Richelieu, QC, J3B 5K9",
		"formattedAddress": "20 Boulevard Séminaire Nord, Saint-Jean sur Richelieu, QC, J3B 5K9 Canada",
		"phone": "450-358-2578",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "70" ],
		"sectorIds": [ 19 ],
		"doctorRedirection": false
	}
];

var existingInstallations = [
	{
		"placeId": "110",
		"updates": {
			"name": "SAD-CHCL-paramédecine",
			"description": "SAD-CHCL-paramédecine",
		}
	}
]

//Établissements
var existingEtabs = [
	{
		"placeId": "70",
		"updates": {
			"childPlaces": [ "71", "72", "110", "153" ]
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

// Operations, update existing installations
existingInstallations.forEach(function(item) {
	print('Updating Installations "' + item.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: item.placeId }},
			{ $set: item.updates }
		)
	);
});