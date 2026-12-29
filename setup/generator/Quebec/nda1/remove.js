
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-uri] remove.js

// Data

var placeIds = [
  "120",
  "121",
  "122",
  "123",
  "124",
  "125"
];

var sectorIds = [
  120,
  121
];

var userEmails = [
  "gestetablissement.120@nda1.logibec.com",
  "inftriage.121@nda1.logibec.com",
  "infsearch.121@nda1.logibec.com",
  "gestinstallation.121@nda1.logibec.com",
  "agtclinic.122@nda1.logibec.com",
  "gestclinic.122@nda1.logibec.com",
  "agtclinic.123@nda1.logibec.com",
  "gestclinic.123@nda1.logibec.com",
  "agtclinic.124@nda1.logibec.com",
  "gestclinic.124@nda1.logibec.com",
  "agtclinic.125@nda1.logibec.com",
  "gestclinic.125@nda1.logibec.com"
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
