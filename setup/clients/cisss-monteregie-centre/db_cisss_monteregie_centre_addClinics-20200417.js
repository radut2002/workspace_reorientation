// Script to add five new clinics to the Monteregie-Centre CISSS.

load('../../utils/moment.js');

// Data: Installation updates
const installations = [
	{
		placeId: '72',
		updates: {
			childPlaces: [
				'75', '76', '77', '81', '82', '86', '88', '89', '100', '101', '102',
				'103', '104'
			],
			sectorIds: [ 19, 16, 31, 17, 21, 30 ]
		}
	}
];

// Data: New clinics
const newClinics = [

	// Centre médical Iberville	

	{
		placeId: '100',
		placeType: 'clinic',
		name: 'Centre médical Iberville',
		description: 'Centre médical Iberville (GMF)',
		address: '235 2e Avenue bureau 101, Saint-Jean-sur-Richelieu, J2X 2B2',
		formattedAddress: '235 2e Avenue bureau 101, Saint-Jean-sur-Richelieu, QC J2X 2B2, Canada',
		location: {
			type: 'Point',
			coordinates: [ -73.23749359999999, 45.30397960000001 ]
		},
		phone: '450 347-5548',
		childPlaces: [],
		parentPlaces: [ '72' ],
		schedules: [
			{
				_id: new ObjectId(),
				dateFrom : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
				dateTo: new Date(8640000000000000),
				hours: {
					mon: { open: 480, close: 1080 },
					tue: { open: 480, close: 1080 },
					wed: { open: 480, close: 1080 },
					thu: { open: 480, close: 1080 },
					fri: { open: 480, close: 1080 },
					sat: { open: 480, close: 480 },
					sun: { open: 480, close: 480 },
					holiday: { open: 480, close: 480 },
				},
				blockedHours: {
					mon: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					tue: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					wed: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					thu: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					fri: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					sat: [],
					sun: [],
					holiday: []
				},
				openSlotAgreementAmount: {
					mon: 4,
					tue: 4,
					wed: 4,
					thu: 4,
					fri: 4,
					sat: 0,
					sun: 0,
					holiday: 3
				}
			}
		],
		holidays: [],
		punctualClosures: [],
		excludedPathologies: [],
		registrable: false,
		active: false,
		sendMail: true,
		ownPatientOnly: false,
		csstPatientOnly: false,
		sisterClinics: [],
		sisterClinicType: null,
		plannedHours: []
	},

	// Clinique médicale 900

	{
		placeId: '101',
		placeType: 'clinic',
		name: 'Clinique médicale 900',
		description: 'Clinique médicale 900 (GMF)',
		address: '900 boul. du Séminaire Nord bureau 210, Saint-Jean-sur-Richelieu, J3A 1B5',
		formattedAddress: '900 Boulevard du Séminaire N bureau 210, Saint-Jean-sur-Richelieu, QC J3A 1B5, Canada',
		location: {
			type: 'Point',
			coordinates: [ -73.26817740000001, 45.331374 ]
		},
		phone: '450 348-1118',
		childPlaces: [],
		parentPlaces: [ '72' ],
		schedules: [
			{
				_id: new ObjectId(),
				dateFrom : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
				dateTo: new Date(8640000000000000),
				hours: {
					mon: { open: 540, close: 960 },
					tue: { open: 480, close: 720 },
					wed: { open: 540, close: 960 },
					thu: { open: 540, close: 960 },
					fri: { open: 630, close: 960 },
					sat: { open: 480, close: 480 },
					sun: { open: 480, close: 480 },
					holiday: { open: 480, close: 480 },
				},
				blockedHours: {
					mon: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					tue: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					wed: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					thu: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					fri: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					sat: [],
					sun: [],
					holiday: []
				},
				openSlotAgreementAmount: {
					mon: 6,
					tue: 6,
					wed: 6,
					thu: 6,
					fri: 6,
					sat: 0,
					sun: 0,
					holiday: 0
				}
			}
		],
		holidays: [],
		punctualClosures: [],
		excludedPathologies: [],
		registrable: false,
		active: false,
		sendMail: true,
		ownPatientOnly: false,
		csstPatientOnly: false,
		sisterClinics: [],
		sisterClinicType: null,
		plannedHours: []
	},

	// Coopérative du Lac Champlain

	{
		placeId: '102',
		placeType: 'clinic',
		name: 'Coopérative du Lac Champlain',
		description: 'Coopérative du Lac Champlain',
		address: '211 16e Avenue Ouest suite 100, Venise-en-Québec, J0J 2K0',
		formattedAddress: '100-211 16e Av O, Venise-en-Québec, QC J0J 2K0, Canada',
		location: {
			type: 'Point',
			coordinates: [ -73.1526774, 45.08506149999999 ]
		},		
		phone: '450 244-5350',
		childPlaces: [],
		parentPlaces: [ '72' ],
		schedules: [
			{
				_id: new ObjectId(),
				dateFrom : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
				dateTo: new Date(8640000000000000),
				hours: {
					mon: { open: 480, close: 960 },
					tue: { open: 480, close: 960 },
					wed: { open: 480, close: 960 },
					thu: { open: 480, close: 960 },
					fri: { open: 480, close: 960 },
					sat: { open: 480, close: 480 },
					sun: { open: 480, close: 480 },
					holiday: { open: 480, close: 480 },
				},
				blockedHours: {
					mon: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					tue: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					wed: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					thu: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					fri: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960 ],
					sat: [],
					sun: [],
					holiday: []
				},
				openSlotAgreementAmount: {
					mon: 4,
					tue: 4,
					wed: 4,
					thu: 4,
					fri: 4,
					sat: 0,
					sun: 0,
					holiday: 0
				}
			}
		],
		holidays: [],
		punctualClosures: [],
		excludedPathologies: [],
		registrable: false,
		active: false,
		sendMail: true,
		ownPatientOnly: false,
		csstPatientOnly: false,
		sisterClinics: [],
		sisterClinicType: null,
		plannedHours: []
	},

	// Clinique médicale du Coteau

	{
		placeId: '103',
		placeType: 'clinic',
		name: 'GMF du Coteau',
		description: 'Clinique Médicale du Coteau (GMF)',
		address: '440 boul. Saint-Luc bureau 100, Saint-Jean-sur-Richelieu, J2W 0E2',
		formattedAddress: '440 Boulevard Saint-Luc bureau 100, Saint-Jean-sur-Richelieu, QC J2W 0E2, Canada',
		location: {
			type: 'Point',
			coordinates: [ -73.3062193, 45.3613955 ]
		},		
		phone: '450 359-3247',
		childPlaces: [],
		parentPlaces: [ '72' ],
		schedules: [
			{
				_id: new ObjectId(),
				dateFrom : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
				dateTo: new Date(8640000000000000),
				hours: {
					mon: { open: 480, close: 1080 },
					tue: { open: 480, close: 1080 },
					wed: { open: 480, close: 1080 },
					thu: { open: 480, close: 1080 },
					fri: { open: 480, close: 1080 },
					sat: { open: 480, close: 780 },
					sun: { open: 480, close: 480 },
					holiday: { open: 480, close: 720 },
				},
				blockedHours: {
					mon: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					tue: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					wed: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					thu: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					fri: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					sat: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ],
					sun: [],
					holiday: [ 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080 ]
				},
				openSlotAgreementAmount: {
					mon: 4,
					tue: 4,
					wed: 4,
					thu: 4,
					fri: 4,
					sat: 4,
					sun: 0,
					holiday: 4
				}
			}
		],
		holidays: [],
		punctualClosures: [],
		excludedPathologies: [],
		registrable: false,
		active: false,
		sendMail: true,
		ownPatientOnly: false,
		csstPatientOnly: false,
		sisterClinics: [],
		sisterClinicType: null,
		plannedHours: []
	},

	// CLSC de Henryville

	{
		placeId: '104',
		placeType: 'clinic',
		name: 'CLSC de Henryville',
		description: 'CLSC de Henryville',
		address: '125 rue de l\'Église, Henryville, J0J 1E0',
		formattedAddress: '125 Rue de l\'Église, Henryville, QC J0J 1E0, Canada',
		location: {
			type: 'Point',
			coordinates: [ -73.192435, 45.1388908 ]
		},		
		phone: '450 299-2828',
		childPlaces: [],
		parentPlaces: [ '72' ],
		schedules: [
			{
				_id: new ObjectId(),
				dateFrom : moment().set({ years:2015, months:6, days:15, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(),
				dateTo: new Date(8640000000000000),
				hours: {
					mon: { open: 540, close: 1020 },
					tue: { open: 540, close: 1020 },
					wed: { open: 540, close: 1020 },
					thu: { open: 540, close: 1020 },
					fri: { open: 540, close: 1020 },
					sat: { open: 480, close: 480 },
					sun: { open: 480, close: 480 },
					holiday: { open: 480, close: 480 },
				},
				blockedHours: {
					mon: [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020 ],
					tue: [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020 ],
					wed: [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020 ],
					thu: [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020 ],
					fri: [ 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020 ],
					sat: [],
					sun: [],
					holiday: []
				},
				openSlotAgreementAmount: {
					mon: 4,
					tue: 4,
					wed: 4,
					thu: 4,
					fri: 4,
					sat: 0,
					sun: 0,
					holiday: 0
				}
			}
		],
		holidays: [],
		punctualClosures: [],
		excludedPathologies: [],
		registrable: false,
		active: false,
		sendMail: true,
		ownPatientOnly: false,
		csstPatientOnly: false,
		sisterClinics: [],
		sisterClinicType: null,
		plannedHours: []
	}

];

// Data: New sectors.
const newSectors = [
	{
		sectorId: 30,
		language: {
			fr: {
				name: 'Secteur Henryville',
				description: 'Secteur Henryville'
			},
			en: {
				name: 'Henryville Sector',
				description: 'Henryville Sector'
			}
		},
		clinicIds: [ '102', '104' ]
	},
	{
		sectorId: 31,
		language: {
			fr: {
				name: 'Secteur St-Luc',
				description: 'Secteur St-Luc'
			},
			en: {
				name: 'St-Luc Sector',
				description: 'St-Luc Sector'
			}
		},
		clinicIds: [ '89', '103' ]
	}
];

// Data: Sector updates.
const sectorUpdates = [
	{
		sectorId: 16,
		updates: {
			language: {
				fr: {
					name: 'Secteur St-Jean',
					description: 'Secteur St-Jean'
				},
				en: {
					name: 'St-Jean Sector',
					description: 'St-Jean Sector'
				}
			},
			clinicIds: [ '101', '75', '81', '100' ]
		}
	}
]

// Operations

// Utility function to upsert a place by its place ID.
const upsertPlace = function(place) {
	print('Upserting place "' + place.name + '" (' + place.placeId + ')');
	printjson(
		db.places.replaceOne({ placeId: place.placeId }, place, { upsert: true })
	);
};

// Operations: Insert new clinics.
print('-- Clinics --');
newClinics.forEach(upsertPlace);

// Operations: Insert new sectors.
print('-- Sectors --');
newSectors.forEach(function(sector) {
	print('Upserting sector "' + sector.language.fr.name + '" (' + sector.sectorId + ')');
	printjson(
		db.sectors.replaceOne({ sectorId: sector.sectorId }, sector, { upsert: true })
	);
});

// Operations: Update existing sectors
sectorUpdates.forEach(function(sector) {
	print('Updating sector ' + sector.sectorId);
	printjson(
		db.sectors.updateOne({ sectorId: sector.sectorId }, { $set: sector.updates })
	);
});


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
