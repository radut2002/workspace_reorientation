const async = require('async');
const logger = require('../lib/logger');
const utils = require('../lib/utils');
const sectorManager = require('../lib/sectorManager');
const placeManager = require('../lib/placeManager');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const AuditEventEnums = require('../lib/auditEventEnum');
const errorCodes = require('../lib/errorCodes');
const ReorientationError = require('../lib/ReorientationError');

/**
 * Common function for error handling.
 *
 * @param {Error} err Error, if any were thrown during process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {String} prefix Logger prefix message.
 * @param {Object} createdSector new created sector.
 */
function _errorHandling(err, req, res, prefix, createdSector) {
	const sectorId =  req.params.sectorId || (createdSector ? createdSector.sectorId : 'not defined');

	if (err instanceof ReorientationError) {
		logger.warn(`[${prefix}] Error: ${err.code} : ${err.message} for sector(s): ${sectorId}`);
		res.status(err.status).send({
			code: err.code,
			message: err.localizedMessage || err.message,
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		logger.error(`[${prefix}] Error: ${err.message} for sector(s): ${sectorId}`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}


/**
 * Gets the sectors with the requested sectorIds.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 * @param {callback} callback - Callback function
 */
function _getSectorsWithClinics(req, res, next, callback) {
	const sectorIds = req.params.sectorId.split(',').map(Number);

	sectorManager.getSectorsWithClinics(sectorIds, req.reorPandemicMode, (err, result) => callback(err, req, res, next, result));
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err - Error if there is one.
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Function} next - Express middleware
 * @param {[Object]} result -  sectors with clinics.
 */
function _doneGetSectorsWithClinics(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Sectors');
	} else {
		logger.info(`[Sectors] Get sectors with clinics for : ${req.params.sectorId}`);
		res.json(result);
	}
}

/**
 * Gets Sector with clinics.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 */
exports.getSectorsWithClinics = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getSectorsWithClinics
	], _doneGetSectorsWithClinics);
}


/**
 * Gets the sectors with the requested sectorIds.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 * @param {callback} callback - Callback function
 */
function _checkIfCurrentUserHasAuthority(req, res, next, callback) {
	const sectorId = parseInt(req.params.sectorId);

	async.waterfall([
		(callback) => {
			//If we are an admin, we still want to take a RDV. We will default to the CIUSSS Nord-de-lile's logo in that case.
			placeManager.getRootPlaceId((req.user.lieuPratique === '00') ? '12' : req.user.lieuPratique, callback);
		},
		(rootPlaceId, callback) => {
			placeManager.getPlaceById(rootPlaceId, { _id: 0, childPlaces: 1 }, req.i18n, callback);
		},
		(rootPlace, callback) => {
			placeManager.getPlacesById(rootPlace.childPlaces, { _id: 0, sectorIds: 1 }, {}, callback);
		}
	], (err, places) => {
		if (err) {
			return callback(err, req, res, next);
		}

		if (!places.some((place) => place.sectorIds.includes(sectorId))) {
			callback(new ReorientationError(
				errorCodes.Forbidden,
				'Forbidden access on requested sector.',
				req.i18n.__('_ERR_SECTOR_FORBIDDEN'),
				403), req, res, next);
		} else {
			callback(null, req, res, next);
		}
	});
}

/**
 * Gets the sectors with the requested sectorIds.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 * @param {callback} callback - Callback function
 */
function _getSector(req, res, next, callback) {
	sectorManager.getSectorById(req.params.sectorId, {}, req.i18n, (err, result) => callback(err, req, res, next, result));
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err - Error if there is one.
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Function} next - Express middleware
 * @param {[Object]} result -  sectors with clinics.
 */
function _doneGetSector(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Sectors');
	} else {
		logger.info(`[Sectors] Get sector for : ${req.params.sectorId}`);
		res.send(result);
	}
}

/**
 * Gets Sector.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 */
exports.getSector = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_checkIfCurrentUserHasAuthority,
		_getSector
	], _doneGetSector);
}


/**
 * Validates the payload of the `addSector`, `updateSector` route.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _validateSectorPayload(req, res, next, callback) {
	const invalidFields = [];
	const payload = req.body;
	const languageCodes = res.locals.supportedLocales.map(x => x.code.toLowerCase().substring(0,2));
	const requiredKeys = {
		fr:['language', 'language.fr', 'language.fr.name', 'language.fr.description'],
		en:['language', 'language.en', 'language.en.name', 'language.en.description']
	};
	const bodyKeys = utils.getDeepKeys(payload);

	languageCodes.forEach(code =>{
		bodyKeys.forEach(key => {
			if (key.includes(code) && !requiredKeys[code].includes(key)) { 	// Having other than 'name' or 'description'
				invalidFields.push(key);
			} else if (key === `language.${code}.name`) {
				if (payload.language[code].name == null || payload.language[code].name.length === 0) {
					invalidFields.push(key);
				} else {
					if (!utils.max40RegEx.test(payload.language[code].name) || utils.xssPreventionRegex.test(payload.language[code].name)) {
						invalidFields.push(key);
					}
				}
			} else if (key === `language.${code}.description`) {
				if (payload.language[code].description == null || payload.language[code].description.length === 0) {
					invalidFields.push(key);
				} else {
					if (!utils.max256RegEx.test(payload.language[code].description) || utils.xssPreventionRegex.test(payload.language[code].description)) {
						invalidFields.push(key);
					}
				}
			}
		});
		requiredKeys[code].forEach(key => {
			if (!bodyKeys.includes(key)) {
				invalidFields.push(key);
			}
		});
	});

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
 * Get the next available sectorID for further actions.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _getNextSectorId(req, res, next, callback) {
	sectorManager.getNextSectorId((err, result) => callback(err, req, res, next, result));
}

/**
 * Add clinic, return newly createdClinic.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Int} nextSectorId' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addSector(req, res, next, nextSectorId, callback) {
	const payload = req.body;

	payload.sectorId = nextSectorId;
	sectorManager.addSector(payload, req.i18n, (err, result) => callback(err, req, res, next, result));
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err - Error if there is one.
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Function} next - Express middleware
 * @param {Object} createdSector' previous function result.
 */
function _updatePlaceWithNewSector(req, res, next, createdSector, callback) {
	placeManager.addSectorIds(req.params.placeId, createdSector.sectorId, (err, updatedPlace) => {
		callback(err, req, res, next, createdSector, updatedPlace);
	});

}

/**
 *Add sector audit event.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdSector' previous function result.
 * @param {Object} updatedPlace' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addSectorAudit(req, res, next, createdSector, updatedPlace, callback) {
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SECTOR_ID, createdSector.sectorId));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SECTOR_LANGUAGE, createdSector.language));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SECTOR_CLINIC_IDS, createdSector.clinicIds));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SECTOR_SUPPORT_PANDEMIC, createdSector.supportPandemic));

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.SECTOR_CREATE,
		AuditEventEnums.OBJECT_TYPES.SECTOR,
		createdSector.sectorId,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, createdSector, updatedPlace));
}

/**
 *Add sector audit event.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdSector' previous function result.
 * @param {Object} updatedPlace' previous function result.
 * @param {Function} callback Callback's function.
 */
function _updatePlaceAudit(req, res, next, createdSector, updatedPlace, callback) {
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PLACE_SECTOR_IDS, updatedPlace.sectorIds));

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.PLACE_SECTOR_IDS_ADD_ITEM,
		AuditEventEnums.OBJECT_TYPES.PLACE,
		req.params.placeId,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, createdSector));
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err - Error if there is one.
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Function} next - Express middleware
 * @param {Object} createdSector' previous function result.
 */
function _doneAddSectors(err, req, res, next, createdSector) {
	if (err) {
		_errorHandling(err, req, res, 'Sectors', createdSector);
	} else {
		logger.info(`[Sectors] Added new sector`);
		res.status(201).send(createdSector);
	}
}

/**
 * Add sector.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 */
exports.addSector = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateSectorPayload,
		_getNextSectorId,
		_addSector,
		_updatePlaceWithNewSector,
		_addSectorAudit,
		_updatePlaceAudit
	], _doneAddSectors);
}

/**
 * Update sector, return updated sector.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _updateSector(req, res, next, callback) {
	const payload = req.body;
	sectorManager.updateSector(req.params.sectorId, payload, req.i18n, (err, result) => callback(err, req, res, next, result));
}

/**
 *Update sector audit event.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} updatedSector' previous function result.
 * @param {Function} callback Callback's function.
 */
function _updateSectorAudit(req, res, next, updatedSector, callback) {
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.SECTOR_LANGUAGE, updatedSector.language));

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.SECTOR_UPDATE,
		AuditEventEnums.OBJECT_TYPES.SECTOR,
		updatedSector.sectorId,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, updatedSector));
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err - Error if there is one.
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Function} next - Express middleware
 * @param {Object} updatedSector' previous function result.
 */
function _doneUpdateSector(err, req, res, next, updatedSector) {
	if (err) {
		_errorHandling(err, req, res, 'Sectors', updatedSector);
	} else {
		logger.info(`[Sectors] Updated sector ${req.params.sectorId}`);
		res.status(200).send(updatedSector);
	}
}

/**
 * Update sector.
 *
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {Next} next - Express middleware
 */
exports.updateSector = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_checkIfCurrentUserHasAuthority,
		_validateSectorPayload,
		_updateSector,
		_updateSectorAudit
	], _doneUpdateSector);
}

