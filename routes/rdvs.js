const async = require('async');
const logger = require('../lib/logger');
const utils = require('../lib/utils');
const rdvManager = require('../lib/rdvManager');
const placeManager = require('../lib/placeManager');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const AuditEventEnums = require('../lib/auditEventEnum');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const routes = require('./index');
const routes_places = require('./places');
const RDV_TYPES = require('../lib/rdvTypes').RDV_TYPES;
const validateComplaintIdForPlaceLicense = require('./pages').validateComplaintIdForPlaceLicense;


/*
	getRdvById route.
*/

/**
 * Calls the rdvManager to retrieve the rdv associated to the given idPatient.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _getRdvById(req, res, next, callback) {
	rdvManager.getInfoOneRdv(req.params.idPatient, req.i18n, (err, rdv) => callback(err, req, res, next, rdv));
}

/**
 * Handles error and sends back infos to the FE.
 *
 * @param {Error || ReorientationError} err Error.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' request object.
 * @param {Function} next Express' middleware.
 * @param {Object} rdv The complete appointment infos.
 */
function _doneGetRdvById(err, req, res, next, rdv) {
	if (err) {
		logger.error('[RDV] ' + err.message);
		if (err instanceof ReorientationError) {
			res.status(err.status).send({
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		logger.info(`[RDV] Successfuly retrieved infos of appointment #${req.params.idPatient}. Requested by user "${req.session.user.email}"`);
		res.json(rdv);
	}
}

/**
 * Gets an appointment by ID.
 * Required : {String} idPatient in params.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function getRdvById(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_getRdvById
	], _doneGetRdvById);
}

exports.getRdvById = getRdvById;


/*
	takeRdv route.
*/

/**
 * Checks if the place is active.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback.
 */
function _checkIfPlaceIsActiveForTakeRDV(req, res, next, callback) {
	if (req.body.idClinic && req.body.idClinic !== '') {
		routes.checkIfPlaceIsActive(req, res, next, callback)
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Checks if the place support pandemic cases.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback.
 */
function _checkIfPlaceAcceptsPandemicForTakeRDV(req, res, next, callback) {
	if (utils.stringToBoolean(req.body.suspectedCovid)) {
		if (res.locals.reorPandemicMode) {
			if (req.body.idClinic && req.body.idClinic !== '') {
				routes.checkIfPlaceAcceptsPandemic(req, res, next, callback);
			} else {
				callback(null, req, res, next);
			}
		} else {
			callback(new ReorientationError(
				errorCodes.PandemicDeactivated,
				'The system does not currently support pandemic cases.',
				req.i18n.__('_ERR_PANDEMIC_DEACTIVATED'),
				403), req, res, next);
		}
	} else {
		callback(null, req, res, next);
	}
}
/**
 * Checks if the place is part of configured sectors.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} hospitals.
 * @param {[Object]} sectors.
 * @param {Function} callback Callback function.
 */
function _checkIfPlaceIsWithInConfiguredSectors(req, res, next, hospitals, sectors, callback) {
	const { idClinic: clinicId }  = req.body;
	const configuredSectorsclinicIds = sectors.flatMap(sector => sector.clinicIds);
	if (clinicId && clinicId !== '' && !configuredSectorsclinicIds.includes(clinicId)) {
		return callback(new ReorientationError(
			errorCodes.NoSuchConfiguredSector,
			'The clinic is not a member of the configured sectors.',
			req.i18n.__('_ERR_CONFIGURED_SECTORS'),
			400), req, res, next);
	}
	callback(null, req, res, next);
}

/**
 * Get the appointment type.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getRdvType(req, res, next, callback) {
	if (req.body.idClinic && req.body.idClinic !== '') {
		placeManager.getPlaceById(req.body.idClinic, { appointmentType: 1, _id: 0 }, req.i18n, (err, place) => {
			if (err) {
				callback(err, req, res, next, null);
			} else {
				callback(null, req, res, next, place.appointmentType);
			}
		});
	} else {
		callback(null, req, res, next, RDV_TYPES.OTHERS);
	}
}

/**
 * Adds an appointment.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _addRDV(req, res, next, appointmentType, callback) {
	const newRdv = {
		idPlaceCreator: req.user.lieuPratique,
		idClinic: (req.body.idClinic != '') ? req.body.idClinic : null,
		idCreator: req.user.email,
		rdvTime: req.body.date,
		rdvComplaint: req.body.complaint.name,
		rdvComplaintId: req.body.complaint.complaintId,
		rdvSuspectedCovid: req.body.suspectedCovid,
		appointmentType: appointmentType,
		doctor: (req.body.doctor != null) ? req.body.doctor : null,
		hasExternalAppointmentDateTime: req.body.hasExternalAppointmentDateTime
	};

	rdvManager.addRdv(newRdv, req.user.institution.timezone, req.i18n, (err, patient) => callback(err, req, res, next, patient));
}

/**
 * Returns the result or the error.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _doneAddRDV(err, req, res, next, patient) {
	if (err == null) {
		logger.info(`[RDV] Added: ${patient.idPatient} by: ${req.user.email} to database.`);
		res.send({
			response: {
				message: req.i18n.__('_INFO_RENDEZ_VOUS_TAKEN'),
				type: req.i18n.__('_INFO_TOAST_TYPE_SUCCESS'),
				idPatient: patient.idPatient
			}
		});
	} else {
		if (err instanceof ReorientationError) {
			logger.warn(`[RDV] Error: ${err.code} : ${err.message} for place: ${req.body.idClinic}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else if (err.code === 'TimeSlotUnavailable') {
			logger.error(`[RDV] ${err.message}`);
			res.status(404).send({
				message: req.i18n.__('_INFO_RENDEZ_VOUS_TIMESLOT_UNAVAILABLE'),
				type: req.i18n.__('_INFO_TOAST_TYPE_UNAVAILABLE')
			});
		} else if (err.code === 'AlreadyTaken') {
			logger.error(`[RDV] ${err.message}`);
			res.status(409).send({
				message: req.i18n.__('_INFO_RENDEZ_VOUS_TIMESLOT_ALREADY_TAKEN'),
				type: req.i18n.__('_INFO_TOAST_TYPE_CONFLICT')
			});
		} else if (err.code === 'PathologyIsExcluded') {
			logger.error(`[RDV] ${err.message}`);
			res.status(409).send({
				message: req.i18n.__('_INFO_RENDEZ_VOUS_TIMESLOT_EXCLUDED_PATHO'),
				type: req.i18n.__('_INFO_TOAST_TYPE_CONFLICT')
			});
		} else {
			err = new Error(`Database error: ${err.message}`);
			err.code = 'dbError';
			logger.error(`[RDV] ${err.message}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	}
}

/**
 * takeRdv route.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.takeRDV = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		validateComplaintIdForPlaceLicense,
		_checkIfPlaceIsActiveForTakeRDV,
		_checkIfPlaceAcceptsPandemicForTakeRDV,
		routes_places.getHospitals,
		routes_places.getSectorsFromHospitals,
		_checkIfPlaceIsWithInConfiguredSectors,
		_getRdvType,
		_addRDV,
	], _doneAddRDV);
};


/*
	getRevertRdvStatus route.
*/

/**
 * Returns the reverted status of a given appointment.
 * Required : {String} idPatient in params.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function getRevertRdvStatus(req, res, next) {
	rdvManager.getInfoOneRdv(req.params.idPatient, req.i18n, (err, rdv) => {
		if (err) {
			logger.error('[RDV] ' + err.message);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			const revertedStatus = rdvManager.getRevertRdvStatus(rdv.rdvStatus);

			if (!revertedStatus) {
				const error = new ReorientationError(
					errorCodes.BadRequest,
					'Invalid request. The following field is invalid: rdvStatus',
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__('_CONFIRMRDV_ERROR_LBL_RDV_STATUS')
					),
					400
				);

				logger.error('[RDV] ' + error.message);
				res.status(error.status).send({
					message: error.localizedMessage,
					type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				});
			} else {
				logger.info(`[RDV] ${req.session.user.email} retrieved the reverted status of appointment #${req.params.idPatient}`);
				res.send({
					currentStatus: req.i18n.__(rdvManager.getLocalizedStatusName(rdv.rdvStatus)),
					revertedStatus: req.i18n.__(rdvManager.getLocalizedStatusName(revertedStatus))
				});
			}
		}
	});
}

exports.getRevertRdvStatus = getRevertRdvStatus;


/*
	revertRdvStatus route.
*/

/**
 * Validates the payload for further actions.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateRevertRdvStatusPayload(req, res, next, callback) {
	const payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!payload) {
		invalidFields.push('request body');
		localizedInvalidFields.push(req.i18n.__('_COMMON_MISSING_REQUEST_BODY'));
	} else if (!payload.idPatient) {
		invalidFields.push('idPatient');
		localizedInvalidFields.push(req.i18n.__('_CONFIRMRDV_ERROR_LBL_REFERENCE'));
	}

	if (invalidFields.length === 0) {
		callback(null, req, res, next);
	} else {
		callback(
			new ReorientationError(
				errorCodes.BadRequest,
				'Invalid request. The following field(s) is(are) missing: ' + invalidFields.join(', '),
				req.i18n.__n(
					'_ERR_INVALID_REQUEST_FIELDS',
					localizedInvalidFields.length,
					localizedInvalidFields.join('", "')
				),
				400
			),
			req, res, next
		);
	}
}

/**
 * Reverts the appointment' status by calling the rdvManager.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _revertRdvStatus(req, res, next, callback) {
	const idPatient = req.body.idPatient

	rdvManager.revertRdvStatus(idPatient, req.i18n, (err, oldLocalizedStatus, revertedLocalizedStatus) => callback(err, req, res, next, oldLocalizedStatus, revertedLocalizedStatus));
}

/**
 * Creates an audit event for the revert appointment status.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {String} oldLocalizedStatus Old appointment' status.
 * @param {String} revertedLocalizedStatus New reverted appointment' status.
 * @param {Function} callback Callback's function.
 */
function _revertRdvStatusAuditEvent(req, res, next, oldLocalizedStatus, revertedLocalizedStatus, callback) {
	const properties = [];
	const rdvStatusProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.RDV_STATUS, revertedLocalizedStatus);
	properties.push(rdvStatusProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.RDV_STATUS_REVERTED,
		AuditEventEnums.OBJECT_TYPES.RDV,
		req.body.idPatient,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, oldLocalizedStatus, revertedLocalizedStatus));
}

/**
 * Handles error and returns data to the FE.
 *
 * @param {Error || ReorientationError} err Error.err
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {String} oldLocalizedStatus The old appointment' status.
 * @param {String} revertedLocalizedStatus The new reverted appointment' status.
 */
function _doneRevertRdvStatus(err, req, res, next, oldLocalizedStatus, revertedLocalizedStatus) {
	if (err) {
		logger.error('[RDV] ' + err.message);
		if (err instanceof ReorientationError) {
			res.status(err.status).send({
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		logger.info(`[RDV] Appointment #${req.body.idPatient} has been reverted from status '${oldLocalizedStatus}' to '${revertedLocalizedStatus}' by user '${req.session.user.email}'`);
		res.send({
			oldStatus: oldLocalizedStatus,
			revertedStatus: revertedLocalizedStatus
		});
	}
}

/**
 * Reverts an appointment's status.
 * Required : {String} idPatient in body.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function revertRdvStatus(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateRevertRdvStatusPayload,
		_revertRdvStatus,
		_revertRdvStatusAuditEvent
	], _doneRevertRdvStatus);
}

exports.revertRdvStatus = revertRdvStatus;


/*
	changeStatusRDV route.
*/

/**
 * Changes the status of an appointment.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.changeStatusRDV = (req, res, next) => {
	const idPatient = req.body.idPatient;
	const newStatus = req.body.newStatus;
	const userEmail = req.session.user.email;
	const tzid = req.user.institution.timezone;

	rdvManager.changeStatusRDV(idPatient, newStatus, userEmail, tzid, req.i18n, (err, foundRdv) => {
		if (err == null) {
			logger.info(`[RDV] Changed #${idPatient} to status '${newStatus}' by ${userEmail} to database`);
			res.send({
				response: "success",
				message: req.i18n.__('_INFO_RENDEZ_VOUS_STATUS_UPDATED'),
				type: req.i18n.__('_INFO_TOAST_TYPE_STATUS_UPDATED')
			});
			return;
		} else if (err.code == 'notFound') {
			logger.error(`[RDV] ${err.message}`);
			res.status(404).send({
				response: "fail",
				code: err.code,
				message: req.i18n.__('_INFO_RENDEZ_VOUS_ALREADY_DELETED'),
				type: req.i18n.__('_INFO_TOAST_TYPE_CONFLICT')
			});
		} else {
			logger.error(`[RDV] Cannot change status: ${err}`);
			res.status(500).send({
				response: "fail",
				code: err.code,
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	});
};


/*
	removeRdv route.
*/

/**
 * Gets the given appointment infos before deleting it.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware
 */
function _checkStatus(req, res, next, callback) {
	rdvManager.getInfoOneRdv(req.params.idPatient, req.i18n, (err, result) => {
		let error = null;

		if (err) {
			error = new Error(`Database, rendez-vous get error: ${err}`);
			error.code = 'dbError';
		} else if (result.rdvStatus !== rdvManager.RDV_STATUSES.TAKEN) {
			error = new Error('Cannot delete the appointment: the status of the appointment is different than «taken».');
			error.code = 'statusAlreadyModified';
		}
		callback(error, req, res, next);
	});
}

/**
 * Deletes the given appointment.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware
 * @param {Object} rendez-vous info.
 */
function _deleteRdv(req, res, next, callback) {
	const changedStatus = {
		idPatient: req.params.idPatient,
		idUser: req.session.user.email,
		status: rdvManager.RDV_STATUSES.REMOVED,
		tzid: req.user.institution.timezone
	}

	rdvManager.deleteRdv(changedStatus, (err, result) => {
		let error = null;

		if (err) {
			error = new Error(`Database error: ${err.message}`);
			error.code = 'dbError';
		}

		callback(error, req, res, next);
	});
}

/**
 * Returns the result or the error.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware
 */
function _doneDeleteRdv(err, req, res, next) {
	if (err == null) {
		logger.info(`[RDV] Deleted: ${req.params.idPatient} BY: ${req.session.user.email} in database`);
		res.send({
			response: "success",
			message: req.i18n.__('_INFO_RENDEZ_VOUS_DELETED'),
			type: req.i18n.__('_INFO_TOAST_TYPE_DELETE')
		});
	} else if (err.code === errorCodes.StatusAlreadyModified) {
		logger.warn(`[RDV] ${err.message}`);
		res.status(409).send({
			response: "fail",
			code: err.code,
			message: req.i18n.__('_INFO_RENDEZ_VOUS_ALREADY_MODIFIED'),
			type: req.i18n.__('_INFO_TOAST_TYPE_CONFLICT')
		});
	} else {
		logger.error(`[RDV] ${err.message}`);
		res.status(500).send({
			response: "fail",
			code: err.code,
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}

/**
 * Removes an appointment.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.removeRDV = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_checkStatus,
		_deleteRdv
	], _doneDeleteRdv);
}

/*
	getConfiguredScheduleForClinic route.
*/

/**
 * Gets the configured schedule for a clinic.
 *
 * @param {Request} req Express request
 * @param {Response} res Express response
 * @param {Function} next Express middleware
 */
exports.getConfiguredScheduleForClinic = (req, res, next) => {
	const clinicId = req.params.clinicId;
	const scheduleId = req.params.scheduleId;

	if (utils.canConfigurePlaces(req.user.role)) {
		rdvManager.getConfiguredScheduleForClinic(
			clinicId,
			scheduleId,
			req.user.institution.timezone,
			req.i18n,
			(err, schedule) => {
				if (err instanceof ReorientationError) {
					logger.error(`[Schedule-clinic] Error: ${err.code} : ${err.message} for clinics: ${clinicId}`);
					res.status(err.status).send({
						code: err.code,
						message: err.localizedMessage,
						type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
					});
				} else if (err) {
					logger.error(`[Schedule-clinic] An error occured while fetching basic schedule for clinic ${clinicId}. Error: ${err.message}`);
					res.status(500).send({ message: req.i18n.__('_ERR_BASIC_SCHEDULE_FETCHING') });
				} else {
					res.json(schedule);
				}
			}
		);
	} else {
		logger.error(`[Schedule-clinic] An error occured while fetching basic schedule for clinic ${clinicId}. Error: Clinic configuration feature is not available yet.`);
		res.status(500).send({ message: req.i18n.__('_ERR_PLACES_CONFIGURATION_NOT_AVAILABLE') });
	}
}


/*
	searchRdvById route.
*/


/**
 * Handles search appointment by ID.
 *
 * @param {Request} req Express request
 * @param {Response} res Express response
 * @param {Function} next Express middleware
 */
exports.searchRdvById = (req, res, next) => {
	const idRdv = req.params.idRdv;

	if (isNaN(idRdv)) {
		res.status(400).json({ message: req.i18n.__('_ERR_INVALID_RV_ID', idRdv) });
	} else {
		rdvManager.getDetailsOneRdv(idRdv, req.i18n, (err, rdv) => {
			if (err) {
				logger.warn(`[RDV] Error while searching for a rendez-vous. idRdv="${idRdv}". ${err}`);
				res.status(err.status || 500).json({ message: err.localizedMessage || err.message });
			} else {
				if (rdv === null) {
					res.status(204).send();
				} else {
					res.json(rdv);
				}
			}
		});
	}
}
