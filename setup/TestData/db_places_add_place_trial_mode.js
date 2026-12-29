// call sample : mongo reorientation-local db_places_add_place_trial_mode.js


// Insert a new CIUSSS with the trial mode.
printjson(
	db.places.insert({
		"name": "CIUSSS Nord-de-l'Île-de-Montréal TRIAL",
		"description": "CIUSSS du Nord-de-l'Île-de-Montréal TRIAL",
		"placeType": "ciusss",
		"placeId": "27",
		"hours": {},
		"holidays": [],
		"punctualClosures": [],
		"punctualOpenings": [],
		"__v": 0,
		"childPlaces": ["01"],
		"parentPlaces": [],
		"registrable": false,
		"active": true,
		"logoImage": "logo_CiusssNordDeIle.png",
		"excludedPathologies": [],
		"sendEmail": false,
		"ownPatientOnly": false,
		"csstPatientOnly": false,
		"sisterClinics": [],
		"locale": "en",
		"address": "555 boul. Gouin Ouest, Montréal, H3L 3W3",
		"formattedAddress": "555 Boul Gouin O, Montréal, QC H3L 3W3, Canada",
		"location": {
			"type": "Point",
			"coordinates": [-73.68752359999999, 45.5473608]
		},
		"licenseType": "trial"
	})
);

// Adding the new hospital as parent place to HSCM
var item = db.places.findOne({"placeId": "01"});
if (item) {
	item.parentPlaces.push("27"); // pushing the ciuss id to HSCM's parent place id
	printjson(db.places.replaceOne({"placeId": item.placeId}, item));
} else {
	print('didn\'t find any places matching placeId 03');
}


// Inserting a new user that is for the new establishment.
printjson(
	db.users.insert({
		"email": "ciuss-nord-trial-gestetablissement@logibec.com",
		"nom": "gestEtablissement",
		"prenom": "ciuss-nord TRIAL",
		"password": "$2a$10$IZtQ6HRWsqFfxAznr9Xoh.NV9vggPza9hsRzkEE7iw3tqQOCpAjbe",
		"telephone": "(000) 000-0000 #",
		"activated": true,
		"lieuPratique": "27",
		"role": "gestEtablissement",
		"dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
		"hasEmail": true,
		"locale": "fr"
	})
);
