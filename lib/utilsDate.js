const moment = require('moment');
/**
 * Date/time format strings per languages.
 */
const dateFormat = {
	'fr': {
		longDateFormat: 'dddd D MMMM YYYY',
		longDateFormatWithTime: 'dddd D MMMM YYYY [à] HH:mm'
	},
	'en': {
		longDateFormat: 'dddd, MMMM D, YYYY',
		longDateFormatWithTime: 'dddd, MMMM D, YYYY [at] HH:mm'
	}
};

exports.dateFormat = dateFormat;

/**
 * Short (three letters) day names to use while accessing `Clinic.hours` and `Clinic.blockedHours`.
 * The index of each day in the array matches the value returned by `moment.day()` for any moment.
 */
const ShortDayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
module.exports.ShortDayNames = ShortDayNames;

/** Check if a date is within 48h of now
 *  @param {moment} a date
 *  @returns {boolean} return true if date is within 48h.
 */
module.exports.checkIfDateNear48h = function(date, tzid) {
	const diff = date.diff(moment.tz(tzid).startOf('day'), 'hours');

	return  diff >= 0 && diff < 48;
};


function getRangeOfDates(start, end, key, arr = [start.startOf(key)]) {
	if(start.isAfter(end)){
		throw new Error('start must precede end');
	}

	const next = moment(start).add(1, key).startOf(key);
	if(next.isAfter(end, key)) {
		return arr;
	}
	return getRangeOfDates(next, end, key, arr.concat(next));
}
module.exports.getRangeOfDates = getRangeOfDates;
