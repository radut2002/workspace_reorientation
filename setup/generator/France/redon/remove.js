
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-uri] remove.js

// Data

var placeIds = [
  "170",
  "171",
  "172",
  "173",
  "174"
];

var sectorIds = [
  170
];

var userEmails = [
  "gestetablissement.1.170@red.logibec.com",
  "gestetablissement.2.170@red.logibec.com",
  "gestetablissement.3.170@red.logibec.com",
  "gestetablissement.4.170@red.logibec.com",
  "gestinstallation.1.171@red.logibec.com",
  "gestinstallation.2.171@red.logibec.com",
  "inftriage.1.171@red.logibec.com",
  "inftriage.2.171@red.logibec.com",
  "inftriage.3.171@red.logibec.com",
  "inftriage.4.171@red.logibec.com",
  "infsearch.1.171@red.logibec.com",
  "gestclinic.1.172@red.logibec.com",
  "gestclinic.2.172@red.logibec.com",
  "gestclinic.3.172@red.logibec.com",
  "agtclinic.1.172@red.logibec.com",
  "agtclinic.2.172@red.logibec.com",
  "agtclinic.3.172@red.logibec.com",
  "gestclinic.1.173@red.logibec.com",
  "gestclinic.2.173@red.logibec.com",
  "gestclinic.3.173@red.logibec.com",
  "agtclinic.1.173@red.logibec.com",
  "agtclinic.2.173@red.logibec.com",
  "agtclinic.3.173@red.logibec.com",
  "gestclinic.1.174@red.logibec.com",
  "gestclinic.2.174@red.logibec.com",
  "gestclinic.3.174@red.logibec.com",
  "agtclinic.1.174@red.logibec.com",
  "agtclinic.2.174@red.logibec.com",
  "agtclinic.3.174@red.logibec.com"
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
