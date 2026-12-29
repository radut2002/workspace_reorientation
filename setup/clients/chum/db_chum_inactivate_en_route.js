//Script for inactivation of EnRoute Clinics of CHUM

//Establishment, En route - Desjardins (22), En route - Griffintown (23)
var clinics = [
	{
		"name": "En route - Desjardins",
		"placeId": "22",
		"registrable": false,
		"active": false
	},
	{
		"name": "En route - Griffintown",
		"placeId": "23",
		"registrable": false,
		"active": false
	}
]


//Small function to insert with some output
var insertElement = function(elem) {
	print('Updating: ' + elem.name);
	printjson(db.places.updateOne({
		"placeId":  elem.placeId
	},
		{
			'$set': {
				'registrable': false,
				'active': false
			}
	},
	{
		upsert: true
	}));
}


print('--Clinics--');
clinics.forEach(insertElement);

print('--Users--');
printjson(db.users.updateMany({
	'lieuPratique': {'$in': ['22', '23']}
	},
	{'$set': {
		'activated': false,
		'deleted': true
	}
}));