require('../lib/models/administrativeRegion');
const mongoose = require('mongoose');
const AdministrativeRegion = mongoose.model('Administrative_region');

/**
 * Gets a doctor collection identified by its `hospitalIds`.
 *
 * Calls back with an error if the doctor can not be found.
 *
 * @param {String} countryCode
 * @param {Object} select  Fields to select.
 * @param {Object} sort Sort On Fields.
 * @param {Function} callback Callback function.
 */
function getRegions(countryCode, select, sort, callback) {

	const match = {};
	if (countryCode) {
		match.countryCode = { $eq: countryCode };
	}

	const query = AdministrativeRegion.find(match);

	if (select) {
		query.select(select);
	}

	if (sort) {
		query.sort(sort);
	}

	query.lean().exec(callback);
}
module.exports.getRegions = getRegions;