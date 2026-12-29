'use strict';

/**
 * Script for the RDV service (AJAX call).
 */
var ScheduleService = function () {

	/**
	 * Retrieves the schedule for the clinic view.
	 *
	 * @param {String} clinicIds List of clinic's ID as a string.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _scheduleByClinics(clinicIds, payload, success, fail) {
		_ajaxCall('GET', '/scheduleByClinics/' + clinicIds, payload, success, fail, false);
	}

	return {

		/* GET */
		scheduleByClinics: _scheduleByClinics,
	}
}();
