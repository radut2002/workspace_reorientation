// This scripts generates all the required assets to insert a whole new
// environment (places/users structure) in Reorientation.
//
// See /documentation/EnvironmentGeneration.md for details.

// Globals

const fs = require('fs');
const path = require('path');
const readlineSync = require('readline-sync');
const bcrypt = require('bcryptjs');
const moment = require('moment-timezone');

const ObjectId = require('mongoose').Types.ObjectId;

const scriptName = path.basename(process.argv[1]);

// Functions / Utilities.

const cuteLog = (message, prefix = '...') => {
  if (typeof message === 'object') {
    cuteLog(JSON.stringify(message, null, '  '));
  } else {
    message.split('\n').forEach(line => console.log(prefix + ' ' + line));
  }
};
const info = cuteLog;
const warn = (message) => cuteLog(message, '!!!');
const error = (message) => cuteLog(message, 'XXX');

const promptPassword = (message) => {
  return readlineSync.question('..? ' + message + ': ', {
    mask: '*',
    hideEchoBack: true
  });
};

const printUsage = () => {
  console.log(
    '\n' +
    'Réorientation environment generator\n' + 
    '\n' +
    'Usage:\n' +
    `  node ${ scriptName } relative/path/to/config-file.json \n`
  );
};

const isNullOrEmpty = (string) => string == null || string.length === 0;
const capitalize = (string) => string.substr(0, 1).toUpperCase() + string.substr(1);

/**
 * Counts the number of elements in `array` which responds positively to the
 * specified `predicate`.
 * 
 * @param {Array} array An array.
 * @param {Function} predicate Predicate to identify elements in the array.
 */
const count = (array, predicate) => array.filter(predicate).length;

const valueOrDefault = (val, def, name) => {
  if (isNullOrEmpty(val)) {
    if (!isNullOrEmpty(name)) {
      warn(`No value specified for "${ name }", using default "${ def }"`);
    }
    return def;
  } else {
    return val;
  }
};

/**
 * Builds an email address for a user.
 * 
 * @param {string} role User role name
 * @param {Number} i, nth User's.
 * @param {string} placeId User's place ID.
 * @param {string} domain Users email domain.
 */
const buildEmail = (role, i, placeId, domain) =>
  role.toLowerCase()+ '.' + (i + 1) + '.' + placeId.toLowerCase() + '@' + domain.toLowerCase();

// Parse command line:

let arguments = process.argv.slice(2);

if (arguments.length === 0) {
  printUsage();
  process.exit();
}

const configFile = arguments[0];

info(`Using the following configuration file: ${ configFile }`);
const config = require('./' + configFile);

info('Configuration loaded');

// Validate configuration

// Validate "sectors" configuration.
const sectorErrors = [];
if (!('sectors' in config)) {
  sectorErrors.push('Missing "sectors" property in configuration root object.');
}
if (config.sectors.length === 0) {
  sectorErrors.push('"sectors" array is empty.');
}
if (count(config.sectors, sector => sector.id == null)) {
  sectorErrors.push('There are elements in the "sectors" array without an "id" property.');
}

// Validate place configurations (institutions, hospitals and clinics).
const allPlaceIds = [];
const validateConfigPlaces = (placeType) => {
  const placeErrors = [];

  if (!(placeType in config)) {
    placeErrors.push(`Missing "${ placeType }" property in configuration root object.`);
  }
  if (config[placeType].length === 0) {
    placeErrors.push(`"${ placeType }" array is empty.`);
  }
  let missingPlaceIds = count(config[placeType], place => isNullOrEmpty(place.placeId));
  if (missingPlaceIds !== 0) {
    placeErrors.push(`There are ${ missingPlaceIds } element(s) in the "${ placeType }" array without a "placeId" property.`);
  }

  // Each time we encouter a place ID, we check if we have seen that ID before
  // (in the same configuration file). Trigger an error if that's the case.
  config[placeType].forEach(place => {
    if (!isNullOrEmpty(place.placeId)) {
      if (allPlaceIds.indexOf(place.placeId) !== -1) {
        placeErrors.push(`The place ID "${ place.placeId }" appears more than once.`);
      } else {
        allPlaceIds.push(place.placeId);
      }
    }
  })

  return placeErrors;
}

const generateUsersForPlace = (placeId, placeType) => {
  config.users.filter(user => user.placeType === placeType).forEach(user => {
    if (excludeRoles.indexOf(user.role) === -1) {
      for (let i = 0; i < user.nbr; i++) {
        generated.users.push(
            Object.assign({}, userBase, {
              email: buildEmail(user.role, i, placeId, userDomain),
              role: user.role,
              lieuPratique: placeId,
              nom: capitalize(environmentName),
              prenom: capitalize(user.role)
            })
        );
      }
    }
  });
}

// Collect all configuration errors.
const configErrors = [].concat(
  sectorErrors,
  validateConfigPlaces('institutions'),
  validateConfigPlaces('hospitals'),
  validateConfigPlaces('clinics')
);

// Bail out if any configuration error was found.
if (configErrors.length !== 0) {
  error('Provided configuration file has the following errors:');
  configErrors.forEach(e => error('- ' + e));
  error('Aborting...');
  process.exit();
}

// Data collection & default values.

let passwordOk = false;
let password = '';

while (!passwordOk) {

  password = promptPassword('Please choose a password for the generated users');
  const confirm = promptPassword('Please confirm the password');

  passwordOk = password.length !== 0 && password === confirm;

  if (!passwordOk) {
    error('Passwords do not match (or are empty).');
    info('Please try again');
  }

}

const passwordHash = bcrypt.hashSync(password, bcrypt.genSaltSync());

const environmentName = valueOrDefault(config.name, 'Test', 'environment name (and place prefix)');
const environmentLocale = valueOrDefault(config.locale, 'fr', 'environment locale');
const environmentTimezone = valueOrDefault(config.timezone, 'America/New_York', 'environment timezone ID');
const userDomain = valueOrDefault(config.userDomain, 'logibec.com', 'user e-mail domain');

const excludeRoles = config.excludeRoles || [];

const sectorIds = config.sectors.map(s => s.id);
const institutionIds = config.institutions.map(i => i.placeId);
const hospitalIds = config.hospitals.map(h => h.placeId);
const clinicIds = config.clinics.map(c => c.placeId);

// Data generation

info('Generation starting...');

const generated = {
  institutions: [],
  hospitals: [],
  clinics: [],
  sectors: [],
  users: []
};

// Generate sectors

config.sectors.forEach((sectorConfig, index) => {

  const sectorName = sectorConfig.name || (environmentName + ' ' + (index + 1));
  const sectorClinicIds = sectorConfig.clinicIds || clinicIds;

  generated.sectors.push({
    sectorId: sectorConfig.id,
    language: {
      fr: {
        name: 'Secteur ' + sectorName,
        description: 'Secteur ' + sectorName,
      },
      en: {
        name: 'Sector ' + sectorName,
        description: 'Sector ' + sectorName
      }
    },
    clinicIds: sectorClinicIds
  });
});

// Generate institutions (établissements)

const userBase = {
  password: passwordHash,
  telephone: '(555) 555-5555 #1234',
  activated: true,
  dateRegistered: new Date().toString(),
  deleted: false,
  failedLoginAttempts: 0,
  lockHistory: [],
  lockedUntil: null,
  sessionToken: '',
  locale: environmentLocale
};

const institutionBase = {
  name: 'Établissement ' + environmentName,
  description: 'Établissement ' + environmentName,
  placeType: 'ciusss',
  registrable: false,
  active: true,
  address: '3800 Chemin Queen Mary, Montréal, QC H3V 1H6',
  formattedAddress: '3800 Chemin Queen Mary, Montréal, QC H3V 1H6, Canada',
  phone: '555-555-5555',
  logoImage: 'logo_generic.png',
  sendEmail: true,
  ownPatientOnly: false,
  csstPatientOnly: false,
  childPlaces: hospitalIds,
  parentPlaces: [],
  licenseType: 'full',
  locale: environmentLocale,
  timezone: environmentTimezone
};

config.institutions.forEach(institutionConfig => {

  generated.institutions.push(
    Object.assign({}, institutionBase, institutionConfig)
  );

  generateUsersForPlace(institutionConfig.placeId, "ciusss");

});

// Generate hospitals

const hospitalBase = {
  placeType: 'hospital',
  registrable: true,
  active: true,
  address: '3800 Chemin Queen Mary, Montréal, QC H3V 1H6',
  formattedAddress: '3800 Chemin Queen Mary, Montréal, QC H3V 1H6, Canada',
  phone: '555-555-5555',
  sendEmail: true,
  ownPatientOnly: false,
  csstPatientOnly: false,
  childPlaces: clinicIds,
  parentPlaces: institutionIds,
  sectorIds: sectorIds
};

config.hospitals.forEach(hospitalConfig => {

  generated.hospitals.push(
    Object.assign(
      {},
      hospitalBase,
      {
        name: 'Hôpital ' + environmentName + ' ' + hospitalConfig.placeId,
        description: 'Hôpital ' + environmentName + ' ' + hospitalConfig.placeId,
      },
      hospitalConfig
    )
  );

  generateUsersForPlace(hospitalConfig.placeId, "hospital");

});

// Generate clinics

const clinicBase = {
  placeType: 'clinic',
  schedules: [
    {
      hours: {
        mon: { open: 480, close: 1020 },
        tue: { open: 480, close: 1020 },
        wed: { open: 480, close: 1020 },
        thu: { open: 480, close: 1020 },
        fri: { open: 480, close: 1020 },
        sat: { open: 480, close: 1020 },
        sun: { open: 480, close: 1020 },
        holiday: { open: 480, close: 480 }
      },
      blockedHours: {
        mon: [],
        tue: [],
        wed: [],
        thu: [],
        fri: [],
        sat: [],
        sun: [],
        holiday: []
      },
      openSlotAgreementAmount: {
        mon: 17,
        tue: 17,
        wed: 17,
        thu: 17,
        fri: 17,
        sat: 17,
        sun: 17,
        holiday: 0
      },
      dateFrom : {$date: moment.tz(environmentTimezone).set({ years:2015, months:5, date:15}).startOf("day").toDate()}, // month 5 : june
      dateTo : {$date: moment.tz(environmentTimezone).year(9998).endOf("year").toDate()},
      approvalDate: null,
      approvedFrom: '',
      _id: { $oid: new ObjectId() }
    }
  ],
  holidays: [],
  punctualClosures: [],
  punctualOpenings: [],
  excludedPathologies: [],
  registrable: true,
  active: true,
  address: '3198 Ontario St E, Montreal, Quebec H1W 1P2',
  formattedAddress: '3198 Ontario St E, Montreal, Quebec H1W 1P2, Canada',
  phone: '555-555-5555',
  sendEmail: true,
  ownPatientOnly: false,
  csstPatientOnly: false,
  childPlaces: [],
  parentPlaces: hospitalIds,
  sisterClinics: [],
  sisterClinicType: null,
  plannedHours: [],
  home: false,
  supportPandemic: false
};

config.clinics.forEach(clinicConfig => {

  generated.clinics.push(
    Object.assign(
      {},
      clinicBase,
      {
        name: 'Clinique ' + clinicConfig.placeId,
        description: 'Clinique ' + clinicConfig.placeId
      },
      clinicConfig
    )
  );

  generateUsersForPlace(clinicConfig.placeId, "clinic");

});

// Summary

info('Generated:');
info('- ' + generated.institutions.length + ' institution(s)');
info('- ' + generated.hospitals.length + ' hospital(s)');
info('- ' + generated.clinics.length + ' clinic(s)');
info('- ' + generated.sectors.length + ' sectors(s)');
info('- ' + generated.users.length + ' user(s)');

// Output result.

info('Writing output...');

let target = './generated';
fs.mkdirSync(target, { recursive: true });

// Write JSON files (for import).

['institutions', 'hospitals', 'clinics', 'sectors', 'users'].forEach(type => {
  fs.writeFileSync(
    path.join(target, type + '.json'),
    JSON.stringify(generated[type], null, '  '),
    { encoding: 'utf8' }
  );
});

// Write importation batch file.
// Batch version (for windows).

fs.writeFileSync(
  path.join(target, 'import.bat'),
  `
@ECHO OFF
SET "REORMONGOURI=%1"
IF "%REORMONGOURI%"=="" SET "REORMONGOURI=mongodb://localhost/reorientation-local" 
  
ECHO --- Inserting places
ECHO ... Inserting institutions (etablissements)
mongoimport ./institutions.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri %REORMONGOURI%
ECHO ... Inserting hospitals
mongoimport ./hospitals.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri %REORMONGOURI%
ECHO ... Inserting clinics
mongoimport ./clinics.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri %REORMONGOURI%

ECHO ...
ECHO --- Inserting sectors
mongoimport ./sectors.json --jsonArray --collection sectors --mode upsert --upsertFields sectorId --uri %REORMONGOURI%

ECHO ...
ECHO --- Inserting users
mongoimport ./users.json --jsonArray --collection users --mode upsert --upsertFields email --uri %REORMONGOURI%

ECHO ...
ECHO --- Insertion completed
`,
  { encoding: 'utf8' }
);

// Bash version (for Linux/Mac).

fs.writeFileSync(
  path.join(target, 'import.sh'),
  `
#!/bin/bash

REORMONGOURI=$1
if [ -z "$REORMONGOURI" ] 
then 
  REORMONGOURI="mongodb://localhost/reorientation-local"
fi

echo "--- Inserting places"
echo "... Inserting institutions (etablissements)"
mongoimport ./institutions.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri $REORMONGOURI
echo "... Inserting hospitals"
mongoimport ./hospitals.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri $REORMONGOURI
echo "... Inserting clinics"
mongoimport ./clinics.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri $REORMONGOURI

echo "..."
echo "--- Inserting sectors"
mongoimport ./sectors.json --jsonArray --collection sectors --mode upsert --upsertFields sectorId --uri $REORMONGOURI

echo "..."
echo "--- Inserting users"
mongoimport ./users.json --jsonArray --collection users --mode upsert --upsertFields email --uri $REORMONGOURI

echo "..."
echo "--- Insertion completed"
`,
  { encoding: 'utf8' }
);

// Write removal script.

fs.writeFileSync(
  path.join(target, 'remove.js'),
`
// This script will remove every object generated for the current environment.
//
// USAGE:
//   mongo [database-name or connection-uri] remove.js

// Data

var placeIds = ${ JSON.stringify([].concat( generated.institutions, generated.hospitals, generated.clinics ).map(p => p.placeId), null, '  ') };

var sectorIds = ${ JSON.stringify(generated.sectors.map(s => s.sectorId), null, '  ') };

var userEmails = ${ JSON.stringify(generated.users.map(u => u.email), null, '  ' ) };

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
`,
  { encoding: 'utf8' }
);

// Write a summary file (makes easier to quickly access all object names and IDs).

fs.writeFileSync(
  path.join(target, 'summary.yml'),
`
---
places:
  institutions:
${ generated.institutions.map(p => `  - "${ p.name } (${ p.placeId})"`).join('\n') }
  hospitals:
${ generated.hospitals.map(p => `  - "${ p.name } (${ p.placeId})"`).join('\n') }
  clinics:
${ generated.clinics.map(p => `  - "${ p.name } (${ p.placeId})"`).join('\n') }
sectors:
${ generated.sectors.map(s => `  - "${ s.language.fr.name } (${ s.sectorId})"`).join('\n') }
users:
${ generated.users.map(u => `- "${ u.prenom } ${ u.nom } (${ u.email})"`).join('\n') }

`,
  { encoding: 'utf8' }
);

info(`Output written to "${ target }".`);
info(`See "${ path.join(target, 'summary.yml') }" for details.`)
info('Done!');
