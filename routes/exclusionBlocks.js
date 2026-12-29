const async = require('async');
const logger = require('../lib/logger');
const moment = require('moment-timezone');
const complaintManager = require('../lib/complaintManager');
const exclusionBlocManager = require('../lib/exclusionBlocManager');
const placeManager = require('../lib/placeManager');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const AuditEventEnums = require('../lib/auditEventEnum');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const routes = require('./index');
const utils = require('../lib/utils');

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
		logger.warn(`[${prefix}] Error: ${err.code} : ${err.message} for place: ${req.params.idClinic}`);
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
	getAllExclusionBlocks route.
*/

/**
 * Gets all exclusion blocks.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback's function
 */
function _getAllExclusionBlocks(req, res, next, callback) {
	exclusionBlocManager.getAllExclusionBlockDetails(req.i18n.getLocale(), true, (err, result) => {
		if (err){
			callback(err, req, res, next, null);
		} else {
			// Special case with blocId 7 (Flu Symptoms).
			// Special case with the blocId 8 : Will display only when pandemic mode is activated.
			result = result.filter(item => req.reorPandemicMode ? item.blocId !== 7 : item.blocId !== 7 && item.blocId !== 8);

			// Cleanup as we don't need all properties.
			result.forEach(item => item.complaints.forEach(complaint => {
				delete complaint.exclusionBlocs;
				delete complaint.specialMessage;
				delete complaint.longName;
				delete complaint.CIs;
			}));

			callback(null, req, res, next, result);
		}
	});
}

/**
 * Returns the result or the error.
 *
 * @param {Error || ReorientationError} err Possible errors during the waterfall process.
 * @param {Request} req Express Request object.
 * @param {Response} res Express Response object.
 * @param {Function} next Express Middleware.
 * @param {Object} excludedBlocks with complaints collection.
 */
function _doneGetAllExclusionBlocks (err, req, res, next, excludedBlocks) {
	if (err) {
		err = new Error(`Database error: ${err.message}`);
		err.code = 'dbError';
		logger.error(`[Exclusion_Bloc] ${err.message}`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		res.json(excludedBlocks);
	}
}

/**
 * Handles the call to get the all exclusion blocs.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 */
exports.getAllExclusionBlocks = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getAllExclusionBlocks,
	], _doneGetAllExclusionBlocks);
}


/*
	getExclusionBlocksForClinic route.
*/

/**
 * Gets the exclusion blocks by clinic's ID.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback's function
 */
function _getExclusionBlocksByPlaceId(req, res, next, callback) {
	placeManager.getExclusionBlocksByPlaceID(req.params.idClinic, req.i18n.getLocale(), (err, result) => {
		if (err) {
			callback(err, req, res, next, null);
		} else {
			callback(null, req, res, next, result);
		}
	});
}

/**
 * Returns the result or the error.
 *
 * @param {ReorientationError || Error} err Possible errors during the waterfall process
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Object} excludedBlocks with complaints collection for clinic
 */
function _doneGetExclusionBlocksForClinic (err, req, res, next, excludedBlocks) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[Exclusion_Bloc] Error: ${err.code} : ${err.message} for place: ${req.params.idClinic}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			err = new Error(`Database error: ${err.message}`);
			err.code = 'dbError';
			logger.error(`[Exclusion_Bloc] ${err.message}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.json(excludedBlocks);
	}
}

/**
 * Handles the call to get the exclusion blocs for a specified clinic in params.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 */
exports.getExclusionBlocksForClinic = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getExclusionBlocksByPlaceId,
	], _doneGetExclusionBlocksForClinic);
}


/*
	addExclusionBlocks route.
*/

/**
 * Validates that the payload contains the `excludedBlocs` collection and a param `idClinic`.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback function.
 */
function _validateExcludedBlocksPayload(req, res, next, callback) {
	const payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (payload.excludedBlocks == null) {
		invalidFields.push('excludedBlocks');
		localizedInvalidFields.push(req.i18n.__('_ERR_EXCLUDED_BLOCS_FIELD'));
	} else if (!Array.isArray(payload.excludedBlocks)) {
		invalidFields.push('excludedBlocs');
		localizedInvalidFields.push(req.i18n.__('_ERR_EXCLUDED_BLOCS_FIELD'));
	} else if(payload.excludedBlocks.length === 0) {
		invalidFields.push('excludedBlocs');
		localizedInvalidFields.push(req.i18n.__('_ERR_EXCLUDED_BLOCS_FIELD'));
	} else if (payload.excludedBlocks.some(isNaN)) {
		invalidFields.push('excludedBlocks');
		localizedInvalidFields.push(req.i18n.__('_ERR_EXCLUDED_BLOCS_FIELD'));
	}

	if(req.params.idClinic == null) {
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
 * Add to excluded blocks collection of place defined by placeID.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback function.
 */
function _addExcludedBlocks(req, res, next, callback){
	const clinicId = req.params.idClinic;
	const blockIds =  req.body.excludedBlocks.map(blockId => parseInt(blockId));

	async.waterfall([
		(callback) => {
			complaintManager.getComplaintsByExclusionBlocIds(blockIds, (err, complaints) => {
				if (err){
					callback(err, req, res, next, null);
				} else {
					const result = complaints.map(item => {
						return {
							active: true,
							pathologyId: item.complaintId,
							blocId: item.exclusionBlocs,
							effectiveDate: moment().startOf('day').toDate()
						};
					});

					callback(null, result);
				}
			});
		},
		(exclusionBlocks, callback) => {
			placeManager.addExclusionBlocs(clinicId, exclusionBlocks, (err, result) => callback(err, req, res, next, exclusionBlocks, result));
		}
	], callback);
}

/**
 * Creates an audit event for the added exclusion blocks.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} exclusionBlocks Exclusion blocks that have been added.
 * @param {Object} place
 * @param {Function} callback Callback function.
 */
function _exclusionBlockAddedAuditEvent(req, res, next, exclusionBlocks, place, callback){
	const properties = [];
	const excludedBlockProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.EXCLUDED_PATHOLOGIES, exclusionBlocks);
	properties.push(excludedBlockProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.EXCLUSION_BLOCK_ADDED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, place));
}

/**
 * Add to excluded blocks collection of place defined by placeID.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 */
function _doneAddingExcludedBlocks (err, req, res, next, result){
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[Places] Error: ${err.code} : ${err.message} for place: ${req.params.idClinic}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			logger.error(`[Places] ${err.message} for place: ${req.params.idClinic}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.send({ response: "success" });
	}
}

/**
 * Handles the call to add an exclusion blocks for a specified clinic in params.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 */
exports.addExclusionBlocks = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateExcludedBlocksPayload,
		routes.checkIfCurrentUserHasAuthority,
		_addExcludedBlocks,
		_exclusionBlockAddedAuditEvent,
	], _doneAddingExcludedBlocks);
}


/*
	removeExclusionBlocks route.
*/

/**
 * Removes from excluded blocs collection of place defined by placeID.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback
 */
function _removeExcludedBlocks(req, res, next, callback) {
	const clinicId = req.params.idClinic;
	const blockIds = req.body.excludedBlocks.map(blockId => parseInt(blockId));

	async.waterfall([
		(callback) => {
			placeManager.getPlaceById(clinicId, { placeId: 1, excludedPathologies: 1 }, req.i18n, (err, result) => {
				if (err) {
					callback(err, req, res, next, null);
				} else {
					result = result.excludedPathologies.filter(item => {
						if (blockIds.indexOf(item.blocId) !== -1) {
							return item;
						}
					});

					callback(err, result);
				}
			});
		},
		(exclusionBlocks, callback) =>
			placeManager.removeExclusionBlocs(clinicId, blockIds, (err, result) => callback(err, req, res, next, exclusionBlocks))
	], callback);
}

/**
 * Creates an audit event for the removed exclusion blocks.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} exclusionBlocks Exclusion blocks that have been removed.
 * @param {Function} callback Callback function.
 */
function _exclusionBlockRemoveAuditEvent(req, res, next, exclusionBlocks, callback){
	const properties = [];
	const excludedBlockProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.EXCLUDED_PATHOLOGIES, exclusionBlocks);
	properties.push(excludedBlockProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.EXCLUSION_BLOCK_REMOVED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Removes from excluded blocs collection of place defined by placeID.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 */
function _doneRemovingExcludedBlocks (err, req, res, next) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[Places] Error: ${err.code} : ${err.message} for place: ${req.params.idClinic}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			logger.error(`[Places] ${err.message} for place: ${req.params.idClinic}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.send({ response: "success" });
	}
}

/**
 * Handles the call to remove an exclusion blocs for a specified clinic in params.
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 */
exports.removeExclusionBlocks = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateExcludedBlocksPayload,
		routes.checkIfCurrentUserHasAuthority,
		_removeExcludedBlocks,
		_exclusionBlockRemoveAuditEvent,
	], _doneRemovingExcludedBlocks);
}

/**
 * Validates that the payload contains the `complaint status` and param `clinicId`, `blockId` and `complaintId` .
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback function.
 */
function _validateComplaintStatusPayload(req, res, next, callback) {
	const payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (payload.active == null) {
		invalidFields.push('excludedComplaintActive');
		localizedInvalidFields.push(req.i18n.__('_ERR_EXCLUDED_COMPLAINT_ACTIVE_FIELD'));
	}

	if(req.params.idClinic == null) {
		invalidFields.push('idClinic');
		localizedInvalidFields.push(req.i18n.__('_ERR_ID_CLINIC_FIELD_MISSING'));
	}

	if(req.params.blockId == null) {
		invalidFields.push('blockId');
		localizedInvalidFields.push(req.i18n.__('_ERR_BLOCK_ID_FIELD_MISSING'));
	}

	if(req.params.complaintId == null) {
		invalidFields.push('complaintId');
		localizedInvalidFields.push(req.i18n.__('_ERR_COMPLAINT_ID_FIELD_MISSING'));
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
 * Set the `complaint active status` for param `clinicId`, `blockId` and `complaintId` .
 *
 * @param {Request} req Express Request object
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback function.
 */
function _setComplaintActiveStatus(req, res, next, callback){
	const active = ( typeof req.body.active == "boolean") ? req.body.active : utils.stringToBoolean(req.body.active);
	const clinicId = req.params.idClinic;
	const blockId = parseInt(req.params.blockId);
	const complaintId = parseInt(req.params.complaintId);

	placeManager.setExcludedComplaintActiveStatus(clinicId, blockId, complaintId, active, (err, updatedPlace) => {
		callback(err, req, res, next, updatedPlace);
	});
}

/**
 * Creates an audit event for the removed exclusion blocks.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} place Updated place.
 * @param {Function} callback Callback function.
 */
function _setExcludedComplaintStatusAuditEvent(req, res, next, updatedPlace, callback){
	const blockId = parseInt(req.params.blockId);
	const complaintId = parseInt(req.params.complaintId);
	const properties = [];
	const exclusionBlockComplaint = updatedPlace.excludedPathologies.find(item => item.blocId === blockId && item.pathologyId === complaintId);
	const excludedBlockComplaintProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.EXCLUDED_PATHOLOGIES, exclusionBlockComplaint);
	properties.push(excludedBlockComplaintProperty);

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.EXCLUSION_BLOCK_COMPLAINT_ACTIVE_UPDATED,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.idClinic,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Returns response.
 *
 * @param {Error} err Error, if any were thrown during the process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
function _doneSetComplaintStatusInExclusionBlock(err, req, res, next) {
	if (err) {
		_errorHandling(err, req, res, 'Places');
	} else {
		logger.info(`[Places] Set complaint status having ID ${req.params.complaintId} for block having ID ${req.params.blockId} for clinic having ID ${req.params.idClinic}.`);
		res.status(204).send({});
	}
}

/**
 * setComplaintStatusInExclusionBlock route.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.setComplaintStatusInExclusionBlock = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateComplaintStatusPayload,
		routes.checkIfCurrentUserHasAuthority,
		_setComplaintActiveStatus,
		_setExcludedComplaintStatusAuditEvent,
	], _doneSetComplaintStatusInExclusionBlock);
}
