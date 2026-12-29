load("../../utils/moment.js");
load("../../utils/moment-timezone.js");
load("../../utils/moment-timezone-utils.js");
const tzid = "Europe/Paris";

//Establishment
var establishments = [{
	"name": "CHI Redon-Carentoir (Établissement)",
	"description": "Centre Hospitalier Intercommunal Redon-Carentoir",
	"placeType": "ciusss",
	"placeId": "80",
	"registrable": false,
	"active": true,
	"address": "8 Avenue Etienne Gascon, 35603 Redon",
	"formattedAddress": "8 Avenue Etienne Gascon, 35603 Redon, France",
	"phone": "02 99 71 79 20",
	"logoImage": "logo_CHIRedon.png",
	"sendEmail": true,
	"ownPatientOnly": false,
	"csstPatientOnly": false,
	"childPlaces": [ "81" ],
	"parentPlaces": [],
	"licenseType": "full",
	"locale": "fr-fr",
	"timezone": tzid,
	"region": {
		"countryCode": "FR",
		"regionCode": "BRE"
	}
}];

//Hospitals
var hospitals = [
	{
		"name": "CHI Redon-Carentoir",
		"description": "Centre Hospitalier Intercommunal Redon-Carentoir",
		"placeType": "hospital",
		"placeId": "81",
		"registrable": true,
		"active": true,
		"address": "8 Avenue Etienne Gascon, 35603 Redon",
		"formattedAddress": "8 Avenue Etienne Gascon, 35603 Redon, France",
		"phone": "02 99 71 79 20",
		"sendEmail": true,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"childPlaces": [],
		"parentPlaces": [ "80" ],
		"sectorIds": [ ],
		"region": {
			"countryCode": "FR",
			"regionCode": "BRE"
		}
	}
];

var regions = [
	{
		"countryCode": "FR",
		"countryName": "France",
		"regionCode": "BRE",
		"regionName": "Bretagne"
	},
	{
		"countryCode": "FR",
		"countryName": "France",
		"regionCode": "PDL",
		"regionName": "Pays de la Loire"
	}
];

//Small function to insert with some output
var insertPlace = function(elem) {
	print('Adding: ' + elem.name);
	//printjson(db.places.insert(elem));
	//Insert or update?
	printjson(db.places.replaceOne({"placeId":  elem.placeId}, elem, { upsert: true }));
}

//Small function to insert with some output
var insertRegion = function(elem) {
	print('Adding: ' + elem.regionName);
	printjson(db.administrative_regions.replaceOne({"regionCode":  elem.regionCode}, elem, { upsert: true }));
}

print('--Administrative Regions--');
regions.forEach(insertRegion);

//Inserts
print('--Establishment--');
establishments.forEach(insertPlace);

print('--Hospitals--');
hospitals.forEach(insertPlace);
