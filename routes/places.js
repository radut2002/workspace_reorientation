const async = require('async');
const logger = require('../lib/logger');
const moment = require('moment-timezone');
const utils = require('../lib/utils');
const roleTypes = require('../lib/roles').roleTypes;
const rdvManager = require('../lib/rdvManager');
const directionService = require('../lib/directionService');
const placeManager = require('../lib/placeManager');
const sectorManager = require('../lib/sectorManager');
const exclusionBlocManager = require('../lib/exclusionBlocManager');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const AuditEventEnums = require('../lib/auditEventEnum');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const routes = require('./index');
const route_pages = require('./pages');
const placeTypes = require('../lib/placeTypes');
const pandemicPathologies = require('../lib/pandemicPathologies');
/**
 * Common function for error handling.
 *
 * @param {Error} err Error, if any were thrown during process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {String} prefix Logger prefix message.
 */
function _errorHandling(err, req, res, prefix) {
	if (err instanceof ReorientationError) {
		logger.warn(`[${prefix}] Error: ${err.code} : ${err.message}` + (req.params.idClinic ? ` for place: ${req.params.idClinic}` : ''));
		res.status(err.status).send({
			code: err.code,
			message: err.localizedMessage || err.message,
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		logger.error(`[${prefix}] Error: ${err.message} for place: ${req.params.idClinic || req.params.placeId}`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}

/*
	addHolidays route
*/

function _getNbrAppointmentsAllowed(req, res, next, callback) {
	const clinicId = req.params.idClinic;
	const timeSlot = req.body.punctualDate;
	const tzid = req.user.institution.timezone;

	placeManager.getNbrAppointmentsAllowed(clinicId, timeSlot, tzid, (err, nbrAppointmentsAllowed) => {
		if (err) {
			return callback(err, req, res, next);
		} else {
			callback(null, req, res, next, nbrAppointmentsAllowed);
		}
	});
}

/**
 * Checks if the timeslot is already blocked.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _checkIsTimeslotBlocked(req, res, next, nbrAppointmentsAllowed, callback) {
	const clinicId = req.params.idClinic;
	// TODO ADD payload validation and data validation (pontualClosures greater than now() + 2hrs, holidays greater then now() + 3days).
	// TODO Raise 422 UNPROCESSABLE ENTITY if so.
	const modifiedDates = {
		holidays: [],
		punctualClosures: []
	};

	if (req.body.holidayDate instanceof Array) {
		modifiedDates.holidays = req.body.holidayDate;
	} else if (req.body.holidayDate != null) {
		modifiedDates.holidays[0] = req.body.holidayDate;
	}

	if (req.body.punctualDate instanceof Array) {
		modifiedDates.punctualClosures = req.body.punctualDate;
	} else if (req.body.punctualDate != null) {
		modifiedDates.punctualClosures[0] = req.body.punctualDate;
	}

	if (modifiedDates.punctualClosures.length > 0) {
		placeManager.isTimeSlotBlocked(clinicId, modifiedDates.punctualClosures, req.user.institution.timezone, nbrAppointmentsAllowed, (err, placeResult) => {
			if (err) {
				return callback(err, req, res, next);
			}

			if (!placeResult.isTimeSlotBlocked) {
				callback(null, req, res, next, clinicId, modifiedDates, nbrAppointmentsAllowed);
			} else {
				err = new ReorientationError(
					errorCodes.Unavailable,
					'Cannot update one of the holidays/punctual closures requested: timeslot is already blocked.',
					req.i18n.__('_ERR_PLACE_ALREADY_BLOCKED'),
					409
				);
				callback(err, req, res, next);
			}
		});
	} else {
		callback(null, req, res, next, clinicId, modifiedDates, nbrAppointmentsAllowed);
	}
}

/**
 * Checks if the timeslot is already blocked by a punctual closure.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {String} clinicId ID of the clinic.
 * @param {Object} modifiedDates { holidays: Array, punctualClosures: Array }.
 * @param {Number} nbrAppointmentsAllowed, nbr of appointment for that timeslot.
 * @param {Function} callback Callback function.
 */
function _checkIsTimeslotTaken(req, res, next, clinicId, modifiedDates, nbrAppointmentsAllowed, callback) {
	if (modifiedDates.punctualClosures.length > 0) {

		rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime(clinicId, modifiedDates.punctualClosures, req.user.institution.timezone, nbrAppointmentsAllowed, (err, isLimitReach) => {
			if (err) {
				return callback(err, req, res, next);
			}
			if (!isLimitReach) {
				callback(null, req, res, next, clinicId, modifiedDates);
			} else {
				callback(new ReorientationError(
					errorCodes.Unavailable,
					'Cannot update one of the holidays/punctual closures requested: timeslot is already taken.',
					req.i18n.__('_ERR_PLACE_ALREADY_TAKEN'),
					409
				), req, res, next);
			}
		});
	} else {
		callback(null, req, res, next, clinicId, modifiedDates);
	}
}

/**
 * Checks if the clinic already has a holiday or not for the given dates.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {String} clinicId Clinic's ID.
 * @param {Object} modifiedDates Object containing the requested dates { holidays: Array, punctualClosures: Array }.
 * @param {Function} callback Callback function.
 */
function _checkIfClinicHasAlreadyAHoliday(req, res, next, clinicId, modifiedDates, callback) {
	if (modifiedDates.holidays.length > 0) {
		placeManager.doesClinicHasAlreadyAHoliday(clinicId, modifiedDates.holidays, req.user.institution.timezone, (err, isAlreadyAHoliday) => {
			if (err) {
				return callback(err, req, res, next);
			}

			if (!isAlreadyAHoliday) {
				callback(null, req, res, next, clinicId, modifiedDates);
			} else {
				err = new ReorientationError(
					errorCodes.Unavailable,
					'Cannot update one of the holidays/punctual closures requested: date is already converted as a holiday.',
					req.i18n.__('_ERR_PLACE_ALREADY_CONVERTED'),
					409
				);
				callback(err, req, res, next);
			}
		});
	} else {
		callback(null, req, res, next, clinicId, modifiedDates);
	}
}

/**
 * Updates the place holidays (holidays and punctualClosures).
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {String} clinicId of clinic.
 * @param {Object} modifiedDates {holidays: Array, punctualClosures: Array}
 * @param {Function} Callback.
 */
function _updatePlaceHolidays(req, res, next, clinicId, modifiedDates, callback) {
	placeManager.updatePlaceHolidays(clinicId, modifiedDates, req.user.institution.timezone, (err) => callback(err, req, res, next));

}

/**
 * Done updating the place holidays (holidays and punctualClosures) handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error, if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneUpdatePlaceHolidays(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Modified holidays/closures for clinic: ${req.params.idClinic} to database`);
		res.send({
			response: "success"
		});
	}
}

/**
 * Adds a holiday or punctualClosures to a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.addHolidays = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_getNbrAppointmentsAllowed,
		_checkIsTimeslotBlocked,
		_checkIsTimeslotTaken,
		_checkIfClinicHasAlreadyAHoliday,
		_updatePlaceHolidays
	], _doneUpdatePlaceHolidays);
};


/*
	removeHoliday route
*/

/**
 * Deletes a clinic's holiday.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _deletePlaceHoliday(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	//TODO validate payload for name and value (holidayDateToDelete greater than now())
	//TODO Raise status 422 if in error
	const dateToRemove = moment(req.body.holidayDateToDelete).toDate();

	placeManager.removePlaceHoliday(idClinic, dateToRemove, res, (err) => callback(err, req, res, next));
}

/**
 * Done deleting the place holiday (holidays) handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneDeletePlaceHoliday(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info('[Places] Successfully deleted holiday for clinic: ' + req.params.idClinic + ' from database');
		res.send({ response: "success" });
	}
}

/**
 * Deletes a holiday for a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.removeHoliday = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_deletePlaceHoliday,
	], _doneDeletePlaceHoliday);
};


/*
	removePunctual route
*/

/**
 * Deletes the given punctual closure from a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _deletePlacePunctualClosure(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	//TODO validate payload for name and value (punctualDate greater than now())
	//TODO Raise status 422 if in error
	const dateToRemove = moment(req.body.punctualDate).toDate();

	placeManager.removePlacePunctual(idClinic, dateToRemove, (err) => callback(err, req, res, next));
}

/**
 * Done deleting the place ponctula closure handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneDeletePlacePunctualClosure(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Successfully deleted punctual for clinic: ${req.params.idClinic} from database`);
		res.send({ response: "success" });
	}
}

/**
 * Deletes a given punctual closure from a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.removePunctual = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_deletePlacePunctualClosure,
	], _doneDeletePlacePunctualClosure);
};


/*
	addPunctualOpening route
*/

/**
 * Checks that the request body is valid registration payload. Passes an error to next middleware if necessary.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _validatePunctualOpeningPayload(req, res, next, callback) {
	const payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (payload.punctualDate == null || !moment(payload.punctualDate).isValid()) {
		invalidFields.push('punctualDate');
		localizedInvalidFields.push(req.i18n.__('_ERR_PUNCTUAL_DATE_FIELD'));
	}

	if (invalidFields.length !== 0) {
		const message =
			`Invalid request. The following fields are invalid: "${invalidFields.join('", "')}".`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);
		callback(error, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/** _addPunctualOpening private function, add the place punctual opening
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _addPunctualOpening(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	//TODO validate payload for name and value (punctualOpeningDateToAdd greater than now())
	//TODO Raise status 422 if in error
	const dateToAdd = moment(req.body.punctualDate).toDate();

	placeManager.addPlacePunctualOpening(idClinic, dateToAdd, (err) => callback(err, req, res, next));
}

/**
 * Done adding the place punctual opening handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneAddPunctualOpening(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Added punctual opening for clinic: ${req.params.idClinic} to database`);
		res.send({ response: "success" });
	}
}

/**
 * Adds a punctual opening to a clinic for a given time.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.addPunctualOpening = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validatePunctualOpeningPayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_addPunctualOpening,
	], _doneAddPunctualOpening);
}


/*
	removePunctualOpening route
*/

/**
 * Checks if timeslot is unblocked.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Number} nbrAppointmentsAllowed, nbr of appointment for that timeslot.
 * @param {Function} callback Callback function.
 */
function _checkIsTimeslotUnblocked(req, res, next, nbrAppointmentsAllowed, callback) {
	const idClinic = req.params.idClinic;
	const punctualDate = req.body.punctualDate;

	placeManager.isTimeSlotUnblocked(idClinic, punctualDate, req.user.institution.timezone, nbrAppointmentsAllowed, (err, placeResult) => {
		if (err) {
			callback(err, req, res, next);
		} else if (!placeResult.isTimeSlotBlocked) {
			callback(null, req, res, next, placeResult.availableTimeSlots);
		} else { // Should go in there on second call -> Second validation FE
			err = new ReorientationError(
				errorCodes.Unavailable,
				'Cannot update one of the punctual openings requested: timeslot is already unblocked.',
				req.i18n.__('_ERR_PLACE_ALREADY_UNBLOCKED'),
				409
			);
			callback(err, req, res, next);
		}
	});
}

/**
 * Checks if timeslot is already taken.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Number} availableTimeSlots, nbr of availableTimeSlots.
 * @param {Function} callback Callback function.
 */

function _isTimeSlotTaken(req, res, next, availableTimeSlots, callback) {
	const idClinic = req.params.idClinic;
	const punctualDate = req.body.punctualDate;

	rdvManager.appointmentCountForClinicIdAndRdvTime(idClinic, punctualDate, req.user.institution.timezone, (err, appointmentCount) => {
		if (err) {
			callback(err, req, res, next);
		} else if (appointmentCount < availableTimeSlots) {
			callback(null, req, res, next);
		} else {
			callback(new ReorientationError(
				errorCodes.Unavailable,
				'Cannot update one of the punctual openings requested: timeslot is already taken.',
				req.i18n.__('_ERR_PLACE_ALREADY_TAKEN'),
				409
			), req, res, next);
		}
	});

}

/**
 * Removes the place punctual opening.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _removePunctualOpening(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	//TODO validate payload for name and value (punctualOpeningDateToAdd greater than now())
	//TODO Raise status 422 if in error
	const dateToRemove = moment(req.body.punctualDate).toDate();

	placeManager.removePlacePunctualOpening(idClinic, dateToRemove, (err) => callback(err, req, res, next));
}

/**
 * Done removing the place punctual opening handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneRemovePunctualOpening(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Removed punctual opening for clinic: ${req.params.idClinic} to database`);
		res.send({ response: "success" });
	}
}

/**
 * Removes a punctual opening of a clinic for a given time.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.removePunctualOpening = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validatePunctualOpeningPayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_getNbrAppointmentsAllowed,
		_checkIsTimeslotUnblocked,
		_isTimeSlotTaken,
		_removePunctualOpening,
	], _doneRemovePunctualOpening);
}


/*
	getBlockedSchedules route
*/

/**
 * Handles POST requests for blocked time slots (holidays and punctual closures) between two dates in a clinic's
 * schedule.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 *
 * Parameters:
 * - `clinicId` (params) The ID of the clinic for which blocked time slots are required.
 * - `dateFrom` (body) The date at the beggining of the interval.
 * - `dateTo` (body) The date at the end of the interval.
 *
 * Responds with an object that contains two sorted arrays of dates, `holidays`, `punctualClosures` and `punctualOpenings`.
 */
exports.getBlockedSchedules = (req, res, next) => {
	placeManager.getBlockedSchedules(req.params.clinicId, req.body, req.user.institution.timezone, (err, result) => {
		if (err) {
			_errorHandling(err, req, res, 'Places');
		} else {
			logger.info(`[Places] Got and returned blocked schedules for clinic '${req.params.clinicId}'`);
			res.json(result);
		}
	});
};


/*
	resetDaySchedule route
*/

/**
 * Validates that the payload contains the `resetDate` field, and that it contains a valid date.
 *
 * @param {Request} req Express' Request object.
 * @param {Response} res Express' Response object.
 * @param {Function} next Express' Middleware.
 * @param {Function} callback Callback function.
 */
function _validateResetSchedulePayload(req, res, next, callback) {
	const tzid = req.user.institution.timezone;
	const payload = req.body;
	const resetDate = moment.tz(payload.resetDate, tzid).startOf('day');
	const today = moment().tz(tzid).startOf('day');
	const tomorrowMidnight = moment().tz(tzid).add(1, 'day').endOf('day');
	const invalidFields = [];

	if (payload.resetDate == null) {							// Missing field
		invalidFields.push('resetDate');
	} else if (!resetDate.isValid()) {							// Invalid date
		invalidFields.push('resetDate');
	} else if (today.isAfter(resetDate)) {		// Date in the past
		invalidFields.push('resetDate');
	} else if (tomorrowMidnight.isAfter(resetDate)) {	// Date within tomorrow midnight
		invalidFields.push('resetDate');
	}

	if (req.params.idClinic == null) {							// Missing field
		invalidFields.push('idClinic');
	}

	if (invalidFields.length !== 0) {
		const message = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			invalidFields.length,
			invalidFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.BadRequest, message, message, 400);

		callback(error, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Gets the place with the matching punctuals and holiday date to reset.
 *
 * @param {Request} req Express' Request object.
 * @param {Response} res Express' Response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getPlacesByIdWithFilteredDateInterval(req, res, next, callback) {
	const interval = {
		dateFrom: moment(req.body.resetDate).startOf('day'),
		dateTo: moment(req.body.resetDate).endOf('day')
	};

	placeManager.getPlacesByIdWithFilteredDateInterval([req.params.idClinic], interval, false, false, (err, places) => callback(err, req, res, next, places));
}

/**
 * Removes the punctual openings, punctual closures and holiday for the given place. Place
 * should have been filtered with date interval to remove specific punctuals and holiday.
 *
 * @param {Request} req Express Request object.
 * @param {Response} res Express Response object.
 * @param {Function} next Express Middleware.
 * @param {[Place]} places Contains one place, the one for which we'de like to reset schedule
 * @param {Function} callback Callback function.
 */
function _resetDateSchedule(req, res, next, places, callback) {
	const idClinic = req.params.idClinic;
	const place = places[0]; 				// Only one place will be matched.
	const docsToRemove = {					// Custom object that contains the punctuals and holidays to remove.
		punctualOpenings: place.punctualOpenings,
		punctualClosures: place.punctualClosures,
		holidays: place.holidays
	};

	placeManager.resetSchedule(idClinic, docsToRemove, (err, result) => callback(err, req, res, next));
}

/**
 * Returns the error or the result to the FE.
 *
 * @param {ReorientationError || Error} err Any thrown error during process.
 * @param {Request} req Express' Request object.
 * @param {Response} res Express' Response object.
 * @param {Function} next Express' middleware.
 */
function _doneResetDateSchedule(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		const date = moment(req.body.resetDate).format('YYYY-MM-DD');
		logger.info(`[Places] Schedule reset for clinic: ${req.params.idClinic} for date ${date} to database`);
		res.status(200).send({ response: "success" });
	}
}

/**
 * Resets day to default schedule.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.resetDaySchedule = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateResetSchedulePayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_getPlacesByIdWithFilteredDateInterval,
		_resetDateSchedule
	], _doneResetDateSchedule);
};


/*
	savePlannedHours route
*/

/**
 * Checks the properties of an Object.
 *
 * @param {Array} propertiesToCheck List of properties to check.
 * @param {Object} objToVerify The object we want to verify.
 */
function _validateProperties(propertiesToCheck, objToVerify) {
	for (let i = 0; i < propertiesToCheck.length; i++) {
		if (!objToVerify.hasOwnProperty(propertiesToCheck[i])) {
			return false;
		}
	}

	return true;
}

/**
 * Checks if open and close hours are valid for every days.
 *
 * @param {Oject} hours object
 */
function _areHoursValid(hours) {
	let result = true;
	const keys = Object.keys(hours);

	for (let key of keys) {
		result = result && (hours[key].open <= hours[key].close);
	}

	return result;
}

/**
 * Checks that the request body is valid registration payload. Passes an error to next middleware if necessary.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback
 */
function _validatePlannedHoursPayload(req, res, next, callback) {
	const properties = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'holiday'];

	if (req.body == null) {
		const message = 'Invalid request: payload received was empty.';
		const localizedMessage = req.i18n.__('_ERR_EMPTY_REQUEST');
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);

		callback(error, req, res, next);
	} else {
		const payload = req.body;
		const invalidFields = [];
		const localizedInvalidFields = [];

		if (payload.plannedHours.hours == null) {
			invalidFields.push('hours');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD'));
		}

		if (payload.plannedHours.hours != null && !_validateProperties(properties, payload.plannedHours.hours)) {
			invalidFields.push('hours');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD'));
		}

		if (payload.plannedHours.hours != null && _validateProperties(properties, payload.plannedHours.hours) && !_areHoursValid(payload.plannedHours.hours)) {
			invalidFields.push('hours');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD'));
		}

		if (payload.plannedHours.blockedHours == null) {
			invalidFields.push('blockedHours');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_BLOCKED_HOURS_FIELD'));
		}

		if (payload.plannedHours.blockedHours != null && !_validateProperties(properties, payload.plannedHours.blockedHours)) {
			invalidFields.push('blockedHours');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_BLOCKED_HOURS_FIELD'));
		}

		if (payload.plannedHours.openSlotAgreementAmount == null) {
			invalidFields.push('openSlotAgreementAmount');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_OPENSLOTS_AGREEMENT_FIELD'));
		}

		if (payload.plannedHours.openSlotAgreementAmount != null && !_validateProperties(properties, payload.plannedHours.openSlotAgreementAmount)) {
			invalidFields.push('openSlotAgreementAmount');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_OPENSLOTS_AGREEMENT_FIELD'));
		}

		if (payload.plannedHours.multipleSlots == null) {
			invalidFields.push('multipleSlots');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_MULTIPLESLOTS_FIELD'));
		}

		if (payload.plannedHours.multipleSlots != null && !_validateProperties(properties, payload.plannedHours.multipleSlots)) {
			invalidFields.push('multipleSlots');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_MULTIPLESLOTS_FIELD'));
		}

		if (invalidFields.length !== 0) {
			let message =
				'Invalid request. The following fields are invalid: "' + invalidFields.join('", "') + '".';
			let localizedMessage = req.i18n.__n(
				'_ERR_INVALID_REQUEST_FIELDS',
				localizedInvalidFields.length,
				localizedInvalidFields.join('", "')
			);
			let error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);
			callback(error, req, res, next);
		} else {
			callback(null, req, res, next);
		}
	}
}


/**
 * Saves plannedHours to DB (update/Insert). Passes an error to next middleware if necessary.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback
 */
function _savePlannedHours(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	const plannedHours = req.body.plannedHours;

	plannedHours.modifiedAt = moment.tz(req.user.institution.timezone).toDate();
	plannedHours.modifiedBy = req.user.email;
	plannedHours.modificationApplied = false;
	plannedHours.effectiveDate = moment.tz(plannedHours.effectiveDate, req.user.institution.timezone).toDate();

	placeManager.savePlannedHours(idClinic, plannedHours, (err, result) => callback(err, req, res, next, plannedHours));
}

/**
 * Saves creationStatuses to DB (update). Passes an error to next middleware if necessary.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express Middleware
 * @param {Object} plannedHours The plannedHours objec that has been saved in the DB.
 * @param {Function} callback Callback
 */
function _saveCreationStatuses(req, res, next, plannedHours, callback) {
	const idClinic = req.params.idClinic;
	const creationStatuses = (req.body.creationStatuses) ? req.body.creationStatuses : null;
	if (creationStatuses) {
		const updates = { creationStatuses: creationStatuses };
		placeManager.updateBasicInfos(idClinic, updates, req.i18n, (err, result) => callback(err, req, res, next, plannedHours));
	} else {
		callback(null, req, res, next, plannedHours);
	}
}

/**
 * Audits the saved planned hours.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} plannedHours The plannedHours objec that has been saved in the DB.
 * @param {Function} callback Callback's function.
 */
function _savePlannedHoursAuditEvent(req, res, next, plannedHours, callback) {
	const property = [];

	property.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLANNED_HOURS, plannedHours));
	//optional creationStatuses
	if (req.body.creationStatuses) {
		property.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_CREATION_STATUSES, req.body.creationStatuses));
	}
	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLANNED_HOURS_SAVED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		property
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Returns the error or the result to the FE when saving plannedHours to Place.
 *
 * @param {ReorientationError || Error} err Any thrown error during process
 * @param {Request} req Express Request object
 * @param {Response} res Express Responce object
 * @param {Function} next Express Middleware
 */
function _doneSavePlannedSchedule(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Saved planned hours for clinic: ${req.params.idClinic} to database`);
		res.status(200).send({ response: "success" });
	}
}

/**
 * Saves a given plannedHours for a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.savePlannedHoursForClinic = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validatePlannedHoursPayload,
		routes.checkIfCurrentUserHasAuthority,
		_savePlannedHours,
		_saveCreationStatuses,
		_savePlannedHoursAuditEvent
	], _doneSavePlannedSchedule);
}


/*
	getPlannedHours route
*/

/**
 * Gets plannedHours from DB. Return current plannedHours object i.e modificationApplied = false otherwise return and object from current base schedule.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback
 */
function _getPlannedHours(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	const select = { schedules: 1, plannedHours: 1, _id: 0 };

	placeManager.getPlaceById(idClinic, select, req.i18n, (err, place) => {
		if (err) {
			callback(err, req, res, next);
		} else {
			// Filter plannedHours for modificationApplied: false
			const filteredPlannedHours = place.plannedHours.filter(item => !item.modificationApplied);
			let result = { hours: null, blockedHours: null, openSlotAgreementAmount: null, patientLimit: null, unknownPatientLimit: null };
			let error = null;

			if (filteredPlannedHours.length) {
				result = JSON.parse(JSON.stringify(filteredPlannedHours[0]));

				delete result._id;
				delete result.modificationApplied;
				delete result.modifiedAt;
				delete result.modifiedBy;

				if (!result.patientLimit) {
					result.patientLimit = { mon: 0, tue: 0, wed: 0, thu: 0, fri: 0, sat: 0, sun: 0, holiday: 0 };
				}

				if (!result.unknownPatientLimit) {
					result.unknownPatientLimit = { mon: 0, tue: 0, wed: 0, thu: 0, fri: 0, sat: 0, sun: 0, holiday: 0 };
				}

				if (!result.multipleSlots) {
					result.multipleSlots = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [], holiday: [] };
				}

				callback(error, req, res, next, result);
			} else {
				callback(error, req, res, next, null);
			}
		}
	});
}

/**
 * Returns the result or the error.
 *
 * @param {Error || ReorientationError} err Error, if any are thrown.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} plannedHours The plannedHours.
 */
function _doneGetPlannedSchedule(err, req, res, next, plannedHours) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		if (plannedHours) {
			res.json(plannedHours);
		} else {
			res.status(204).send();
		}
	}
}

/**
 * Gets the plannedHours of a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.getPlannedHoursForClinic = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfCurrentUserHasAuthority,
		_getPlannedHours,
	], _doneGetPlannedSchedule);
}


/*
	applyPlannedHoursForClinic route
*/

/**
 * Checks if effectiveDate is valide (a date and 2 days from now at least).
 *
 * @param {String} strDate Date
 * @param {String} tzid Timezone
 * @param {Number} daysFromNow for evaluation
 * @returns {Boolean} Result return true if date is valid
 */
function _isEffectiveDateValid(strDate, tzid, daysFromNow) {
	const dateToTest = moment.tz(strDate, tzid);

	return dateToTest.isValid() && dateToTest.isSameOrAfter(moment.tz(tzid).startOf('day').add(daysFromNow, 'days'));
}

/**
 * Checks that the request body is valid for effectiveDate payload. Passes an error to next middleware if necessary.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback
 */
function _validateEffectiveDatePayload(req, res, next, callback) {
	if (!req.body) {
		const message = 'Invalid request: payload received was empty.';
		const localizedMessage = req.i18n.__('_ERR_EMPTY_REQUEST');
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);

		callback(error, req, res, next);
	} else {
		const payload = req.body;
		const invalidFields = [];
		const localizedInvalidFields = [];

		const daysFromNow = req.url.includes('/activatePendingClinic') ? 0 : 2;
		if (!payload.effectiveDate) {
			invalidFields.push('effectiveDate');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_EFFECTIVE_DATE_FIELD'));
		}

		if (payload.effectiveDate != null && !_isEffectiveDateValid(payload.effectiveDate, req.user.institution.timezone, daysFromNow)) {
			invalidFields.push('effectiveDate');
			localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_EFFECTIVE_DATE_FIELD'));
		}

		if (invalidFields.length !== 0) {
			const message = `Invalid request. The following fields are invalid: "${invalidFields.join('", "')}".`;
			const localizedMessage = req.i18n.__n(
				'_ERR_INVALID_REQUEST_FIELDS',
				localizedInvalidFields.length,
				localizedInvalidFields.join('", "')
			);
			const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);

			callback(error, req, res, next);
		} else {
			callback(null, req, res, next);
		}
	}
}

/**
 * Apply plannedHours. Copy plannedHours object to schedule, adjust previous schedule dateTo.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback
 */
function _applyPlannedHours(req, res, next, callback) {
	const idClinic = req.params.idClinic;
	const tzid = req.user.institution.timezone;
	const effectiveDate = moment.tz(req.body.effectiveDate, tzid).startOf('day').toDate();

	placeManager.applyPlannedHours(idClinic, req.session.user.email, effectiveDate, tzid, req.i18n, (err, result) => {
		if (err) {
			callback(err, req, res, next);
		} else {
			callback(null, req, res, next, result.plannedHours, result.newSchedule, result.previousSchedule);
		}
	});
}

/**
 * Audits the saved planned hours.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} plannedHours The planned hours object that has been deleted in the DB.
 * @param {Object} newSchedule The new schedule object that has been saved in the DB.
 * @param {Object} previousSchedule The previous schedule object that has been updated in the DB.
 * @param {Function} callback Callback's function.
 */
function _applyPlannedHoursAuditEvent(req, res, next, plannedHours, newSchedule, previousSchedule, callback) {
	const plannedHoursProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLANNED_HOURS, plannedHours);
	const scheduleProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SCHEDULE, newSchedule);
	const dateToProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.DATE_TO, previousSchedule.dateTo);
	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLANNED_HOURS_APPLIED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		[plannedHoursProperty, scheduleProperty, dateToProperty]
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Returns the result or the error.
 *
 * @param {Error || ReorientationError} err Error if any are thrown.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneApplyPlannedSchedule(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Apply planned hours for clinic: ${req.params.idClinic} to database`);
		res.status(200).send({ response: "success" });
	}
}

/**
 * Applies the plannedHours of a clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function applyPlannedHoursForClinic(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateEffectiveDatePayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_applyPlannedHours,
		_applyPlannedHoursAuditEvent
	], _doneApplyPlannedSchedule);
}
exports.applyPlannedHoursForClinic = applyPlannedHoursForClinic;


/*
	getPlaceBasicInfos route.
*/

/**
 * Gets the basic infos of a requested clinic.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback Callback function
 */
function _getPlaceBasicInfos(req, res, next, callback) {
	const select = { _id: 0, placeId: 1, name: 1, description: 1, ownPatientOnly: 1, address: 1, formattedAddress: 1, phone: 1, locale: 1, active: 1, supportPandemic: 1, personalizedSpecification: 1, sisterClinicType: 1, appointmentType: 1, appointmentTypeInstructions: 1, automaticClosureDelay: 1, parentPlaces: 1, creationStatuses: 1, placeType: 1, doctorRedirection: 1, sectorIds: 1, useExternalSystems: 1, region: 1 };

	placeManager.getPlaceById(req.params.idClinic, select, req.i18n, (err, result) => {
		if (err) {
			callback(err, req, res, next, null);
		} else {
			if (!Object.keys(result).includes('automaticClosureDelay')) {
				result.automaticClosureDelay = 120;
			}
			if (!Object.keys(result).includes('useExternalSystems')) {
				result.useExternalSystems = true;
			}

			callback(null, req, res, next, result);
		}
	});
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Object} result Basic infos of the clinic.
 */
function _doneGetBasicInfos(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Get basic infos for clinic: ${req.params.idClinic}`);
		res.json(result);
	}
}

/**
 * Gets Place Basic Infos.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function getPlaceBasicInfos(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfCurrentUserHasAuthority,
		_getPlaceBasicInfos
	], _doneGetBasicInfos)
}
exports.getPlaceBasicInfos = getPlaceBasicInfos;


/*
	updatePlaceBasicInfos route.
*/

/**
 * Validates wether the payload is valid or not, and throws an error if not.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _validateUpdateBasicInfosPayload(req, res, next, callback) {
	const basicInfoKeys = ['name', 'description', 'supportPandemic', 'appointmentType', 'automaticClosureDelay', 'ownPatientOnly', 'phone', 'address', 'formattedAddress', 'parentPlaces', 'creationStatuses', 'doctorRedirection', 'useExternalSystems', 'region', 'location', 'personalizedSpecification'];
	const bodyKeys = Object.keys(req.body);
	const invalidFields = [];

	bodyKeys.forEach(key => {
		if (!basicInfoKeys.includes(key)) {
			invalidFields.push(key);
		} else if (key === 'automaticClosureDelay') {
			if (!utils.AUTOMATIC_CLOSURE_DELAY_VALUES.includes(req.body.automaticClosureDelay)) {
				invalidFields.push(key);
			}
		} else if (key === 'phone') {
			if (req.body.phone.length && !utils.phoneRegex[res.locals.reorInstance].test(req.body.phone)) {
				invalidFields.push(key);
			}
		} else if (key === 'address' || key === 'formattedAddress') {
			if (!req.body.address.length || !req.body.formattedAddress.length || utils.xssPreventionRegex.test(req.body[key])) {
				invalidFields.push(key);
			}
		} else if (key === 'name') {
			if (req.body.name == null || req.body.name.length === 0) {
				invalidFields.push(key);
			} else {
				if (!utils.max64RegEx.test(req.body.name) || utils.xssPreventionRegex.test(req.body.name)) {
					invalidFields.push(key);
				}
			}
		} else if (key === 'description') {
			if (req.body.description == null || req.body.description.length === 0) {
				invalidFields.push(key);
			} else {
				if (!utils.max256RegEx.test(req.body.description) || utils.xssPreventionRegex.test(req.body.description)) {
					invalidFields.push(key);
				}
			}
		} else if (key === 'parentPlaces') {
			if (req.body.parentPlaces == null || req.body.parentPlaces.length === 0) {
				invalidFields.push(key);
			}
		} else if (key === 'supportPandemic' && !req.reorPandemicMode) {
			invalidFields.push(key);
		} else if (key === 'personalizedSpecification') {
			if (req.body.personalizedSpecification.length && !utils.max64RegEx.test(req.body.personalizedSpecification)) {
				invalidFields.push(key);
			}
		}
	});

	if (req.params.idClinic == null) {
		invalidFields.push('idClinic');
	}

	if (invalidFields.length > 0) {
		const errorMessage = `Invalid parameter(s) : ${invalidFields.toString()}`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			invalidFields.length,
			invalidFields.join('", "')
		);
		const reorError = new ReorientationError(errorCodes.InvalidParameter, errorMessage, localizedMessage, 400);

		callback(reorError, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Validates wether the user has the authority to change the requested fields.
 * Only GestEtablissement should have the right to modify the 'support Pandemic' field.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _validateUserRightsOnBasicInfosToUpdate(req, res, next, callback) {
	const bodyKeys = Object.keys(req.body);
	const userHasAuthority = req.session.user.role === roleTypes.GESTIONNAIREETABLISSEMENT || req.session.user.role === roleTypes.ADMIN;

	if ((bodyKeys.includes('supportPandemic') || bodyKeys.includes('ownPatientOnly')) && !userHasAuthority) {
		const reorError = new ReorientationError(
			errorCodes.Forbidden,
			'Forbidden access on the resquested field.',
			req.i18n.__('_ERR_PLACE_FORBIDDEN'),
			403
		);

		callback(reorError, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Update children collection of given parent clinic.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _updateParentPlaces(req, res, next, callback) {
	const bodyKeys = Object.keys(req.body);
	if (bodyKeys.includes('parentPlaces')) {
		async.waterfall([
			(callback) => {
				//get a copy of the original parentPlaces (needed for the audit)
				const select = { _id: 0, placeId: 1, parentPlaces: 1 };
				placeManager.getPlaceById(req.params.idClinic, select, req.i18n, callback);
			},
			(place, callback) => {
				placeManager.removeChildrenFromParents([req.params.idClinic], place.parentPlaces, (err, results) => {
					callback(err, place);
				})
			},
			(place, callback) => {
				placeManager.addChildrenToParents([req.params.idClinic], req.body.parentPlaces, (err, results) => {
					callback(err, place);
				})
			},
		], (err, place) => {
			callback(err, req, res, next, place.parentPlaces);
		});

	} else {
		callback(null, req, res, next, []);
	}
}
/**
 * Updates the fields of a given clinic.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Array} parentPlaces' previous function result.
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback Callback function.
 */
function _updateBasicInfos(req, res, next, parentPlaces, callback) {
	placeManager.updateBasicInfos(req.params.idClinic, req.body, req.i18n, (err, result) => {
		callback(err, req, res, next, parentPlaces);
	});
}

/**
 * Remove items in directions collection of given clinic.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Array} parentPlaces' previous function result.
 * @param {Function} callback
 */
function _cleanupDirections(req, res, next, parentPlaces, callback) {
	const bodyKeys = Object.keys(req.body);
	if (bodyKeys.includes('address') && bodyKeys.includes('formattedAddress')) {
		directionService.deleteDirections(req.params.idClinic, 'place', (err, result) => {
			callback(err, req, res, next, parentPlaces);
		});
	} else {
		callback(null, req, res, next, parentPlaces);
	}
}

/**
 * Remove items in staticMaps collection of given clinic.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _cleanupStaticMaps(req, res, next, parentPlaces, callback) {
	const bodyKeys = Object.keys(req.body);
	if (bodyKeys.includes('address') && bodyKeys.includes('formattedAddress')) {
		directionService.deleteStaticMaps(req.params.idClinic, 'place', (err, result) => {
			callback(err, req, res, next, parentPlaces);
		});
	} else {
		callback(null, req, res, next, parentPlaces);
	}
}


/**
 * Audits the place's updated fields.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Array} parentPlaces' previous function result.
 * @param {Function} callback
 */
function _removeChildToParentPlacesAuditEvent(req, res, next, parentPlaces, callback) {
	const eventsToAudit = [];
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PARENT_PLACE, req.params.idClinic));

	parentPlaces.forEach((parentId) => {
		eventsToAudit.push(new auditEvent.ReorientationAuditEvent(
			req.session.user,
			req.ip,
			AuditEventEnums.ACTION_TYPES.PLACE_CHILD_REMOVED,
			AuditEventEnums.OBJECT_TYPES.PLACE,
			parentId,
			properties
		));
	});

	let count = 0;
	async.whilst(
		() => count < eventsToAudit.length,
		(callback) => auditEventManager.createAuditEvent(eventsToAudit[count], (err, result) => { count++; callback(err) }),
		(err) => callback(err, req, res, next)
	);
}

/**
 * Audits the place's updated fields.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Array} parentPlaces' previous function result.
 * @param {Function} callback
 */
function _updateBasicInfosAuditEvent(req, res, next, callback) {
	const properties = Object.keys(req.body).map(item => new auditEvent.ReorientationAuditProperty(item, req.body[item]));

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLACE_BASIC_INFOS_UPDATED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => {
		callback(err, req, res, next);
	});
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 */
function _doneUpdateBasicInfos(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Updated basic infos '${Object.keys(req.body).join(', ')}' for clinic: ${req.params.idClinic}`);
		res.status(204).send({});
	}
}

/**
 * Updates given fields in body for the given place.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function updatePlaceBasicInfos(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateUpdateBasicInfosPayload,
		_validateUserRightsOnBasicInfosToUpdate,
		routes.checkIfCurrentUserHasAuthority,
		_updateParentPlaces,
		_updateBasicInfos,
		_cleanupDirections,
		_cleanupStaticMaps,
		_removeChildToParentPlacesAuditEvent,
		_updateBasicInfosAuditEvent
	], _doneUpdateBasicInfos)
}
exports.updatePlaceBasicInfos = updatePlaceBasicInfos;


/*
	getSchedulesForClinic route.
*/

/**
 * Gets schedules and plannedHours for a given clinic.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _getSchedulesAndPlannedHours(req, res, next, callback) {
	const select = { _id: 0, placeId: 1, schedules: 1, plannedHours: 1 };

	placeManager.getPlaceById(req.params.idClinic, select, req.i18n, (err, place) => {
		if (err) {
			callback(err, req, res, next, null);
		} else {
			const result = place.schedules
				.map(item => ({ ...item, isSchedule: true }))
				.concat(place.plannedHours.map(item => ({ ...item, isSchedule: false })))
				.sort((a, b) => {
					if ( b.dateFrom === null || b.dateFrom === undefined) {
						return 1;
					} else if (a.dateFrom === null || a.dateFrom === undefined) {
						return -1;
					} else {
						return b.dateFrom.valueOf() - a.dateFrom.valueOf();
					}
				});
			result.forEach(item => {
				delete item.hours;
				delete item.blockedHours;
				delete item.openSlotAgreementAmount;
				delete item.patientLimit;
				delete item.unknownPatientLimit;
				delete item.timeSlotsChangesCount;
			});

			callback(null, req, res, next, result);
		}
	});
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error || ReorientationError} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function _doneGetSchedulesForClinic(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Get schedules for clinic: ${req.params.idClinic}`);
		res.json(result);
	}
}

/**
 * Gets schedules and plannedHours (if exists) for clinic.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function getSchedulesForClinic(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfCurrentUserHasAuthority,
		_getSchedulesAndPlannedHours,
	], _doneGetSchedulesForClinic);
}
exports.getSchedulesForClinic = getSchedulesForClinic;


/*
	deleteSchedule route.
*/

/**
 * Validates the delete schedule payload. Returns an error and the invalid fields if any.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateDeleteSchedulePayload(req, res, next, callback) {
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!req.params.idClinic) {
		invalidFields.push('idClinic');
		localizedInvalidFields.push(req.i18n.__('_ERR_ID_CLINIC_FIELD_MISSING'));
	}

	if (!req.params.scheduleId) {
		invalidFields.push('scheduleId');
		localizedInvalidFields.push(req.i18n.__('_ERR_SCHEDULE_ID_MISSING'));
	}

	if (invalidFields.length > 0) {
		const message = `Invalid request. The following fields are invalid: "${invalidFields.join('", "')}".`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const payloadError = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);

		callback(payloadError, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Deletes the schedule by calling the place manager related function.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _deleteSchedule(req, res, next, callback) {
	const tzid = req.user.institution.timezone;

	placeManager.deleteSchedule(req.params.idClinic, req.params.scheduleId, tzid, req.i18n, (err, updateRes, deletedSchedule, modifiedSchedule) => callback(err, req, res, next, deletedSchedule, modifiedSchedule));
}

/**
 * Creates an audit event for the delete schedule action.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Object} deletedSchedule The deleted schedule.
 * @param {Object} modifiedSchedule The modified schedule.
 * @param {Function} callback Callback's function.
 */
function _deleteScheduleAudit(req, res, next, deletedSchedule, modifiedSchedule, callback) {
	const properties = [];
	const scheduleDeletedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SCHEDULE, deletedSchedule);
	properties.push(scheduleDeletedProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.SCHEDULE_DELETED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, modifiedSchedule));
}

/**
 * Creates an audit event for the modify schedule action.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Object} modifiedSchedule The modified schedule.
 * @param {Function} callback Callback's function.
 */
function _modifyScheduleAudit(req, res, next, modifiedSchedule, callback) {
	const properties = [];
	const scheduleModifiedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SCHEDULE, modifiedSchedule);
	properties.push(scheduleModifiedProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.SCHEDULE_MODIFIED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Calls Express to send back the data to the FE.
 *
 * @param {Error || ReorientationError} err Error, if any.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} schedulesAndPlannedHours Array of all the schedules and planned hours of the clinic.
 */
function _doneDeleteSchedule(err, req, res, next, schedulesAndPlannedHours) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Deleted schedule (_id: ${req.params.scheduleId}) for clinic #${req.params.idClinic}.`);
		res.status(200).json(schedulesAndPlannedHours);
	}
}

/**
 * Deletes a schedule and returns the update list of shcedules and planned hours.
 * Requires (in req.params) : `placeId`, `scheduleId`.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function deleteSchedule(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateDeleteSchedulePayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_deleteSchedule,
		_deleteScheduleAudit,
		_modifyScheduleAudit,
		_getSchedulesAndPlannedHours
	], _doneDeleteSchedule);
}
exports.deleteSchedule = deleteSchedule;


/*
	deletePlannedHours route.
*/

/**
 * Validates the delete plannedHours payload. Returns an error and the invalid fields if any.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateDeletePlannedHoursPayload(req, res, next, callback) {
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!req.params.idClinic) {
		invalidFields.push('idClinic');
		localizedInvalidFields.push(req.i18n.__('_ERR_ID_CLINIC_FIELD_MISSING'));
	}

	if (!req.params.plannedHoursId) {
		invalidFields.push('plannedHoursId');
		localizedInvalidFields.push(req.i18n.__('_ERR_PLANNED_HOURS_ID_MISSING'));
	}

	if (invalidFields.length > 0) {
		const message = `Invalid request. The following fields are invalid: "${invalidFields.join('", "')}".`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const payloadError = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);

		callback(payloadError, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Deletes the plannedHours by calling the place manager related function.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _deletePlannedHours(req, res, next, callback) {
	placeManager.deletePlannedHours(req.params.idClinic, req.params.plannedHoursId, req.i18n, (err, updateResult, deletedPlannedHours) => callback(err, req, res, next, deletedPlannedHours));
}

/**
 * Creates an audit event for the delete plannedHours action.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Object} deletedPlannedHours The deleted plannedHours.
 * @param {Function} callback Callback's function.
 */
function _deletePlannedHoursAudit(req, res, next, deletedPlannedHours, callback) {
	const properties = [];
	const scheduleDeletedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLANNED_HOURS, deletedPlannedHours);
	properties.push(scheduleDeletedProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLANNED_HOURS_DELETED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Calls Express to send back the data to the FE.
 *
 * @param {Error || ReorientationError} err Error, if any.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} schedulesAndPlannedHours Array of all the schedules and planned hours of the clinic.
 */
function _doneDeletePlannedHours(err, req, res, next, schedulesAndPlannedHours) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[Places] Deleting plannedHours (_id: ${req.params.plannedHoursId}) for clinic #${req.params.idClinic} failed. Error: ${err.message}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			err = new Error(`Database error: ${err.message}`);
			err.code = 'dbError';
			logger.error(`[Places] ${err.message}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		logger.info(`[Places] Deleted plannedHours (_id: ${req.params.plannedHoursId}) for clinic #${req.params.idClinic}.`);
		res.status(200).json(schedulesAndPlannedHours);
	}
}

/**
 * Deletes a plannedHours and returns the update list of shcedules and planned hours.
 * Requires (in req.params) : `placeId`, `plannedHoursId`.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function deletePlannedHours(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateDeletePlannedHoursPayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_deletePlannedHours,
		_deletePlannedHoursAudit,
		_getSchedulesAndPlannedHours
	], _doneDeletePlannedHours);
}
exports.deletePlannedHours = deletePlannedHours;


/*
	closeAllDay route.
*/

/**
 * Validates the closeAllDay payload. Throws error if anything isn't OK.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _validateCloseAllDayPayload(req, res, next, callback) {
	const tzid = req.user.institution.timezone;
	const payload = req.body;
	payload.timeslotsToClose = payload.timeslotsToClose || [];
	payload.punctualOpeningsToRemove = payload.punctualOpeningsToRemove || [];
	const today = moment.tz(tzid).startOf('day');
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!(payload.timeslotsToClose instanceof Array)) {
		invalidFields.push('timeslotsToClose');
		localizedInvalidFields.push(req.i18n.__('_ERR_CLOSEALL_FIELD_NOT_AN_ARRAY', 'timeslotsToClose'));
	} else if (payload.timeslotsToClose.length && !payload.timeslotsToClose.every(item => moment.tz(item, tzid).isValid())) {			// Invalid date
		invalidFields.push('timeslotsToClose');
		localizedInvalidFields.push(req.i18n.__('_ERR_CLOSEALL_FIELD_INVALID', 'timeslotsToClose'));
	} else if (payload.timeslotsToClose.length && payload.timeslotsToClose.every(item => today.diff(moment.tz(item, tzid), 'minute') > 0)) {		// Date in the past, but allow current day
		invalidFields.push('timeslotsToClose');
		localizedInvalidFields.push(req.i18n.__('_ERR_CLOSEALL_IS_IN_PAST', 'timeslotsToClose'));
	}

	if (!(payload.punctualOpeningsToRemove instanceof Array)) {
		invalidFields.push('punctualOpeningsToRemove');
		localizedInvalidFields.push(req.i18n.__('_ERR_CLOSEALL_FIELD_NOT_AN_ARRAY', 'punctualOpeningsToRemove'));
	} else if (payload.punctualOpeningsToRemove.length && !payload.punctualOpeningsToRemove.every(item => moment.tz(item, tzid).isValid())) {			// Invalid date
		invalidFields.push('punctualOpeningsToRemove');
		localizedInvalidFields.push(req.i18n.__('_ERR_CLOSEALL_FIELD_INVALID', 'punctualOpeningsToRemove'));
	} else if (payload.punctualOpeningsToRemove.length && payload.punctualOpeningsToRemove.every(item => today.diff(moment.tz(item, tzid), 'minute') > 0)) {		// Date in the past, but allow current day
		invalidFields.push('punctualOpeningsToRemove');
		localizedInvalidFields.push(req.i18n.__('_ERR_CLOSEALL_IS_IN_PAST', 'punctualOpeningsToRemove'));
	}

	if (req.params.idClinic == null) {
		invalidFields.push('idClinic');
		localizedInvalidFields.push(req.i18n.__('_ERR_ID_CLINIC_FIELD_MISSING'));
	}

	if (invalidFields.length !== 0) {
		const message = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			invalidFields.length,
			invalidFields.join('", "')
		);
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);

		callback(error, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Closes the day by calling the place manager.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _closeAllDay(req, res, next, callback) {
	placeManager.closeAllDay(
		req.params.idClinic,
		req.body.timeslotsToClose,
		req.body.punctualOpeningsToRemove,
		req.user.institution.timezone,
		req.i18n,
		(err, timeSlotsClosed, punctualOpenings) => callback(err, req, res, next, req.body.timeslotsToClose, req.body.punctualOpeningsToRemove)
	);
}

/**
 * Creates two audit events; one for the added punctual closures, and another one for the removed punctual openings.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} timeSlotsClosed List of the time slots that have been closed (punctual closures added).
 * @param {Array} punctualOpeningsRemoved List of the time slots that have been closed (punctual openings removed).
 * @param {Function} callback Callback function.
 */
function _closeAllDayAuditEvent(req, res, next, timeSlotsClosed, punctualOpeningsRemoved, callback) {
	const eventsToAudit = [];

	if (timeSlotsClosed.length) {
		const punctualClosuresAddedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PUNCTUAL_CLOSURES, timeSlotsClosed.map((elem) => elem));
		const punctualClosuresAddedAuditEventProperties = [punctualClosuresAddedProperty];
		const punctualClosuresAddedAuditEvent = new auditEvent.ReorientationAuditEvent(
			req.session.user,
			req.ip,
			AuditEventEnums.ACTION_TYPES.PLACE_PUNCTUAL_CLOSURES_ADDED,
			AuditEventEnums.OBJECT_TYPES.PLACE,
			req.params.idClinic,
			punctualClosuresAddedAuditEventProperties
		);

		eventsToAudit.push(punctualClosuresAddedAuditEvent);
	}

	if (punctualOpeningsRemoved.length) {
		const punctualOpeningsRemovedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PUNCTUAL_OPENINGS, punctualOpeningsRemoved.map((elem) => elem));
		const punctualOpeningsRemovedAuditEventProperties = [punctualOpeningsRemovedProperty];
		const punctualOpeningsRemovedAuditEvent = new auditEvent.ReorientationAuditEvent(
			req.session.user,
			req.ip,
			AuditEventEnums.ACTION_TYPES.PLACE_PUNCTUAL_OPENINGS_REMOVED,
			AuditEventEnums.OBJECT_TYPES.PLACE,
			req.params.idClinic,
			punctualOpeningsRemovedAuditEventProperties
		);

		eventsToAudit.push(punctualOpeningsRemovedAuditEvent);
	}

	let count = 0;
	async.whilst(
		() => count < eventsToAudit.length,
		(callback) => auditEventManager.createAuditEvent(eventsToAudit[count], (err, result) => { count++; callback(err) }),
		(err) => callback(err, req, res, next)
	);
}

/**
 * Returns the result or the error.
 *
 * @param {Error || ReorientationError} err Error, if any are thrown.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneCloseAllDay(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		const date = moment(req.body.date).format('YYYY-MM-DD');
		logger.info(`[Places] Close all day for clinic: ${req.params.idClinic} for date ${date} to database`);

		res.status(204).send();
	}
}

/**
 * closeAllDay route.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.closeAllDay = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateCloseAllDayPayload,
		routes.checkIfPlaceIsActive,
		routes.checkIfCurrentUserHasAuthority,
		_closeAllDay,
		_closeAllDayAuditEvent
	], _doneCloseAllDay);
}

/**
 * Validates the payload for further actions.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateAddClinicPayload(req, res, next, callback) {
	const basicInfoKeys = ['name', 'description', 'address', 'formattedAddress', 'phone', 'ownPatientOnly', 'parentPlaces', 'supportPandemic', 'appointmentType', 'automaticClosureDelay', 'creationStatuses', 'region', 'location', 'personalizedSpecification'];
	const bodyKeys = Object.keys(req.body);
	const payload = req.body;

	//Difference,  will get the list of missing fields
	const invalidFields = basicInfoKeys.filter(x => !bodyKeys.includes(x));
	//Others validations
	if (invalidFields.length === 0) {
		bodyKeys.forEach(key => {
			if (!basicInfoKeys.includes(key)) {
				invalidFields.push(key);
			} else if (key === 'automaticClosureDelay') {
				if (!utils.AUTOMATIC_CLOSURE_DELAY_VALUES.includes(payload.automaticClosureDelay)) {
					invalidFields.push(key);
				}
			} else if (key === 'phone') {
				if (payload.phone.length && !utils.phoneRegex[res.locals.reorInstance].test(payload.phone)) {
					invalidFields.push(key);
				}
			} else if (key === 'address' || key === 'formattedAddress') {
				if (!payload[key].length) {
					invalidFields.push(key);
				}
			} else if (key === 'name') {
				if (payload.name == null || payload.name.length === 0) {
					invalidFields.push(key);
				} else {
					if (!utils.max64RegEx.test(payload.name)) {
						invalidFields.push(key);
					}
				}
			} else if (key === 'description') {
				if (payload.description == null || payload.description.length === 0) {
					invalidFields.push(key);
				} else {
					if (!utils.max256RegEx.test(payload.description)) {
						invalidFields.push(key);
					}
				}
			} else if (key === 'parentPlaces') {
				if (payload.parentPlaces == null || payload.parentPlaces.length === 0) {
					invalidFields.push(key);
				}
			} else if (key === 'supportPandemic' && !req.reorPandemicMode && payload.supportPandemic) {
				invalidFields.push(key);
			} else if (key === 'personalizedSpecification') {
				if (payload.personalizedSpecification.length && !utils.max64RegEx.test(payload.personalizedSpecification)) {
					invalidFields.push(key);
				}
			}
		});
	}


	if (invalidFields.length > 0) {
		const errorMessage = `Invalid parameter(s) : ${invalidFields.toString()}`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			invalidFields.length,
			invalidFields.join('", "')
		);
		const reorError = new ReorientationError(errorCodes.InvalidParameter, errorMessage, localizedMessage, 400);

		callback(reorError, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Get the next available placeID for further actions.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _getNextPlaceId(req, res, next, callback) {
	placeManager.getNextPlaceId((err, result) => callback(err, req, res, next, result));
}

/**
 * Add clinic, return newly createdClinic.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Int} nextPlaceId' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addClinic(req, res, next, nextPlaceId, callback) {
	const tzid = req.user.institution.timezone;
	const payload = req.body;
	payload.placeId = nextPlaceId;
	placeManager.addPlace(payload, req.i18n, tzid, (err, result) => callback(err, req, res, next, result));
}

/**
 * Update parentPlaces with new children clinics.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdClinic' previous function result.
 * @param {Function} callback Callback's function.
 */
function _updateParentChildren(req, res, next, createdClinic, callback) {
	placeManager.addChildrenToParents([createdClinic.placeId], createdClinic.parentPlaces, (err, result) => callback(err, req, res, next, createdClinic))
}

/**
 *Add clinic audit event.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdClinic' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addClinicAudit(req, res, next, createdClinic, callback) {
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_ID, createdClinic.placeId));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_NAME, createdClinic.name));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_DESCRIPTION, createdClinic.description));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_TYPE, createdClinic.placeType));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PHONE, createdClinic.phone));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.APPOINTMENT_TYPE, createdClinic.appointmentType));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.AUTOMATIC_CLOSURE_DELAY, createdClinic.automaticClosureDelay));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.OWN_PATIENT_ONLY, createdClinic.ownPatientOnly));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PERSONALIZED_SPECIFICATION, createdClinic.personalizedSpecification));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SUPPORT_PANDEMIC, createdClinic.supportPandemic));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PUNCTUAL_CLOSURES, createdClinic.punctualClosures));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PUNCTUAL_OPENINGS, createdClinic.punctualOpenings));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ADDRESS, createdClinic.address));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.FORMATTED_ADDRESS, createdClinic.formattedAddress));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PARENT_PLACE, createdClinic.parentPlaces));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PENDING, createdClinic.pending));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_REGISTRABLE, createdClinic.registrable));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_ACTIVE, createdClinic.active));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLANNED_HOURS, createdClinic.plannedHours));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SCHEDULE, createdClinic.schedules));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_HOLIDAYS, createdClinic.holidays));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.EXCLUDED_PATHOLOGIES, createdClinic.excludedPathologies));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_CHILD_PLACES, createdClinic.childPlaces));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_SECTOR_IDS, createdClinic.sectorIds));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_SISTER_CLINICS, createdClinic.sisterClinics));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_CREATION_STATUSES, createdClinic.creationStatuses));

	if (createdClinic.region) {
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_REGION, createdClinic.region));
	}

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLACE_CREATE,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		createdClinic.placeId,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, createdClinic));
}

/**
 * Get the next available placeID for further actions.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdClinic' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addChildToParentPlacesAudit(req, res, next, createdClinic, callback) {
	const eventsToAudit = [];
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PARENT_PLACE, createdClinic.placeId));

	createdClinic.parentPlaces.forEach((parentId) => {
		eventsToAudit.push(new auditEvent.ReorientationAuditEvent(
			req.session.user,
			req.ip,
			AuditEventEnums.ACTION_TYPES.PLACE_CHILD_ADDED,
			AuditEventEnums.OBJECT_TYPES.PLACE,
			parentId,
			properties
		));
	});

	let count = 0;
	async.whilst(
		() => count < eventsToAudit.length,
		(callback) => auditEventManager.createAuditEvent(eventsToAudit[count], (err, result) => { count++; callback(err) }),
		(err) => callback(err, req, res, next, createdClinic)
	);
}
/**
 * Done adding clinic.
 * @param {Object} err error raise from previous call.
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdClinic' previous function result.
 */
function _doneAddClinic(err, req, res, next, createdClinic) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Place with name: ${req.body.name} was created succesfully.`);
		res.status(201).send(createdClinic);
	}
}
/**
 * add a new clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function addClinic(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateAddClinicPayload,
		_getNextPlaceId,
		_addClinic,
		_updateParentChildren,
		_addClinicAudit,
		_addChildToParentPlacesAudit,
	], _doneAddClinic);
}
exports.addClinic = addClinic;

/*
	activatePendingClinic route.
*/

/**
 * Activate the clinic.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} plannedHours The planned hours object that has been deleted in the DB.
 * @param {Object} newSchedule The new schedule object that has been saved in the DB.
 * @param {Object} previousSchedule The previous schedule object that has been updated in the DB.
 * @param {Function} callback Callback function.
 */
function _activateClinic(req, res, next, plannedHours, newSchedule, previousSchedule, callback) {
	const updates = { registrable: true, active: true, pending: false, creationStatuses: { stepFive: 'done' } };
	placeManager.updateBasicInfos(req.params.idClinic, updates, req.i18n, (err, result) => {
		callback(err, req, res, next, plannedHours, newSchedule, previousSchedule, updates);
	});
}

/**
 * Activate the clinic.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} plannedHours The planned hours object that has been deleted in the DB.
 * @param {Object} newSchedule The new schedule object that has been saved in the DB.
 * @param {Object} previousSchedule The previous schedule object that has been updated in the DB.
 * @param {Object} clinicUpdates The previous clinic object that has been updated in the DB.
 * @param {Function} callback Callback function.
 */
function _activateClinicAuditEvent(req, res, next, plannedHours, newSchedule, previousSchedule, clinicUpdates, callback) {
	const properties = [
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PENDING, clinicUpdates.pending),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_REGISTRABLE, clinicUpdates.registrable),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_ACTIVE, clinicUpdates.active),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_CREATION_STATUSES, clinicUpdates.creationStatuses)]

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLACE_ACTIVATED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, plannedHours, newSchedule, previousSchedule));
}

/**
 * Done Active Pending Clinic
 * @param {Object} err error raise from previous call.
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneActivatePendingClinic(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Place with Id: ${req.params.idClinic} was succesfully activated.`);
		res.status(204).send();
	}
}

/**
 * active pending clinic.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function activatePendingClinic(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateEffectiveDatePayload,
		routes.checkIfCurrentUserHasAuthority,
		_applyPlannedHours,
		_activateClinic,
		_activateClinicAuditEvent,
		_applyPlannedHoursAuditEvent
	], _doneActivatePendingClinic);
}
exports.activatePendingClinic = activatePendingClinic;


/*
	deletePendingPlace route.
*/

/**
 * Retrieves the requested pending place. It is needed for the audit event.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getPendingPlaceToDeleteAndParentPlace(req, res, next, callback) {
	async.waterfall([
		(callback) => placeManager.getPendingPlaceById(req.params.idClinic, req.i18n, callback),
		(pendingPlace, callback) => placeManager.getPlacesById(pendingPlace.parentPlaces, { _id: 0, childPlaces: 1, placeId: 1 }, null, (err, parentPlaces) => callback(err, pendingPlace, parentPlaces))
	], (err, pendingPlace, parentPlaces) => {
		if (err) {
			callback(err, req, res, next);
		} else if (!parentPlaces.length) {
			const error = new ReorientationError(
				errorCodes.NoSuchPlace,
				`Can not find parent places for the clinic that has an ID of '${req.params.idClinic}'.`,
				req.i18n.__('_ERR_PARENT_PLACES_NOT_FOUND').replace('%s', req.params.idClinic),
				404
			);

			callback(error, req, res, next);
		} else {
			callback(null, req, res, next, pendingPlace, parentPlaces);
		}
	});
}

/**
 * Deletes the requested pending place.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} pendingPlace The requested pending place.
 * @param {Function} callback Callback function.
 */
function _deletePendingPlaceAndRemoveChildrenFromParents(req, res, next, pendingPlace, parentPlaces, callback) {
	async.parallel([
		(callback) => placeManager.deletePendingPlaceById(req.params.idClinic, req.i18n, callback),
		(callback) => placeManager.removeChildrenFromParents([req.params.idClinic], pendingPlace.parentPlaces, callback)
	], (err, results) => callback(err, req, res, next, pendingPlace, parentPlaces));
}

/**
 * Creates an audit event for the deletion of the requested pending place.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} deletedPlace The deleted pending place.
 * @param {Function} callback Callback function.
 */
function _deletePendingPlaceAuditEvent(req, res, next, deletedPlace, parentPlaces, callback) {
	const properties = [
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_ID, deletedPlace.placeId),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_NAME, deletedPlace.name),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_DESCRIPTION, deletedPlace.description),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_TYPE, deletedPlace.placeType),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PHONE, deletedPlace.phone),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.APPOINTMENT_TYPE, deletedPlace.appointmentType),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.AUTOMATIC_CLOSURE_DELAY, deletedPlace.automaticClosureDelay),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.OWN_PATIENT_ONLY, deletedPlace.ownPatientOnly),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SUPPORT_PANDEMIC, deletedPlace.supportPandemic),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PUNCTUAL_CLOSURES, deletedPlace.punctualClosures),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PUNCTUAL_OPENINGS, deletedPlace.punctualOpenings),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ADDRESS, deletedPlace.address),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.FORMATTED_ADDRESS, deletedPlace.formattedAddress),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PARENT_PLACE, deletedPlace.parentPlaces),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_PENDING, deletedPlace.pending),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_REGISTRABLE, deletedPlace.registrable),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_ACTIVE, deletedPlace.active),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLANNED_HOURS, deletedPlace.plannedHours),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SCHEDULE, deletedPlace.schedules),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_HOLIDAYS, deletedPlace.holidays),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.EXCLUDED_PATHOLOGIES, deletedPlace.excludedPathologies),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_CHILD_PLACES, deletedPlace.childPlaces),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_SECTOR_IDS, deletedPlace.sectorIds),
		new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_SISTER_CLINICS, deletedPlace.sisterClinics)
	];

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PENDING_PLACE_DELETED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, parentPlaces));
}

/**
 * Returns result or the error.
 *
 * @param {Error} err Error, if any are throw during the process.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneDeletePendingPlace(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Pending_Places');
	} else {
		logger.info(`[Pending_Places] Deleted pending place '${req.params.idClinic}'`);
		res.status(204).send({});
	}
}

/**
 * Deletes a requested pending place - ROUTE.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.deletePendingPlace = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		routes.checkIfCurrentUserHasAuthority,
		_getPendingPlaceToDeleteAndParentPlace,
		_deletePendingPlaceAndRemoveChildrenFromParents,
		_deletePendingPlaceAuditEvent,
		_removeChildToParentPlacesAuditEvent,
	], _doneDeletePendingPlace);
}


/*
	Update the `clinicIds` field of a sector and/or  the `sectorIds` field of a place of type Hospital
*/

/**
 * Validates the payload of the `updateSectorClinicIdsOrder` route.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _validateUpdateSectorClinicIdsOrderPayload(req, res, next, callback) {
	if (!req.body.sectorsClinicIdsOrder && !req.body.placeSectorIdsOrder) {
		const error = new ReorientationError(
			errorCodes.InvalidParameter,
			`Invalid request. The following fields are missing: sectorsClinicIdsOrder and placeSectorIdsOrder`,
			req.i18n.__n('_ERR_INVALID_REQUEST_FIELDS', 1, req.i18n.__('_ERR_CLINIC_IDS_OR_SECTOR_IDS_FIELD_MISSING')),
			400
		);

		return callback(error, req, res, next);
	}

	callback(null, req, res, next);
}

/**
 * Updates the `sectorIds` field by calling the sector manager.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _updatePlaceSectorIds(req, res, next, callback) {
	if (req.body.placeSectorIdsOrder && req.body.placeSectorIdsOrder.length) {
		const placeSectorIdsOrder = JSON.parse(req.body.placeSectorIdsOrder).map(item => parseInt(item));
		const updates = { sectorIds: placeSectorIdsOrder };

		placeManager.updateBasicInfos(req.params.placeId, updates, req.i18n, (err, result) => {
			callback(err, req, res, next);
		});
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Updates the `clinicIds` field by calling the sector manager.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _updateSectorClinicIdsOrder(req, res, next, callback) {
	if (req.body.sectorsClinicIdsOrder && req.body.sectorsClinicIdsOrder.length) {
		const sectorsClinicsIdsOrder = JSON.parse(req.body.sectorsClinicIdsOrder);
		const sectorIds = Object.keys(sectorsClinicsIdsOrder);
		const updatedSectors = [];
		let idx = 0;

		async.whilst(
			() => idx < sectorIds.length,
			(callback) => {
				const sectorId = sectorIds[idx];
				sectorManager.updateSectorClinicIdsOrder(sectorId, sectorsClinicsIdsOrder[sectorId], req.i18n, (err, updatedSector) => {
					if (err) {
						return callback(err);
					}

					idx++;
					updatedSectors.push(updatedSector);
					callback();
				})
			},
			(err) => callback(err, req, res, next, updatedSectors)
		);
	} else {
		callback(null, req, res, next, []);
	}
}
/**
 * Logs an audit event of the current action(updatedPlace- sectorIds).
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Array} updatedSectors The sectors that has just been updated.
 * @param {Function} callback Callback function.
 */
function _updatePlaceSectorIdsOrderAuditEvent(req, res, next, updatedSectors, callback) {
	if (req.body.placeSectorIdsOrder && req.body.placeSectorIdsOrder.length) {
		const properties = [
			new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_SECTOR_IDS, JSON.parse(req.body.placeSectorIdsOrder).map(item => parseInt(item)))
		];

		const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
			req.session.user,
			req.ip,
			AuditEventEnums.ACTION_TYPES.PLACE_SECTOR_IDS_REORDER,
			AuditEventEnums.OBJECT_TYPES.PLACE,
			req.params.placeId,
			properties
		);

		auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, updatedSectors));
	} else {
		callback(null, req, res, next, updatedSectors)
	}

}

/**
 * Logs an audit event of the current action(updatedSectors- clinicIds).
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Array} updatedSectors The sectors that has just been updated.
 * @param {Function} callback Callback function.
 */
function _updateSectorClinicIdsOrderAuditEvent(req, res, next, updatedSectors, callback) {
	let idx = 0;

	async.whilst(
		() => idx < updatedSectors.length,
		(callback) => {
			const properties = [];
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.CLINIC_IDS, updatedSectors[idx].clinicIds));

			const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
				req.session.user,
				req.ip,
				AuditEventEnums.ACTION_TYPES.SECTOR_CLINIC_IDS_REORDER,
				AuditEventEnums.OBJECT_TYPES.SECTOR,
				updatedSectors[idx].sectorId,
				properties
			);

			auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => { idx++; callback(err); });
		},
		(err) => callback(err, req, res, next, updatedSectors)
	);
}

/**
 * Returns response.
 *
 * @param {Error} err Error, if any were thrown during the process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
function _doneUpdateSectorClinicIdsOrder(err, req, res, next, updatedSectors) {
	if (err) {
		_errorHandling(err, req, res, 'Sectors');
	} else {
		if (req.body.placeSectorIdsOrder && req.body.placeSectorIdsOrder.length) {
			logger.info(`[Places] Updated the 'sectorIds' order for place '${req.params.placeId}'.`);
		}
		if (req.body.sectorsClinicIdsOrder && req.body.sectorsClinicIdsOrder.length) {
			const sectorIds = updatedSectors.map(sector => sector.sectorId);
			logger.info(`[Sectors] Updated the 'clinicIds' order for sector(s) '${sectorIds.join(', ')}'.`);
		}

		res.status(204).send();
	}
}

/**
 * UpdateSectorClinicIdsOrder route.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.updateSectorsClinicIdsOrder = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateUpdateSectorClinicIdsOrderPayload,
		_updatePlaceSectorIds,
		_updateSectorClinicIdsOrder,
		_updatePlaceSectorIdsOrderAuditEvent,
		_updateSectorClinicIdsOrderAuditEvent
	], _doneUpdateSectorClinicIdsOrder);
}


/*
	getAddableClinics route.
*/

/**
 * Gets the all the places under the user lieu pratique.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function
 */
function _getHospitalPlaces(req, res, next, callback) {
	placeManager.getAllPlaces(req.session.user.lieuPratique, false, (err, places) => {
		if (err) {
			return callback(err, req, res, next, null);
		}

		const clinics = [];

		places.forEach(place => {
			if (place.placeType === placeTypes.clinic) {
				clinics.push(place);
			}
		});

		callback(null, req, res, next, clinics);
	});
}

/**
 * Gets the clinics contained in the sectors passed in params.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} lieuPratiqueClinics List of clinics.
 * @param {Function} callback Callback function
 */
function _getSectorsWithClinics(req, res, next, lieuPratiqueClinics, callback) {
	const sectorIds = req.params.hospitalSectorIds.split(',').map(id => parseInt(id));

	sectorManager.getSectorsWithClinics(sectorIds, req.reorPandemicMode, (err, sectors) => {
		if (err) {
			return callback(err, req, res, next);
		}

		const sectorsClinics = [];

		sectors.forEach(sector => {
			sector.clinics.forEach(clinic => {
				if (!sectorsClinics.some(c => c.placeId === clinic.placeId)) {
					sectorsClinics.push(clinic);
				}
			});
		});

		callback(null, req, res, next, lieuPratiqueClinics, sectorsClinics)
	});
}

/**
 * Builds the addable clinics list with specific fields for the FE.
 * The `sectorsClinics` are all contained in `lieuPratiqueClinics`. The clinics
 * of `lieuPratiqueClinics` that are not contained in `sectorsClinics` will be set
 * as lonely clinics.
 * _Lonely_ clinics are clinics that are not part of a sectors of the user's lieu pratique.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} lieuPratiqueClinics List of clinics.
 * @param {[Object]} sectorsClinics List of clinics.
 * @param {Function} callback Callback function
 */
function _getAddableClinics(req, res, next, lieuPratiqueClinics, sectorsClinics, callback) {
	lieuPratiqueClinics = lieuPratiqueClinics.map(c => {
		if (!sectorsClinics.some(s => s.placeId === c.placeId)) {
			c.lonely = true;
		}

		// `id` and `text` are necessary fields for the _Select2_ component of the FE.
		return {
			id: c.placeId,
			text: c.name,
			lonely: c.lonely
		};
	})
		.sort((a, b) => (a.text < b.text) ? -1 : a.text > b.text ? 1 : 0)		// Alphabetically
		.sort((x, y) => (x.lonely === y.lonely) ? 0 : x.lonely ? -1 : 1);		// Lonely clinics first

	callback(null, req, res, next, lieuPratiqueClinics);
}

/**
 * Returns response.
 *
 * @param {Error} err Error, if any were thrown during the process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[{ id: String, text: String, lonely: Boolean }]} clinics List of clinics.
 */
function _doneGetAddableClinics(err, req, res, next, clinics) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Retrievied the addable clinics for the lieuPratique having ID ${req.session.user.lieuPratique}.`);
		res.send(clinics);
	}
}

/**
 * getAddableClinics route.
 *
 * @param {Request} req Express request object.
 * @param {String} req.params.hospitalSectorIds List of hospital' sectors ID.
 * @param {String} req.session.user.lieuPratique Lieu pratique of the session user.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getAddableClinics = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getHospitalPlaces,
		_getSectorsWithClinics,
		_getAddableClinics
	], _doneGetAddableClinics);
}

/**
 * Gets the hospitals based on role and lieuPratique.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _getHospitals(req, res, next, callback) {
	const userRole = req.session.user.role;
	const lieuPratique = req.session.user.lieuPratique;
	const select = { _id: 0, placeId: 1, name: 1, description: 1, address: 1, formattedAddress: 1, location: 1, placeType: 1, sectorIds: 1 };
	if (userRole == roleTypes.ADMIN) {
		placeManager.getPlacesByTypes(['hospital'], select, null, (err, hospitals) => {
			callback(err, req, res, next, hospitals);
		})
	}
	else if (userRole == roleTypes.GESTIONNAIREETABLISSEMENT) {
		async.waterfall([
			(callback) => {
				placeManager.getPlaceById(lieuPratique, { _id: 0, childPlaces: 1 }, req.i18n, (err, rootPlace) => {
					callback(err, rootPlace);
				})
			},
			(rootPlace, callback) => {
				placeManager.getPlacesById(rootPlace.childPlaces, select, null, (err, hospitals) => {
					callback(err, hospitals);
				})
			},
		], (err, hospitals) => {
			callback(err, req, res, next, hospitals);
		});

	} else {
		placeManager.getPlaceById(lieuPratique, select, req.i18n, (err, hospital) => {
			callback(err, req, res, next, [hospital]);
		})
	}
}
exports.getHospitals = _getHospitals;

/**
 * Gets the root place based on the rootPlaceId.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} hospitals.
 * @param {Function} callback Callback function.
 */
function _getSectorsFromHospitals(req, res, next, hospitals, callback) {
	const complaintId = parseInt(req.query.complaintId);
	const isSupportPandemic = utils.stringToBoolean(req.query.useSupportPandemicClinics);
	const sectorIds = hospitals.flatMap(hospital => hospital.sectorIds);
	const select = { _id: 0, clinicIds: 1, supportPandemic: 1 };
	sectorManager.getSectorsById(sectorIds, select, null, (err, sectors) => {
		//filter sectors in case of isSupportPandemic (if isSupportPandemic is false, remove sector set to true, if true do nothing)
		//clinics will be filtered in next step
		if (err) {
			callback(err, req, res, next);
		} else {
			if (res.locals.reorPandemicMode) {
				if ((!isSupportPandemic && !pandemicPathologies.some(id => id === complaintId))) {
					const filteredSectors = sectors.filter(sector => !sector.supportPandemic);
					callback(null, req, res, next, hospitals, filteredSectors);
				} else {
					callback(null, req, res, next, hospitals, sectors);
				}
			} else {
				const filteredSectors = sectors.filter(sector => !sector.supportPandemic);
				callback(null, req, res, next, hospitals, filteredSectors);
			}
		}
	});
}
exports.getSectorsFromHospitals = _getSectorsFromHospitals;

/**
 * Gets the root place based on the rootPlaceId.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} hospitals.
 * @param {[Object]} sectors.
 * @param {Function} callback Callback function.
 */
function _getClinics(req, res, next, hospitals, sectors, callback) {
	const isSupportPandemic = utils.stringToBoolean(req.query.useSupportPandemicClinics);
	const searchQuery = req.query.search.trim();
	const clinicIds = sectors.flatMap(sector => sector.clinicIds);
	const selectedComplaintId = parseInt(req.query.complaintId);
	const select = { _id: 0, placeId: 1, name: 1, description: 1, address: 1, formattedAddress: 1, phone: 1, location: 1, placeType: 1, ownPatientOnly: 1, sisterClinicType: 1, supportPandemic: 1, appointmentType: 1, home: 1, sisterClinics: 1, excludedPathologies: 1 };

	async.waterfall([
		(callback) => {
			placeManager.getPlacesWithSearch(decodeURIComponent(searchQuery), clinicIds, select, null, (err, clinics) => {
				if (err) {
					callback(err);
				} else {
					if (res.locals.reorPandemicMode && isSupportPandemic) {
						clinics = clinics.filter(clinic => clinic.supportPandemic);
					}

					callback(err, hospitals, clinics);
				}
			});
		},
		(hospitals, clinics, callback) => {
			//we need to add exclusionBlocs to the clinic if selectedComplaint is in the excludedPathologies of the clinic;
			const tzid = req.user.institution.timezone;
			const now = moment.tz(tzid);
			exclusionBlocManager.getAllExclusionBlockDetails(req.i18n.getLocale(), false, (err, blocs) => {
				if (err) {
					callback(err);
				} else {
					clinics.forEach(clinic => {
						if (clinic.excludedPathologies) {
							const blocIds = clinic.excludedPathologies.filter(
								item =>
									item.pathologyId == selectedComplaintId &&
									item.active &&
									moment.tz(item.effectiveDate, tzid).isBefore(now)
							).map(item => item.blocId);
							clinic.exclusionBlocs = blocs.filter(item => blocIds.includes(item.blocId));
						} else {
							clinic.exclusionBlocs = [];
						}

						delete clinic.excludedPathologies;
					});
					callback(null, hospitals, clinics);
				}
			});
		},
	], (err, hospitals, clinics) => {
		callback(err, req, res, next, hospitals, clinics);
	});
}

/**
 * Gets the root place based on the rootPlaceId.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} hospitals.
 * @param {[Object]} clinics.
 * @param {Function} callback Callback function.
 */
function _getMissingLocations(req, res, next, hospitals, clinics, callback) {
	//cleanup
	hospitals.forEach(item => delete item.sectorIds);
	//concat in one collection if we are not searching a clinics
	const allPlaces = (req.query.search === '') ? hospitals.concat(clinics) : clinics;
	const filteredPlaces = allPlaces.filter(item => typeof (item.location) == "undefined" || item.location == null);
	//resolve places without a location
	if (filteredPlaces.length) {
		let count = 0;
		async.whilst(
			() => count < filteredPlaces.length,
			(callback) => directionService.getPlaceDetails(filteredPlaces[count].formattedAddress, ['geometry'], (err, result) => {
				if (err) {
					callback(err);
				} else {
					if (result.candidates && result.candidates.length) {
						const placeId = filteredPlaces[count].placeId;
						const foundIndex = allPlaces.findIndex(place => place.placeId == placeId);
						const location = {
							type: "Point",
							coordinates: [result.candidates[0].geometry.location.lng, result.candidates[0].geometry.location.lat]
						}
						//update allPlaces collection
						allPlaces[foundIndex].location = location;
						//update place in db
						placeManager.updateBasicInfos(placeId, { location: location }, req.i18n, (err, result) => {
							if (err) {
								callback(err);
							} else {
								count++;
								callback(null);
							}
						});
					} else {
						count++;
						callback(null);
					}
				}
			}),
			(err) => callback(err, req, res, next, allPlaces)
		);
	} else {
		callback(null, req, res, next, allPlaces);
	}
}

/**
 * Returns response.
 *
 * @param {Error} err Error, if any were thrown during the process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} allPlaces List.
 */
function _doneGetClinicsAndHospitals(err, req, res, next, allPlaces, callback) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Retrievied the clinics for all sectors of user having lieuPratique ID ${req.session.user.lieuPratique}.`);
		res.send(allPlaces);
	}
}

/**
 * getAllClinics based on user.lieuPratique rootPlace, use to display clinics on maps.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getClinicsAndHospitals = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getHospitals,
		_getSectorsFromHospitals,
		_getClinics,
		_getMissingLocations
	], _doneGetClinicsAndHospitals);
}
