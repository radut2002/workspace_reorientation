'use strict';

/**
 * Script for the User service ($Ajax call).
 */
var UserService = function () {

	/* 
		GET
	*/


	/**
	 * Gets the hospitals for a user role downgrade.
	 * 
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getDowngradableHospitals(success, fail) {
		_ajaxCall('GET', '/userManager/getDowngradableHospitals', null, success, fail, false);
	}


	/* 
		PUT
	*/


	/**
	 * Activates a user.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _activateUser(payload, success, fail) {
		_ajaxCall('PUT', '/userManager/activateUser', payload, success, fail, false);
	}

	/**
	 * Deactivates a user.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _deactivateUser(payload, success, fail) {
		_ajaxCall('PUT', '/userManager/deactivateUser', payload, success, fail, false);
	}

	/**
	 * Deletes a user.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _deleteUser(payload, success, fail) {
		_ajaxCall('PUT', '/userManager/deleteUser', payload, success, fail, false);
	}

	/**
	 * Transfers a user.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _deleteUser(payload, success, fail) {
		_ajaxCall('PUT', '/userManager/deleteUser', payload, success, fail, false);
	}

	/**
	 * Deletes a user.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _transferUser(payload, success, fail) {
		_ajaxCall('PUT', '/userManager/transferUser', payload, success, fail, false);
	}

	/**
	 * Updates user profile.
	 * 
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _updateUserProfile(payload, success, fail) {
		_ajaxCall('PUT', '/userManager/updateUserProfil', payload, success, fail, false);
	}


	return {
		/* GET */
		getDowngradableHospitals: _getDowngradableHospitals,
		/* PUT */
		activateUser: _activateUser,
		deactivateUser: _deactivateUser,
		deleteUser: _deleteUser,
		transferUser: _transferUser,
		updateUserProfile: _updateUserProfile
	}
}();
