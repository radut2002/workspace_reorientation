// Script to update all production places addresses.
// - updates to more uniform addresses
// - adds formatted addresses
// - adds location (coordinates).

// Data

var updates = [

  // Institutions

  {
    placeIds: [ '12' ],
    updates: {
      address: '555 boul. Gouin Ouest, Montréal, H3L 3W3',
      formattedAddress: '555 Boul Gouin O, Montréal, QC H3L 3W3, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.68752359999999, 45.5473608 ]
      }
    }
  },
  {
    placeIds: [ '20' ],
    updates: {
      address: '850 rue Saint-Denis, Montréal, H2X 0A9',
      formattedAddress: '850 Rue Saint-Denis, Montréal, QC H2X 0A9, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.55507759999999, 45.510503 ]
      }
    }
  },

  // Hospitals

  {
    placeIds: [ '01' ],
    updates: {
      address: '5400 boul. Gouin Ouest, Montréal, H4J 1C4',
      formattedAddress: '5400 Boul Gouin O, Montréal, QC H4J 1C4, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.7141048, 45.5325192 ]
      }
    }
  },
  {
    placeIds: [ '05' ],
    updates: {
      address: '1385 rue Jean-Talon Est, Montréal, H2E 1R9',
      formattedAddress: '1385 Rue Jean-Talon Est, Montréal, QC H2E 1R9, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.60934259999999, 45.5458738 ]
      }
    }
  },
  {
    placeIds: [ '09' ],
    updates: {
      address: '2180 rue Fleury Est, Montréal, H2B 1K3',
      formattedAddress: '2180 Rue Fleury E, Montréal, QC H2B 1K3, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.65017709999999, 45.57214889999999 ]
      }
    }
  },
  {
    placeIds: [ '21', '31', '32', '40' ],
    updates: {
      address: '1055 rue Sanguinet, Montréal, H2X 3E4',
      formattedAddress: '1055 Rue Sanguinet, Montréal, QC H2X 3E4, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.5581157, 45.5113722 ]
      }
    }
  },

  // Clinics

  {
    placeIds: [ '03' ],
    updates: {
      address: '1605 boul. Marcel-Laurin bureau 200, Saint-Laurent, H4R 0B7',
      formattedAddress: '1605 Boulevard Marcel-Laurin bureau 200, Saint-Laurent, QC H4R 0B7, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.69634929999999, 45.5161755 ]
      }
    }
  },
  {
    placeIds: [ '04' ],
    updates: {
      address: '475 boul. de la Côte-Vertu, Saint-Laurent, H4L 1X7',
      formattedAddress: '475 Boulevard de la Côte-Vertu, Saint-Laurent, QC, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.6715353, 45.524776 ]
      }
    }
  },
  {
    placeIds: [ '06', '41' ],
    updates: {
      address: '1021 rue Jean-Talon Est, Montréal, H2R 1V6',
      formattedAddress: '1021 Rue Jean-Talon Est, Montréal, QC H2R 1V6, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.61253669999999, 45.5424179 ]
      }
    }
  },
  {
    placeIds: [ '07' ],
    updates: {
      address: '529 rue Jarry Est bureau 101, Montréal, H2P 1V4',
      formattedAddress: '529 Rue Jarry E bureau 101, Montréal, QC H2P 1V4, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.6288418, 45.5435667 ]
      }
    }
  },
  {
    placeIds: [ '08' ],
    updates: {
      address: '8560 rue St-Hubert, Montréal, H2P 1Z7',
      formattedAddress: '8560 Rue St-Hubert, Montréal, QC H2P 1Z7, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.634117, 45.5485042 ]
      }
    }
  },
  {
    placeIds: [ '10' ],
    updates: {
      address: '3520 boul. Gouin Est, Montréal-Nord, H1H 4W4',
      formattedAddress: '3520 Boulevard Gouin E, Montréal-Nord, QC H1H 4W4, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.6498148, 45.5909934 ]
      }
    }
  },
  {
    placeIds: [ '11', '42' ],
    updates: {
      address: '601 boul. Henri-Bourassa Est, Montréal, H2C 1E3',
      formattedAddress: '601 Boul Henri-Bourassa E, Montréal, QC H2C 1E3, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.6679371, 45.5563305 ]
      }
    }
  },
  {
    placeIds: [ '13' ],
    updates: {
      address: '5636 boul. Henri-Bourassa Est, Montréal-Nord, H1G 4J8',
      formattedAddress: '5636 Boul Henri-Bourassa E, Montréal-Nord, QC H1G 4J8, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.61977589999999, 45.6057458 ]
      }
    }
  },
  {
    placeIds: [ '24', '43' ],
    updates: {
      address: '1 av. Westminster Nord, Montréal-Ouest, H4X 1Y8',
      formattedAddress: '1 Avenue Westminster N, Montréal-Ouest, QC H4X 1Y8, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.6445566, 45.4528255 ]
      }
    }
  },
  {
    placeIds: [ '25', '44' ],
    updates: {
      address: '2229 ave Dollard 2e étage, LaSalle, H8N 1S2',
      formattedAddress: '2229 Av Dollard 2e étage, LaSalle, QC H8N 1S2, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.63688239999999, 45.4325183 ]
      }
    }
  },
  {
    placeIds: [ '22' ],
    updates: {
      address: '150 rue Sainte-Catherine Ouest, Niveau 4, Tour Hyatt CP 65, Montreal, H2X 3Y2',
      formattedAddress: '150 Rue Sainte-Catherine O, Niveau, 4, Tour Hyatt CP 65, Montreal, Quebec H2X 3Y2, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.56443899999999, 45.5075108 ]
      }
    }
  },
  {
    placeIds: [ '23' ],
    updates: {
      address: '1000 rue Wellington, Montréal, QC H3C 1V4, Canada',
      formattedAddress: '1000 Rue Wellington, Montréal, QC H3C 1V4, Canada',
      location: {
        type: 'Point',
        coordinates: [ -73.55646969999999, 45.4939583 ]
      }
    }
  }
];

// Operations

updates.forEach(function(update) {
  print('Updating place(s) "' + update.placeIds.join('", "') + '"');
  printjson(
    db.places.updateMany(
      { placeId: { $in: update.placeIds }},
      { $set: update.updates }
    )
  );
});

