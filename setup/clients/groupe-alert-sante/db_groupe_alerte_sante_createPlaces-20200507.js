//Script for places creation for the Groupe Alerte Santé client

//Establishment
var establishments = [
	{
		"name": "Groupe Alerte Santé (Établissement)",
		"description": "Groupe Alerte Santé (Établissement)",
		"placeType": "ciusss",
		"placeId": "130",
		"registrable": false,
		"active": true,
		"address": "440 Boulevard Ste-Foy, Longueuil, Québec J4J 5G5",
		"formattedAddress": "440 Boulevard Ste-Foy, Longueuil, Québec J4J 5G5, Canada",
		"phone": "450-679-0911",
		"logoImage": "logo_groupeAlerteSante.png",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": ["131"],
		"parentPlaces": [],
		"licenseType": "full",
		"locale": "fr",
		"timezone": "America/New_York"
	}
];

//Hospitals
var hospitals = [
	{
		"name": "Groupe Alerte Santé (Installation)",
		"description": "Groupe Alerte Santé (Installation)",
		"placeType": "hospital",
		"placeId": "131",
		"registrable": true,
		"active": true,
		"address": "440 Boulevard Ste-Foy, Longueuil, Québec J4J 5G5",
		"formattedAddress": "440 Boulevard Ste-Foy, Longueuil, Québec J4J 5G5, Canada",
		"phone": "450-679-0911",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "130" ],
		"sectorIds": [37, 38]
	}
];

//Clinics
var existingClinics = [];

//Sectors
// New Sectors
var newSectors = [
	{
		"sectorId": 37,
		"language": {
			"fr": {
				"name": "Secteur DEMJE",
				"description": "Ambulances Demers secteur Saint-Jean"
			},
			"en": {
				"name": "DEMJE Sector",
				"description": "Ambulances Demers Saint-Jean sector"
			},
		},
		"clinicIds":[ "76", "86" ]
	},
	{
		"sectorId": 38,
		"language": {
			"fr": {
				"name": "Secteur GFP",
				"description": "Secteur Greenfield Park"
			},
			"en": {
				"name": "GFP sector",
				"description": "Greenfield Park sector"
			},
		},
		"clinicIds":[ "78",  "79", "80" ]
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

// Operations, update existing clinics
existingClinics.forEach(function(clinic) {
	print('Updating Clinic "' + clinic.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: clinic.placeId }},
			{ $set: clinic.updates }
		)
	);
});

print('--Sectors--');
newSectors.forEach(function(sector) {
	print('Adding/Updating: ' + sector.language.fr.name);
	printjson(db.sectors.replaceOne({"sectorId":  sector.sectorId}, sector, { upsert: true }));
});