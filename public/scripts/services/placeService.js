'use strict';

/**
 * Script for the Place service ($Ajax call).
 */
var PlaceService = function () {
	/*
		DELETE
	*/


	/**
	 * Deletes a pending place.
	 *
	 * @param {String} placeId ID of the place to delete
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _deletePendingPlace(placeId, success, fail) {
		_ajaxCall('DELETE', '/deletePendingPlace/' + placeId, {}, success, fail, false);
	}


	/*
		GET
	*/

	/**
	 * Retrieves the "addable" clinics.
	 *
	 * @param {String} sectorIds List of clinic's ID as a string.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getAddableClinics(sectorIds, success, fail) {
		_ajaxCall('GET', '/getAddableClinics/' + sectorIds, {}, success, fail, false);
	}

	/**
	 * Retrieves the "all" clinics for ciusss based on hospital's sectors.
	 * @param {string} search for name or description.
	 * @param {Integer} complaintId a boolean.
	 * @param {Boolean} suspectedCovid a boolean.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getClinicsAndHospitals(search, complaintId, suspectedCovid, success, fail) {
		var uri = '/getClinicsAndHospitals?search=' + search + '&complaintId=' + complaintId;
		uri += (typeof suspectedCovid === 'boolean') ? '&useSupportPandemicClinics=' + suspectedCovid : '';

		_ajaxCall('GET', uri, {}, success, fail, false);
	}

	/**
	 * Retrieves the basic informations of a place.
	 *
	 * @param {String} placeId ID of the clinic.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getBasicInformations(placeId, success, fail) {
		_ajaxCall('GET', '/getBasicInformations/' + placeId, {}, success, fail, false);
	}

	/**
	 * Retrieves the informations of a sector.
	 *
	 * @param {String} sectorId ID of a sector.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getSector(sectorId, success, fail){
		_ajaxCall('GET', '/getSector/' + sectorId, null, success, fail, false);
	}

	/**
	 * Retrieves the schedule (and informations) for every day of the week.
	 * `[{ dayShortName: String, blockedHours: [], closesAt: String, opensAt: String, hours: [], openSlotAgreementAmount: Number, patientLimit: Number, unknownPatientLimit: Number, schedule: [], soonestPossibleEffectiveDate: String }]`
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {String} requestedScheduleId ID of the requested schedule.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getConfiguredScheduleForClinic(clinicId, requestedScheduleId, success, fail) {
		_ajaxCall('GET', '/configuredScheduleForClinic/' + clinicId + '/' + requestedScheduleId, {}, success, fail, false);
	}

	/**
	 * Retrieves the planned hours for a clinic.
	 *
	 * @param {String} clinicId ID of the clinic.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _getPlannedHoursForClinic(clinicId, success, fail) {
		_ajaxCall('GET', '/getPlannedHoursForClinic/' + clinicId, {}, success, fail, false);
	}

	/**
	 * Retrieves sectors with clinics.
	 *
	 * @param {String} sectorIds List of clinic's ID as a string.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _getSectorsWithClinics(sectorIds, success, fail) {
		_ajaxCall('GET', '/getSectorsWithClinics/' + sectorIds, {}, success, fail, false);
	}

	/*
		PATCH
	*/


	/**
	 * Updates the clinic's ID order of some sectors of an hospital.
	 *
	 * @param {String} hospitalId List of clinic's ID as a string.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _updateSectorsClinicIdsOrder(hospitalId, payload, success, fail) {
		_ajaxCall('PATCH', '/updateSectorsClinicIdsOrder/' + hospitalId, payload, success, fail, false);
	}

    /**
     * Updates the informations of a sector.
     *
     * @param {String} sectorId ID of the place for which to add the sector.
     * @param {Object} payload Call's payload.
     * @param {Function} success Executed function when the call succeeds.
     * @param {Function} fail Executed function when the call fails.
     */
    function _updateSector(sectorId, payload, success, fail) {
        _ajaxCall('PATCH', '/updateSector/' + sectorId, payload, success, fail, false);
    }


    /*
	    POST
	*/


    /**
	 * Creates a new sector and adds it to a place.
	 *
	 * @param {String} placeId ID of the place for which to add the sector.
     * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _addSector(placeId, payload, success, fail){
		_ajaxCall('POST', '/addSector/' + placeId, payload, success, fail, false);
	}

	/**
	 * Adds a holiday for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _addHolidays(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/addHolidays/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Adds a punctual opening for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _addPunctualOpening(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/addPunctualOpening/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Closes a day for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _closeAllDay(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/closeAllDay/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Retrieves the holidays-punctuals (blocked).
	 *
	 * @param {String} placeId ID of the clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _getBlocked(placeId, payload, success, fail) {
		_ajaxCall('POST', '/getBlocked/' + placeId, payload, success, fail, false);
	}

	/**
	 * Removes a holiday for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _removeHoliday(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/removeHoliday/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Resets a schedule's day for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _resetDaySchedule(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/resetDaySchedule/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Removes a punctual closure for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _removePunctualClosure(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/removePunctual/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Removes a punctual opening for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _removePunctualOpening(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/removePunctualOpening/' + clinicId, payload, success, fail, false);
	}

	/**
	 * Saves a planned hours for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	function _savePlannedHoursForClinic(clinicId, payload, success, fail) {
		_ajaxCall('POST', '/savePlannedHoursForClinic/' + clinicId, JSON.stringify(payload), success, fail, true);
	}


	/*
		PUT
	*/


	/**
	 * Applies a planned hours for a clinic.
	 *
	 * @param {String} clinicId ID of a clinic.
	 * @param {Object} payload Call's payload.
	 * @param {Function} success Executed function when the call succeeds.
	 * @param {Function} fail Executed function when the call fails.
	 */
	 function _applyPlannedHoursForClinic(clinicId, payload, success, fail) {
		_ajaxCall('PUT', '/applyPlannedHoursForClinic/' + clinicId, JSON.stringify(payload), success, fail, true);
	}

	return {
		/* DELETE */
		deletePendingPlace: _deletePendingPlace,
		/* GET */
        getSector: _getSector,
        getSectorsWithClinics: _getSectorsWithClinics,
		getAddableClinics: _getAddableClinics,
		getClinicsAndHospitals: _getClinicsAndHospitals,
		getBasicInformations: _getBasicInformations,
		getConfiguredScheduleForClinic: _getConfiguredScheduleForClinic,
		getPlannedHoursForClinic: _getPlannedHoursForClinic,
		/* PATCH */
		updateSectorsClinicIdsOrder: _updateSectorsClinicIdsOrder,
		updateSector: _updateSector,
		/* POST */
        addSector: _addSector,
		addHolidays: _addHolidays,
		addPunctualOpening: _addPunctualOpening,
		closeAllDay: _closeAllDay,
		getBlocked: _getBlocked,
		removeHoliday: _removeHoliday,
		removePunctualClosure: _removePunctualClosure,
		removePunctualOpening: _removePunctualOpening,
		resetDaySchedule: _resetDaySchedule,
		savePlannedHoursForClinic: _savePlannedHoursForClinic,
		/* PUT */
		applyPlannedHoursForClinic: _applyPlannedHoursForClinic
	}
}();
