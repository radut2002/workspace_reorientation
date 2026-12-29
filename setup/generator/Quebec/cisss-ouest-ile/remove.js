
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-uri] remove.js

// Data

var placeIds = [
  "140",
  "141",
  "142",
  "143",
  "144",
  "145",
  "146"
];

var sectorIds = [
  30
];

var userEmails = [
  "gestetablissement.140@ouest.logibec.com",
  "inftriage.141@ouest.logibec.com",
  "gestinstallation.141@ouest.logibec.com",
  "inftriage.142@ouest.logibec.com",
  "gestinstallation.142@ouest.logibec.com",
  "inftriage.143@ouest.logibec.com",
  "gestinstallation.143@ouest.logibec.com",
  "agtclinic.144@ouest.logibec.com",
  "gestclinic.144@ouest.logibec.com",
  "agtclinic.145@ouest.logibec.com",
  "gestclinic.145@ouest.logibec.com",
  "agtclinic.146@ouest.logibec.com",
  "gestclinic.146@ouest.logibec.com"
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
