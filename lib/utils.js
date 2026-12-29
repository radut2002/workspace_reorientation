const https = require('https');
const http = require('http');
const QRCode = require('qrcode');
const roleTypes = require('../lib/roles').roleTypes;
const moment = require('moment');
const mongoose = require('mongoose');

/**
 * Check if string is JSON.
 *
 * @param {String} string str to test.
 * @return Boolean is json.
 */
function isJson(str) {
	try {
		JSON.parse(str);
	} catch (e) {
		return false;
	}
	return true;
}
module.exports.isJson = isJson;
/**
 * Converts a string to a boolean value.
 *
 * @param {String} string String to convert into a boolean.
 * @return The converted value into boolean.
 */
function stringToBoolean(string) {
	if (string == null) return false;

	switch (string.toLowerCase().trim()) {
		case 'true': case 'yes': case '1': return true;
		case 'false': case 'no': case '0': return false;
		default: return Boolean(string);
	}
}
module.exports.stringToBoolean = stringToBoolean;

/**
 * Gets the specified `url` using the `https` module and calls back with a buffer containing the response's content.
 * @param {string | RequestOptions | URL} url URL to fetch. Can be a `string`, `URL` or `RequestOptions` object.
 * @param {Function} callback Callback function invoked with the resulting buffer.
 */
module.exports.httpsGet = function httpsGet(url, callback) {

	https.get(url, res => {

		let chunks = [];

		res.on('error', err => callback(err));
		res.on('data', chunk => chunks.push(chunk));
		res.on('end', () => callback(null, Buffer.concat(chunks)));
	});

}

/**
 * Gets the specified `url` using the `http` module and calls back with a buffer containing the response's content.
 * @param {string | RequestOptions | URL} url URL to fetch. Can be a `string`, `URL` or `RequestOptions` object.
 * @param {Function} callback Callback function invoked with the resulting buffer.
 */
module.exports.httpGet = function httpGet(url, callback) {
	http.get(url, res => {
		const chunks = [];

		res.on('error', err => callback(err));
		res.on('data', chunk => chunks.push(chunk));
		res.on('end', () => callback(null, Buffer.concat(chunks)));
	});
}

/**
 * Gets a qr code for the specified `url`.
 * @param { url } url on which we generate a qrcode
 * @param {Function} callback Callback function invoked with the resulting data (png as base64).
 */
module.exports.getQRCode = function getQRCode(url, callback) {
	const options = {
		errorCorrectionLevel: 'H'
	};
	QRCode.toDataURL(url, options, function (err, data) {
		callback(err, data);
	})
}

/**
 * canConfigurePlaces, feature toogle from env var if places configuration is available (always for admin
 * @param {string} user role from req.user.role.
 */
function canConfigurePlaces(userRole) {
	return (process.env.REOR_CONFIGURE_PLACES != null
		&& stringToBoolean(process.env.REOR_CONFIGURE_PLACES)
		&& (userRole === roleTypes.GESTIONNAIREETABLISSEMENT || userRole === roleTypes.GESTIONNAIREINSTALLATION )
		) || (userRole === roleTypes.ADMIN);
}
module.exports.canConfigurePlaces = canConfigurePlaces;

/**
 * canCreatePlaces, feature toogle from env var if places configuration is available (always for admin)
 * @param {string} user role from req.user.role.
 */
function canCreatePlaces(userRole) {
	return (process.env.REOR_CREATE_PLACES != null
		&& stringToBoolean(process.env.REOR_CREATE_PLACES)
		&& (userRole === roleTypes.GESTIONNAIREETABLISSEMENT || userRole === roleTypes.GESTIONNAIREINSTALLATION )
	) || (userRole === roleTypes.ADMIN);
}
module.exports.canCreatePlaces = canCreatePlaces;

/**
 * Returns whether the patient limit configuration is activated or not.
 * @returns True if activated, false if not activated.
 */
function isPatientLimitActivated() {
	if (!process.env.REOR_PATIENT_LIMIT) {
		return false;
	} else {
		return stringToBoolean(process.env.REOR_PATIENT_LIMIT);
	}
}
module.exports.isPatientLimitActivated = isPatientLimitActivated;

/**
 * DayName values possible for query param.
 */
const dayNamesEnum = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'holiday'];
module.exports.dayNamesEnum = dayNamesEnum;

//-- Validations --//
// E-mail
/** Regular expression to validate email addresses. */
const emailRegEx = /^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.(?!\.)[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
module.exports.emailRegEx = emailRegEx;

/** Regular expression to validate the password. Can not contain withespaces and must have at least 8 characters. */
const passwordRegEx = /^[^\s]{8,}$/;
module.exports.passwordRegEx = passwordRegEx;

/** Regular expression to validate first name, last name. */
const firstNameLastNameRegEx = /^((?!www)([-' a-zA-ZÀ-ž.]){1,64})$/;
module.exports.firstNameLastNameRegEx = firstNameLastNameRegEx;

const extensionRegEx = /^[0-9]{1,5}$/;
module.exports.extensionRegEx = extensionRegEx;

/** Regular expression for any characters and having length between 1 and 40. */
const max40RegEx = /^.{1,40}$/;
module.exports.max40RegEx = max40RegEx;

const max64RegEx = /^.{1,64}$/;
module.exports.max64RegEx = max64RegEx;

const max100RegEx = /^.{1,100}$/;
module.exports.max100RegEx = max100RegEx;

const max256RegEx = /^.{1,256}$/;
module.exports.max256RegEx = max256RegEx;

const phoneMask = {
	'NA': '(999) 999-9999',
	'EU': '99 99 99 99 99'
};
module.exports.phoneMask = phoneMask;

const phoneRegex = {
	'EU': /^[0]{1}[0-9]{1}([\s]{0,1}[0-9]{2}){4}$/,
	'NA': /^[(]{0,1}[0-9]{3}[)]{0,1}[\s]{0,1}[0-9]{3}[-\s]{0,1}[0-9]{4}$/
}
module.exports.phoneRegex = phoneRegex;

const xssPreventionRegex = /<(|\/|[^>\/bi]|\/[^>bi]|[^\/>][^>]+|\/[^>][^>]+)>/;
module.exports.xssPreventionRegex = xssPreventionRegex;

/**
 * The possible values for the automatic closure delay Place parameter.
 */
module.exports.AUTOMATIC_CLOSURE_DELAY_VALUES = [0, 30, 60, 120, 240];

/**
 * Amendments type
 */
module.exports.AMENDMENTS = {
	HOLIDAY: 'holiday',
	CLOSURE: 'punctualClosure',
	OPENING: 'punctualOpening'
};

/**
 * The maximum number of char for a Place's name.
 */
module.exports.NAME_MAX_NB_CHAR = 64;

/**
 * Compares two strings for sort based on string property.
 *
 * @param {Object} a First object of the comparison.
 * @param {Object} b Second object of the comparison.
 * @param {String} key Key to retrieve the strings to compare.
 * @returns `0` if `a` and `b` are the same, `1` if `a` is bigger than `b`, `-1` if `a` is smaller than `b`.
 */
module.exports.compareString = (a, b, key) => {
	if (normalize(a[key]) < normalize(b[key])) {
		return -1;
	}
	if (normalize(a[key]) > normalize(b[key])) {
		return 1;
	}

	return 0;
}

/**
 * Possible values for the statuses of a pending clinic creation.
 */
module.exports.CLINIC_CREATION_STATUSES_ENUM = {
	EMPTY: 'empty',
	DONE_EMPTY: 'doneEmpty',
	DONE: 'done',
	ACTIVE: 'active',
	ERROR: 'error'
};

module.exports.punctualCounterReducer = (accumulator, currentValue) => { 
	currentValue = moment(currentValue).toISOString();

	if (accumulator[currentValue]) {
		accumulator[currentValue]++;
	} else {
		accumulator[currentValue] = 1;
	}

	return accumulator;
};

/**
 * Get normalize string, replace accent
 * @param {string} original string
 * @returns {string} string without accents.
 */
function normalize(str) {
	const diacritics = [
		/[\300-\306]/g, /[\340-\346]/g,  // A, a
		/[\310-\313]/g, /[\350-\353]/g,  // E, e
		/[\314-\317]/g, /[\354-\357]/g,  // I, i
		/[\322-\330]/g, /[\362-\370]/g,  // O, o
		/[\331-\334]/g, /[\371-\374]/g,  // U, u
		/[\321]/g, /[\361]/g, // N, n
		/[\307]/g, /[\347]/g,  // C, c
		/[\355]/g, /[\375]/g, /[\377]/g // Y, y
	];
	const chars = ['A', 'a', 'E', 'e', 'I', 'i', 'O', 'o', 'U', 'u', 'N', 'n', 'C', 'c', 'Y', 'y'];

	if (str != null) {
		for (let i = 0; i < diacritics.length; i++) {
			str = str.replace(diacritics[i], chars[i]);
		}

		return str.toUpperCase();
	} else {
		return str;
	}
}
module.exports.normalize = normalize;

/**
 * Get normalize string, replace accent
 * @param {object} object to iterate
 * @returns {string[]} array of properties.
 */
function getDeepKeys(obj) {
	let keys = [];
	for(let key in obj) {
		keys.push(key);
		if(typeof obj[key] === "object") {
			let subkeys = getDeepKeys(obj[key]);
			keys = keys.concat(subkeys.map(subkey => {
				return key + "." + subkey;
			}));
		}
	}
	return keys;
}
module.exports.getDeepKeys = getDeepKeys;
/**
 * Get a default schedule
 * @param {string} tzid timezone
 */
module.exports.getDefaultSchedule = (tzid) => {
	return {
		"_id" : mongoose.Types.ObjectId(),
		"dateFrom" : moment.tz(tzid).set({ years:2015, months:6, days:15}).startOf("day").toDate(),
		"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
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
			},
			"holiday": {
				"open": 480,
				"close": 1200
			}
		},
		"blockedHours": {
			"mon": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"tue": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"wed": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"thu": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"fri": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"sat": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"sun": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440],
			"holiday": [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360, 390, 420, 450, 480, 510, 540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, 1050, 1080, 1110, 1140, 1170, 1200, 1230, 1260, 1290, 1320, 1350, 1380, 1410, 1440]
		},
		"openSlotAgreementAmount": {
			"mon": 0,
			"tue": 0,
			"wed": 0,
			"thu": 0,
			"fri": 0,
			"sat": 0,
			"sun": 0,
			"holiday": 0
		},
		"patientLimit": {
			"mon": 999,
			"tue": 999,
			"wed": 999,
			"thu": 999,
			"fri": 999,
			"sat": 999,
			"sun": 999,
			"holiday": 999
		},
		"unknownPatientLimit": {
			"mon": 999,
			"tue": 999,
			"wed": 999,
			"thu": 999,
			"fri": 999,
			"sat": 999,
			"sun": 999,
			"holiday": 999
		}
	}
}

/**
 * Possible range in the dashboard page.
 */
module.exports.STATS_RANGE = {
	WEEK: 'week',
	MONTH: 'month',
	LAST_MONTH: 'lastMonth',
	YEAR: 'year',
	FOREVER: 'forever'
};

