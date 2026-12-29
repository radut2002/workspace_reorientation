//Script for sectors modifications for angouleme client

// Data: Installation updates
const installations = [
	{
		placeId: '41',
		updates: {
			childPlaces: ["42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59"],
			sectorIds: [ 7, 11, 5, 6, 8]
		}
	}
];
var existingClinics = [
	{
		placeId: "52",
		updates: {
			name: "SCM GM La Roche 1"
		}
	},
	{
		placeId: "53",
		updates: {
			name: "SCM GM La Roche 2"
		}
	},
	{
		placeId: "56",
		updates: {
			name: "MM de Vars 1"
		}
	},
	{
		placeId: "57",
		updates: {
			name: "MM de Vars 2"
		}
	}
]

// Data:  sectors.
const existingSectors = [
	{
		sectorId: 5,
		updates: {
			language: {
				fr: {
					name: 'Champniers-Vars',
					description: 'Champniers-Vars'
				}
			},
			clinicIds: ['42', '47', '56', '57']
		}
	},
	{
		sectorId: 6,
		updates: {
			language: {
				fr: {
					name: 'Dignac-La Rochefoucauld',
					description: 'Dignac-La Rochefoucauld'
				}
			},
			clinicIds: ['43', '48', '52', '53']
		}
	},

	{
		sectorId: 8,
		updates: {
			language: {
				fr: {
					name: 'Ruelle-Isle d’Espagnac',
					description: 'Ruelle-Isle d’Espagnac'
				}
			},
			clinicIds: ['45', '50', '54', '55']
		}
	}
];


// Operations: Update installations.
print('-- Installations --');
installations.forEach(function(installation) {
	print('Updating installation "' + installation.name + '" (' + installation.placeId + ')');
	printjson(
		db.places.updateOne(
			{ placeId: installation.placeId },
			{ $set: installation.updates }
		)
	);
});

// Operations: Update sectors.
print('-- Sectors --');
existingSectors.forEach(function(sector) {
	print('Upserting sector "' + '" (' + sector.sectorId + ')');
	printjson(
		db.sectors.updateOne(
			{ sectorId: sector.sectorId  },
			{ $set: sector.updates }
		)
	);
});

// Operations, update existing clinics
existingClinics.forEach(function(clinic) {
	print('Updating Clinic "' + clinic.placeId + '"');
	printjson(
		db.places.updateOne(
			{ placeId: {
					$eq: clinic.placeId }},
			{ $set: clinic.updates }
		)
	);
});

//clean up sector
print('Deleting sector');
printjson(
	db.sectors.deleteMany(
		{ sectorId: {$in: [9, 10]}}
	)
);
