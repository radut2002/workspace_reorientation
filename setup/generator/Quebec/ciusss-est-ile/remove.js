
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-uri] remove.js

// Data

var placeIds = [
  "160",
  "161",
  "162",
  "163",
  "164",
  "165"
];

var sectorIds = [
  160
];

var userEmails = [
  "gestetablissement.1.160@est.logibec.com",
  "gestetablissement.2.160@est.logibec.com",
  "gestetablissement.3.160@est.logibec.com",
  "gestetablissement.4.160@est.logibec.com",
  "gestinstallation.1.161@est.logibec.com",
  "gestinstallation.2.161@est.logibec.com",
  "inftriage.1.161@est.logibec.com",
  "inftriage.2.161@est.logibec.com",
  "inftriage.3.161@est.logibec.com",
  "inftriage.4.161@est.logibec.com",
  "infsearch.1.161@est.logibec.com",
  "gestinstallation.1.162@est.logibec.com",
  "gestinstallation.2.162@est.logibec.com",
  "inftriage.1.162@est.logibec.com",
  "inftriage.2.162@est.logibec.com",
  "inftriage.3.162@est.logibec.com",
  "inftriage.4.162@est.logibec.com",
  "infsearch.1.162@est.logibec.com",
  "gestclinic.1.163@est.logibec.com",
  "agtclinic.1.163@est.logibec.com",
  "gestclinic.1.164@est.logibec.com",
  "agtclinic.1.164@est.logibec.com",
  "gestclinic.1.165@est.logibec.com",
  "agtclinic.1.165@est.logibec.com"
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
