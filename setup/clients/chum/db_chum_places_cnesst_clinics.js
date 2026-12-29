// Script to add the 4 CNESST sister clinics. Pilot project.

// 40, Cas de CNESST - Pseudo-secteur le CHUM
var sector = {
  "name": "Cas de CNESST",
  "description": "Cas de CNESST - Pseudo-secteur pour le CHUM",
  "placeType": "hospital",
  "placeId": "40",
  "hours": {},
  "blockedHours": {},
  "holidays": [],
  "punctualClosures": [],
  "excludedPathologies": [],
  "registrable": false,
  "active": true,
  "distance": 0,
  "travelTime": 0,
  "mapImage": "",
  "logoImage": "",
  "address": "1055 rue Sanguinet, Montréal, H2X 3E4",
  "phone": "514-890-8000",
  "sendEmail": false,
  "ownPatientOnly": false,
  "csstPatientOnly": true,
  "childPlaces": [ "41", "42", "43", "44" ],
  "parentPlaces": [ "20" ],
  "sisterClinics": []
};

var clinics = [
  // 41, Clinique Forcemedic (Jean-Talon) CNESST
  {
    "name": "FM Jean-Talon CNESST",
    "description": "Clinique Forcemedic (Jean-Talon) CNESST",
    "placeType": "clinic",
    "placeId": "41",
    "punctualClosures": [],
    "holidays": [],
    "hours": {
      "mon": {
        "open": 480,
        "close": 1200
      },
      "tue": {
        "open": 480,
        "close": 1200
      },
      "wed": {
        "open": 480,
        "close": 1200
      },
      "thu": {
        "open": 480,
        "close": 1200
      },
      "fri": {
        "open": 480,
        "close": 1200
      },
      "sat": {
        "open": 480,
        "close": 1200
      },
      "sun": {
        "open": 480,
        "close": 1200
      }
    },
    "blockedHours": {
      "mon": [],
      "tue": [],
      "wed": [],
      "thu": [],
      "fri": [],
      "sat": [],
      "sun": []
    },
    "__v": 0,
    "childPlaces": [],
    "parentPlaces": [ "40" ],
    "registrable": false,
    "active": true,
    "distance": 0.5,
    "mapImage": "map_ForcemedicJT.png",
    "travelTime": 1,
    "address": "1021, rue Jean-Talon Est",
    "phone": "514-787-1818",
    "excludedPathologies": [],
    "ownPatientOnly": false,
    "csstPatientOnly": true,
    "sisterClinics": []
  },
  // 42, Clinique Forcemedic (Henri-Bourassa)
  {
    "name": "FM Henri-Bourassa CNESST",
    "description": "Clinique Forcemedic (Henri-Bourassa) CNESST",
    "placeType": "clinic",
    "placeId": "42",
    "punctualClosures": [],
    "holidays": [],
    "hours": {
      "mon": {
        "open": 480,
        "close": 1200
      },
      "tue": {
        "open": 480,
        "close": 1200
      },
      "wed": {
        "open": 480,
        "close": 1200
      },
      "thu": {
        "open": 480,
        "close": 960
      },
      "fri": {
        "open": 480,
        "close": 960
      },
      "sat": {
        "open": 480,
        "close": 960
      },
      "sun": {
        "open": 360,
        "close": 360
      }
    },
    "blockedHours": {
      "mon": [],
      "tue": [],
      "wed": [],
      "thu": [],
      "fri": [],
      "sat": [],
      "sun": []
    },
    "__v": 0,
    "childPlaces": [],
    "parentPlaces": [ "40" ],
    "registrable": false,
    "active": true,
    "distance": 2.9,
    "mapImage": "map_ForcemedicHB.png",
    "travelTime": 7,
    "address": "601, boulevard Henri-Bourassa Est",
    "phone": "514-787-1818",
    "excludedPathologies": [],
    "ownPatientOnly": false,
    "csstPatientOnly": true,
    "sisterClinics": []
  },
  // 43, Clinique Forcemedic (Westminster) CNESST
  {
    "name": "FM Westminster CNESST",
    "description": "Clinique Forcemedic (Westminster) CNESST",
    "placeType": "clinic",
    "placeId": "43",
    "hours": {
      "mon": {
        "open": 480,
        "close": 1200
      },
      "tue": {
        "open": 480,
        "close": 1200
      },
      "wed": {
        "open": 480,
        "close": 1200
      },
      "thu": {
        "open": 480,
        "close": 1200
      },
      "fri": {
        "open": 480,
        "close": 1200
      },
      "sat": {
        "open": 480,
        "close": 1200
      },
      "sun": {
        "open": 480,
        "close": 1200
      }
    },
    "blockedHours": {
      "mon": [],
      "tue": [],
      "wed": [],
      "thu": [],
      "fri": [],
      "sat": [],
      "sun": []
    },
    "holidays": [],
    "punctualClosures": [],
    "excludedPathologies": [],
    "registrable": false,
    "active": true,
    "distance": 12.4,
    "travelTime": 23,
    "mapImage": "map_chum_Fm_westminster.png",
    "logoImage": "",
    "address": "1 Ave Westminster N., Montréal-Ouest, QC H4X 1Y8",
    "phone": "514-787-1818",
    "sendEmail": true,
    "ownPatientOnly": false,
    "csstPatientOnly": true,
    "childPlaces": [],
    "parentPlaces": [ "40" ],
    "sisterClinics": []
  },
  // 44, Clinique Forcemedic (Lasalle) CNESST
  {
    "name": "FM Lasalle CNESST",
    "description": "Clinique Forcemedic (Lasalle) CNESST",
    "placeType": "clinic",
    "placeId": "44",
    "hours": {
      "mon": {
        "open": 480,
        "close": 1020
      },
      "tue": {
        "open": 480,
        "close": 1020
      },
      "wed": {
        "open": 480,
        "close": 1020
      },
      "thu": {
        "open": 480,
        "close": 1020
      },
      "fri": {
        "open": 480,
        "close": 1020
      },
      "sat": {
        "open": 360,
        "close": 360
      },
      "sun": {
        "open": 360,
        "close": 360
      }
    },
    "blockedHours": {
      "mon": [],
      "tue": [],
      "wed": [],
      "thu": [],
      "fri": [],
      "sat": [],
      "sun": []
    },
    "holidays": [],
    "punctualClosures": [],
    "excludedPathologies": [],
    "registrable": false,
    "active": true,
    "distance": 12.5,
    "travelTime": 22,
    "mapImage": "map_chum_Fm_lasalle.png",
    "logoImage": "",
    "address": "2229 Ave. Dollard, 2e étage, Lasalle, QC H8N 1S2",
    "phone": "514-787-1818",
    "sendEmail": true,
    "ownPatientOnly": false,
    "csstPatientOnly": true,
    "childPlaces": [],
    "parentPlaces": [ "40" ],
    "sisterClinics": []
  }
];

// A list of parent-to-child relations to create if they don't already exist.
// First element is the parent and second is the child.
// The child's `placeId` will be added to the parent's `childPlaces` array if it is not already present.
var childRelations = [
  [ "20", "40" ]
];

// A list of clinic-to-sister relations to create if they don't alreay exist.
// First element is the clinic and second is the CNESST sister.
// The sister's `placeId` will be added to the clinic's `sisterClinics` array if it is not already present.
var sisterRelations = [
  [ "06", "41" ],
  [ "11", "42" ],
  [ "24", "43" ],
  [ "25", "44" ]
];

function insertPlace(place) {
  print('Inserting "' + place.description + '" ("' + place.placeId + '")');
  printjson(db.places.insert(place));
}

insertPlace(sector);
clinics.forEach(insertPlace);

childRelations.forEach(function (relation) {
  print('Establishing parent to child relation from "' + relation[0] + '" to "' + relation[1] + '"');
  printjson(db.places.updateOne(
    { placeId: relation[0] },
    { $addToSet: { childPlaces: relation[1] }}
  ));
});

sisterRelations.forEach(function (relation) {
  print('Establishing sister clinic relation from "' + relation[0] + '" to "' + relation[1] + '"');
  printjson(db.places.updateOne(
    { placeId: relation[0] },
    { $addToSet: { sisterClinics: relation[1] }}
  ));
});
