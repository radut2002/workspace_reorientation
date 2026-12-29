

// Data: Installation updates
const places = [
	{
		placeIds: ['40','41','42','43','44','45','46','47','48','49','50','51','52','53','54','55','56','56','58','59'],
		updates: {
			region:{
				countryCode: 'FR',
				regionCode: 'NAQ',
			}
		}
	},
	{
		placeIds: ['20','21','22','23','24','25','26','27','30','31','32','34'],
		updates: {
			region:{
				countryCode: 'FR',
				regionCode: 'GES',
			}
		}
	},
	{
		placeIds: ['70','71','72','73','74','75'],
		updates: {
			region:{
				countryCode: 'FR',
				regionCode: 'NOR',
			}
		}
	}
];

regions = [
	{
		countryCode: "FR",
		countryName: "France",
		regionCode: "NOR",
		regionName: "Normandie"
	},
	{
		countryCode: "FR",
		countryName: "France",
		regionCode: "GES",
		regionName: "Grand Est"
	},
	{
		countryCode: "FR",
		countryName: "France",
		regionCode: "NAQ",
		regionName: "Nouvelle-Aquitaine"
	}
]


// Operations: Update installations.
print('-- Places --');
places.forEach(function(place) {
	print('Updating places "' + place.placeIds );
	printjson(
		db.places.updateMany(
			{ placeId: {$in: place.placeIds} },
			{ $set: place.updates }
		)
	);
});

//Small function to insert with some output
var insertRegion = function(elem) {
	print('Adding: ' + elem.regionName);
	printjson(db.administrative_regions.insert(elem));
}

print('--Administrative Regions--');
regions.forEach(insertRegion);