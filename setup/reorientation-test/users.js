var users = [
	{
		"email": "admintest@logibec.com",
		"lieuPratique": "00",
		"role": "admin",
		"nom": "Réorientation",
		"prenom": "Administrateur",
		"password": "$2a$10$Fxlc1eQJ5giRzMPVI3akGeHYdo5gSKoPrBHVPHbBlQHNqTFcqG0Ku",
		"telephone": "(800) 361-9659 #",
		"activated": true,
		"dateRegistered": "2019-01-01T00:00:00",
		"__v": 1,
		"failedLoginAttempts": 0,
		"lockHistory": [],
		"lockedUntil": null,
		"sessionToken": "9bd0849c687570f7eccc"
	}
];

var insertElement = function(elem) {
print('Adding/Updating: ' + elem.email);
printjson(db.users.replaceOne({"email":  elem.email}, elem, { upsert: true }));
};

//Inserts
print('--Users--');
users.forEach(insertElement);
users.forEach(insertElement);