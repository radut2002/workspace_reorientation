// Script to update installation and cleanup fake installations.
// - update the installations
// - remove fake installations
//To run after the release

// Data
var installations = [
	{
		placeId: '20',
		updates: {
			childPlaces: [ "21" ]
		}
	},
	{
		placeId: '21',
		updates: {
			childPlaces: [ "22", "23", "06", "11", "24", "25", "41", "42", "43", "44"]
		}
	}
];

// Operations
installations.forEach(function(installation) {
	print('Updating place "' + installation.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: { $eq: installation.placeId }},
			{ $set: installation.updates }
		)
	);
});


print('Delete fake installations"');
db.places.deleteMany( { placeId: { $in: ["31", "32", "40"] }} );