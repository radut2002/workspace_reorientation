
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-uri] remove.js

// Data

var placeIds = [
  "130",
  "131",
  "132",
  "133",
  "134",
  "135",
  "136",
  "137"
];

var sectorIds = [
  40,
  41,
  42
];

var userEmails = [
  "gestetablissement.130@alertesante.logibec.com",
  "inftriage.131@alertesante.logibec.com",
  "agtclinic.132@alertesante.logibec.com",
  "gestclinic.132@alertesante.logibec.com",
  "agtclinic.133@alertesante.logibec.com",
  "gestclinic.133@alertesante.logibec.com",
  "agtclinic.134@alertesante.logibec.com",
  "gestclinic.134@alertesante.logibec.com",
  "agtclinic.135@alertesante.logibec.com",
  "gestclinic.135@alertesante.logibec.com",
  "agtclinic.136@alertesante.logibec.com",
  "gestclinic.136@alertesante.logibec.com",
  "agtclinic.137@alertesante.logibec.com",
  "gestclinic.137@alertesante.logibec.com"
];

// Code

print('--> Removing places');
printjson(db.places.remove({ placeId: { $in: placeIds }}));

print('--> Removing sectors');
printjson(db.sectors.remove({ sectorId: { $in: sectorIds }}));

print('--> Removing users');
printjson(db.users.remove({ email: { $in: userEmails }}));

print('--> Removing rdvs');
printjson(db.rdvs.remove({ idClinic: { $in: placeIds }}));

print('--> Removing directions');
printjson(db.directions.remove({ $or: [{ fromPlaceId: { $in: placeIds }}, { toPlaceId: { $in: placeIds }}] }));

print('--> Removing static maps');
printjson(db.static_maps.remove({ $or: [{ fromPlaceId: { $in: placeIds }}, { toPlaceId: { $in: placeIds }}] }));
