
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-info] remove.js

// Data

var placeIds = [
  "90",
  "91",
  "92",
  "93",
  "94",
  "95"
];

var sectorIds = [
  90,
  91
];

var userEmails = [
  "gestetablissement.90@ang.logibec.com",
  "inftriage.91@ang.logibec.com",
  "infsearch.91@ang.logibec.com",
  "agtclinic.92@ang.logibec.com",
  "gestclinic.92@ang.logibec.com",
  "agtclinic.93@ang.logibec.com",
  "gestclinic.93@ang.logibec.com",
  "agtclinic.94@ang.logibec.com",
  "gestclinic.94@ang.logibec.com",
  "agtclinic.95@ang.logibec.com",
  "gestclinic.95@ang.logibec.com"
];

// Code

print('--> Removing places');
printjson(db.places.remove({ placeId: { $in: placeIds }}));

print('--> Removing sectors');
printjson(db.sectors.remove({ sectorId: { $in: sectorIds }}));

print('--> Removing users');
printjson(db.users.remove({ email: { $in: userEmails }}));

print('--> Removing directions');
printjson(db.directions.remove({ $or: [{ fromPlaceId: { $in: placeIds }}, { toPlaceId: { $in: placeIds }}] }));

print('--> Removing static maps');
printjson(db.static_maps.remove({ $or: [{ fromPlaceId: { $in: placeIds }}, { toPlaceId: { $in: placeIds }}] }));
