'use strict';

/**
 * Script for the Doctor service ($Ajax call).
 */
var DoctorService = function () {

	/*
	* GET
	*/

	/**
	 * does a doctor exist.
	 *
	 * @param {String} name Call's doctor name.
	 * @param {String} hospitalIds Call's hospitalIds of doctor.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _doesDoctorExist( name, hospitalIds, success, fail){
		_ajaxCall('GET', '/doesDoctorExist?name='+ name + '&hospitalIds=' + hospitalIds, null, success, fail, false);
	}

	/*
	* PATCH
	*/

	/**
	 * Imports multiple doctors.
	 *
	 * @param {Number} doctorId .
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _updateBasicInformations(doctorId, payload, success, fail){
		_ajaxCall('PATCH', '/updateDoctorBasicInformations/' + doctorId, payload, success, fail, false);
	}

	/*
	* POST
	*/

	/**
	 * add a doctor.
	 *
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _addDoctor(payload, success, fail){
		_ajaxCall('POST', '/addDoctor', payload, success, fail, false);
	}

	/**
	 * Imports multiple doctors.
	 *
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 * @param {Function} always Executed function everytime.
	 */
	function _importDoctors(payload, success, fail, always){
		_ajaxCallWithAlways('POST', '/importDoctors', payload, success, fail, always);
	}

	return {
		addDoctor: _addDoctor,
		doesDoctorExist: _doesDoctorExist,
		importDoctors: _importDoctors,
		updateBasicInformations: _updateBasicInformations
	}
}();
