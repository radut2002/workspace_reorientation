'use strict';

/**
 * Script for the RDV service (AJAX call).
 */
var RdvService = function () {
	/*
		DELETE
	*/


	/**
	 * Deletes an appointment by its ID.
	 * 
	 * @param {String} idPatient Patient's ID - Appointment number.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _removeAppointment(idPatient, success, fail) {
		_ajaxCall('DELETE', '/removeRDV/' + idPatient, {}, success, fail, false);
	}


	/*
		GET
	*/


	/**
	 * Gets an appointment by its ID.
	 * 
	 * @param {String} idPatient Patient's ID - Appointment number.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getRdvById(idPatient, success, fail) {
		_ajaxCall('GET', '/getRdvById/' + idPatient, {}, success, fail, false);
	}

	/**
	 * Gets the appointment's revert statuses.
	 * 
	 * @param {String} idPatient Patient's ID - Appointment number.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getRevertRdvStatus(idPatient, payload, success, fail) {
		_ajaxCall('GET', '/revertRdvStatus/' + idPatient, payload, success, fail, false);
	}

	/**
	 * Gets an appointment by its ID with all its infos (for the search page).
	 * 
	 * @param {String} idPatient Patient's ID - Appointment number.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _searchRdvById(idPatient, success, fail) {
		_ajaxCall('GET', '/searchRdvById/' + idPatient, {}, success, fail, false);
	}


	/*
		POST
	*/


	/**
	 * Changes the status of an appointment.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _changeRdvStatus(payload, success, fail) {
		_ajaxCall('POST', '/changeStatusRDV', payload, success, fail, false);
	}

	/**
	 * Reverts the status of an appointment.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _revertRdvStatus(payload, success, fail) {
		_ajaxCall('POST', '/revertRdvStatus', payload, success, fail, false);
	}

	/**
	 * Takes an appointment.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _takeRdv(payload, success, fail) {
		_ajaxCall('POST', '/takeRDV', payload, success, fail, false);
	}


	return {
		/* DELETE */
		removeAppointment: _removeAppointment,
		/* GET */
		getRdvById: _getRdvById,
		getRevertRdvStatus: _getRevertRdvStatus,
		searchRdvById: _searchRdvById,
		/* POST */
		changeRdvStatus: _changeRdvStatus,
		revertRdvStatus: _revertRdvStatus,
		takeRdv: _takeRdv
	}
}();
