'use strict';

/**
 * Script for the User service ($Ajax call).
 */
var ExclusionBlockService = function () {
	/*
		GET
	*/

	/**
	 * Gets all exclusion blocks.
	 * @param {object} payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getAllExclusionBlocks(payload, success, fail) {
		_ajaxCall('GET', '/getAllExclusionBlocks/', payload, success, fail, false);
	}

	/**
	 * Gets exclusion blocks for a clinic.
	 * @param {string} placeId placeId of clinic.
	 * @param {object} payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getExclusionBlocksForClinic(placeId, payload, success, fail) {
		var uri = '/getExclusionBlocksForClinic/' + placeId;

		_ajaxCall('GET', uri, payload, success, fail, false);
	}

	/*
		PATCH
	*/

	/**
	 * Gets exclusion blocks for a clinic.
	 * @param {string} placeId placeId of clinic.
	 * @param {string} blockId for excludedPathologies of clinic.
	 * @param {string} complaintId for excludedPathologies of clinic.
	 * @param {object} payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _setComplaintStatusInExclusionBlockForClinic(placeId, blockId, complaintId, payload, success, fail) {
		var uri = '/setComplaintStatusInExclusionBlockForClinic/' + placeId + '/' + blockId + '/' + complaintId;

		_ajaxCall('PATCH', uri, payload, success, fail, false);
	}

	/*
		POST
	*/

	/**
	 * remove exclusion blocks from clinic.
	 * @param {string} placeId placeId of clinic.
	 * @param {object} payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _addExclusionBlocks(placeId, payload, success, fail) {
		var uri = '/addExclusionBlocks/' + placeId;

		_ajaxCall('POST', uri, JSON.stringify(payload), success, fail, true);
	}

	/*
		PUT
	*/

	/**
	 * remove exclusion blocks from clinic.
	 * @param {string} placeId placeId of clinic.
	 * @param {object} payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _removeExclusionBlocks(placeId, payload, success, fail) {
		var uri = '/removeExclusionBlocks/' + placeId;

		_ajaxCall('PUT', uri, JSON.stringify(payload), success, fail, true);
	}

	return {
		/* GET */
		getAllExclusionBlocks: _getAllExclusionBlocks,
		getExclusionBlocksForClinic: _getExclusionBlocksForClinic,
		/* PATCH */
		setComplaintStatusInExclusionBlockForClinic: _setComplaintStatusInExclusionBlockForClinic,
		/* POST */
		addExclusionBlocks: _addExclusionBlocks,
		/* PUT */
		removeExclusionBlocks: _removeExclusionBlocks
	}
}();
