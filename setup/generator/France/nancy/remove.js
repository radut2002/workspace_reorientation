
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-info] remove.js

// Data

var placeIds = [
  "100",
  "101",
  "102",
  "103",
  "104",
  "105",
  "106",
  "110",
  "111",
  "112",
  "113"
];

var sectorIds = [
  100,
  101
];

var userEmails = [
  "gestetablissement.100@nan.logibec.com",
  "inftriage.101@nan.logibec.com",
  "infsearch.101@nan.logibec.com",
  "inftriage.102@nan.logibec.com",
  "infsearch.102@nan.logibec.com",
  "inftriage.103@nan.logibec.com",
  "infsearch.103@nan.logibec.com",
  "inftriage.104@nan.logibec.com",
  "infsearch.104@nan.logibec.com",
  "inftriage.105@nan.logibec.com",
  "infsearch.105@nan.logibec.com",
  "inftriage.106@nan.logibec.com",
  "infsearch.106@nan.logibec.com",
  "agtclinic.110@nan.logibec.com",
  "gestclinic.110@nan.logibec.com",
  "agtclinic.111@nan.logibec.com",
  "gestclinic.111@nan.logibec.com",
  "agtclinic.112@nan.logibec.com",
  "gestclinic.112@nan.logibec.com",
  "agtclinic.113@nan.logibec.com",
  "gestclinic.113@nan.logibec.com"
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
