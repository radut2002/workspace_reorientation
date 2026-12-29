'use strict';
var moment = require('moment-timezone');

/* get the nth sunday of of the month
* @param {number} Year
* @param {number} month
* @param {number} optional nth sunday
*/
exports.nthSundayOfTheMonth = function nthSundayOfTheMonth(year, month, nth){
	nth = nth || 1;
	var result = moment().set({year: year, month: month}).startOf('month');
	// Fisrt of the month
	while (result.day() !== 0 ) {
		result.add(1, 'day');
	}
	// nth of the month
	result.add(nth - 1, 'week');
	return result;
}

/* get the last sunday of of the month
* @param {number} Year
* @param {number} month
*/
exports.lastSundayOfTheMonth = function nthSundayOfTheMonth(year, month){
	var result = moment().set({year: year, month: month}).endOf('month').startOf('day');
	// last of the month
	while (result.day() !== 0 ) {
		result.subtract(1, 'day');
	}
	return result;
}