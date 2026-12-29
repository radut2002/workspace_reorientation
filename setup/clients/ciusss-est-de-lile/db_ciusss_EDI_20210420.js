
//Establishment
var establishments = [{
	"name": "CIUSSS Est-de-l’Île-de-Montréal",
	"description": "CIUSSS de l’Est-de-l’Île-de-Montréal",
	"placeType": "ciusss",
	"placeId": "170",
	"registrable": false,
	"active": true,
	"address": "5415, boulevard de l'Assomption, Montréal, Québec H1T 2M4",
	"formattedAddress": "5415, boulevard de l'Assomption, Montréal, Québec H1T 2M4, Canada",
	"phone": "(514) 252-3400",
	"logoImage": "logo_CiusssEstDeLile.png",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": ["171", "172"],
	"parentPlaces": [],
	"licenseType": "full",
	"locale": "fr",
	"timezone": "America/New_York"
}];

//Hospitals
var hospitals = [
	{
		"name": "Hôpital Maisonneuve Rosemont",
		"description": "Hôpital Maisonneuve Rosemont",
		"placeType": "hospital",
		"placeId": "171",
		"registrable": true,
		"active": true,
		"address": "5415 Boulevard de l'Assomption, Montréal, Québec H1T 2M4",
		"formattedAddress": "5415 Boulevard de l'Assomption, Montréal, Québec H1T 2M4, Canada",
		"phone": "(514) 252-3400",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": ["170"],
		"sectorIds": []
	},
	{
		"name": "Hôpital Santa Cabrini",
		"description": "Hôpital Santa Cabrini",
		"placeType": "hospital",
		"placeId": "172",
		"registrable": true,
		"active": true,
		"address": "5655 rue Saint-Zotique Est, Montréal, Québec H1T 1P7",
		"formattedAddress": "5655 rue Saint-Zotique Est, Montréal, Québec H1T 1P7, Canada",
		"phone": "(514) 252-6000",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": ["170"],
		"sectorIds": []
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding: ' + elem.name);
	//printjson(db.places.insert(elem));
	//Insert or update?
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
}

//Inserts
print('--Establishment--');
establishments.forEach(insertPlace);

print('--Hospitals--');
hospitals.forEach(insertPlace);



