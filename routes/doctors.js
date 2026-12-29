const async = require('async');
const logger = require('../lib/logger');
const mongoose = require('mongoose');
const Doctor = mongoose.model('Doctor');
const utils = require('../lib/utils');
const roleTypes = require('../lib/roles').roleTypes;
const doctorManager = require('../lib/doctorManager');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const AuditEventEnums = require('../lib/auditEventEnum');
const directionService = require('../lib/directionService');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const db = require('../lib/db.js');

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
		logger.warn(`[${prefix}] Error: ${err.code} : ${err.message} for doctor: ${req.params.doctorId}`);
		res.status(err.status).send({
			code: err.code,
			message: err.localizedMessage || err.message,
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		logger.error(`[${prefix}] Error: ${err.message} for doctor: ${req.params.doctorId}`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}

/**
 * Get if doctor already exist.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback Callback function
 */
function _doesDoctorExist(req, res, next, callback) {
	const name = req.query.name.trim();
	const hospitalIds = req.query.hospitalIds.trim().split(',');
	doctorManager.doesDoctorExist(name, hospitalIds, (err, result) => {
		callback(err, req, res, next, result);
	})
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Object} result Doctor infos.
 */
function _doneDoesDoctorExist(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Doctors');
	} else {
		logger.info(`[Doctors] Does doctor exist: ${req.query.name}`);
		res.status(200).send({exist: result});
	}
}

/**
 * Gets Doctor Infos.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function doesDoctorExist(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_doesDoctorExist
	], _doneDoesDoctorExist)
}
exports.doesDoctorExist = doesDoctorExist;

/**
 * Gets the infos of a requested doctor.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback Callback function
 */
function _getDoctorInfos(req, res, next, callback) {
	const select = { _id: 0, doctorId: 1, name: 1,  address: 1, formattedAddress: 1, phone: 1, active: 1, hospitalIds: 1 };
	doctorManager.getDoctorById(req.params.doctorId, select, req.i18n,(err, result) => {
		callback(err, req, res, next, result);
	})
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Object} result Doctor infos.
 */
function _doneGetDoctorInfos(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Doctors');
	} else {
		logger.info(`[Doctors] Get infos for doctor: ${req.params.doctorId}`);
		res.json(result);
	}
}

/**
 * Gets Doctor Infos.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function getDoctorInfos(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_getDoctorInfos
	], _doneGetDoctorInfos)
}
exports.getDoctorInfos = getDoctorInfos;

/**
 * Gets a list of doctors based on hospitals id.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback Callback function
 */
function _getDoctors(req, res, next, callback) {
	const hospitalIds = req.params.hospitalIds.split(',');
	const select = { _id: 0, doctorId: 1, name: 1,  address: 1, formattedAddress: 1, phone: 1, active: 1 };
	const sort = { name: 1 };

	doctorManager.getDoctors(decodeURIComponent(req.query.search.trim()), hospitalIds, select, sort, (err, result) => {
		callback(err, req, res, next, result);
	})
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {[Object]} result Doctors.
 */
function _doneGetDoctors(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Doctors');
	} else {
		logger.info(`[Doctors] Get list of doctors for hospitalIds: ${req.params.hospitalIds}`);
		res.json(result);
	}
}
/**
 * Gets Doctors.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function getDoctors(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_getDoctors
	], _doneGetDoctors)
}
exports.getDoctors = getDoctors;

/**
 * Validates wether the payload is valid or not, and throws an error if not.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _validateUpdateBasicInfosPayload(req, res, next, callback) {
	const basicInfoKeys = ['name', 'address', 'formattedAddress', 'phone', 'active', 'hospitalIds', 'location'];
	const bodyKeys = Object.keys(req.body);
	const invalidFields = [];

	bodyKeys.forEach(key => {
		if (!basicInfoKeys.includes(key)) {
			invalidFields.push(key);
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
				if (!utils.max100RegEx.test(req.body.name) || utils.xssPreventionRegex.test(req.body.name)) {
					invalidFields.push(key);
				}
			}
		} else if (key === 'hospitalIds') {
			if (req.body.hospitalIds == null || req.body.hospitalIds.length === 0) {
				invalidFields.push(key);
			}
		}
	});

	if(req.params.doctorId == null) {
		invalidFields.push('doctorId');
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

	if ((bodyKeys.includes('active') || bodyKeys.includes('hospitalIds')) && !userHasAuthority) {
		const reorError = new ReorientationError(
			errorCodes.Forbidden,
			'Forbidden access on the resquested field.',
			req.i18n.__('_ERR_DOCTOR_FORBIDDEN'),
			403
		);

		callback(reorError, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Updates the fields of a given doctor.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _updateBasicInfos(req, res, next, callback) {
	doctorManager.updateBasicInfos(req.params.doctorId, req.body,(err, result) => {
		callback(err, req, res, next);
	});
}

/**
 * Remove items in directions collection of given doctor.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _cleanupDirections(req, res, next, callback) {
	const bodyKeys = Object.keys(req.body);
	if (bodyKeys.includes('address') && bodyKeys.includes('formattedAddress')) {
		directionService.deleteDirections(req.params.doctorId, 'doctor',(err, result) => {
			callback(err, req, res, next);
		});
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Remove items in staticMaps collection of given doctor.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _cleanupStaticMaps(req, res, next, callback) {
	const bodyKeys = Object.keys(req.body);
	if (bodyKeys.includes('address') && bodyKeys.includes('formattedAddress')) {
		directionService.deleteStaticMaps(req.params.doctorId, 'doctor',(err, result) => {
			callback(err, req, res, next);
		});
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Audits the doctor's updated fields.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {Function} callback
 */
function _updateBasicInfosAuditEvent(req, res, next, callback){
	const properties = Object.keys(req.body).map(item => new auditEvent.ReorientationAuditProperty(item, req.body[item]));

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.DOCTOR_BASIC_INFOS_UPDATED,
		AuditEventEnums.OBJECT_TYPES.DOCTOR,
		req.params.doctorId,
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
		_errorHandling(err, req, res, 'Doctors');
	} else {
		logger.info(`[Doctors] Updated basic infos '${Object.keys(req.body).join(', ')}' for doctor: ${req.params.doctorId}`);
		res.status(204).send({});
	}
}

/**
 * Updates given fields in body for the given doctor.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function updateDoctorBasicInfos(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateUpdateBasicInfosPayload,
		_validateUserRightsOnBasicInfosToUpdate,
		_updateBasicInfos,
		_cleanupDirections,
		_cleanupStaticMaps,
		_updateBasicInfosAuditEvent,
	], _doneUpdateBasicInfos)
}
exports.updateDoctorBasicInfos = updateDoctorBasicInfos;

/**
 * Validates the payload for further actions.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateAddDoctorPayload(req, res, next, callback) {
	const basicInfoKeys = ['name', 'address', 'formattedAddress', 'phone', 'active', 'hospitalIds', 'location'];
	const bodyKeys = Object.keys(req.body);
	const payload = req.body;
	//Difference,  will get the list of missing fields
	const invalidFields = basicInfoKeys.filter(x => !bodyKeys.includes(x));
	//Others validations
	if (invalidFields.length === 0 ){
		bodyKeys.forEach(key => {
			if (!basicInfoKeys.includes(key)) {
				invalidFields.push(key);
			} else if (key === 'phone') {
				if (payload.phone.length && !utils.phoneRegex[res.locals.reorInstance].test(payload.phone)) {
					invalidFields.push(key);
				}
			} else if (key === 'address' || key === 'formattedAddress' ) {
				if (!payload[key].length) {
					invalidFields.push(key);
				}
			} else if (key === 'name') {
				if (payload.name == null || payload.name.length === 0) {
					invalidFields.push(key);
				} else {
					if (!utils.max100RegEx.test(payload.name)){
						invalidFields.push(key);
					}
				}
			} else if (key === 'hospitalIds') {
				if (payload.hospitalIds == null || payload.hospitalIds.length === 0) {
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
 * Get next id from doctor collection.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _getNextDoctorId( req, res, next, callback){
	doctorManager.getNextDoctorId((err, nextDoctorId) => {
			callback(err, req, res, next, nextDoctorId);
	})
}

/**
 * Validates the payload for further actions.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Int} nextDoctorId' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addDoctor( req, res, next, nextDoctorId, callback){
	const payload = req.body;
	payload.doctorId = nextDoctorId;
	doctorManager.addDoctor(payload, req.i18n, (err, result) => callback(err, req, res, next, result));
}

/**
 *Add doctor audit event.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} createdDoctor' previous function result.
 * @param {Function} callback Callback's function.
 */
function _addDoctorAuditEvent(req, res, next, createdDoctor, callback) {
	const properties = [];
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.DOCTOR_ID, createdDoctor.doctorId));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.NAME, createdDoctor.name));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ADDRESS, createdDoctor.address));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.FORMATTED_ADDRESS, createdDoctor.formattedAddress));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.PHONE, createdDoctor.phone));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ACTIVE, createdDoctor.active));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.HOSPITAL_IDS, createdDoctor.hospitalIds));

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.DOCTOR_CREATED,
		AuditEventEnums.OBJECT_TYPES.DOCTOR,
		createdDoctor.doctorId,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, createdDoctor));

}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} createdDoctor' previous function result.
 */
function _doneAddDoctor(err, req, res, next, createdDoctor) {
	if (err) {
		_errorHandling(err, req, res, 'Doctors');
	} else {
		logger.info(`[Doctors] Added doctor with basic infos '${Object.keys(req.body).join(', ')}' for doctor: ${req.body.doctorId}`);
		res.status(201).send(createdDoctor);
	}
}

/**
 * add doctor based on given fields in body.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function addDoctor(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateAddDoctorPayload,
		_getNextDoctorId,
		_addDoctor,
		_addDoctorAuditEvent,
	], _doneAddDoctor)
}
exports.addDoctor = addDoctor;

/**
 * validate doctors payload.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _validateImportDoctorsPayload(req, res, next, callback) {
	const doctors = JSON.parse(req.body.doctors);
	const doctorPayloadKeys = ['phone', 'name', 'city', 'streetName', 'zipCode', 'hospitalIds', 'active', 'country', 'addAddrInd'];
	let invalidLineFields = [];
	let invalidLines = [];
	let localizedInvalidLines = [];

	if (doctors.length){
		Object.keys(doctors[0]).forEach(key => {
			if (!doctorPayloadKeys.includes(key)) {
				invalidLineFields.push(key)
			}
		});
		if (invalidLineFields.length > 0) {
			const localizedMessage = req.i18n.__n(
				'_ERR_DOCTOR_IMPORT_INVALID_REQUEST_FIELDS',
				invalidLineFields.length,
				invalidLineFields.join('", "')
			).replace('%line', 0);
			localizedInvalidLines.push(localizedMessage);
			invalidLines.push(`Header: ${invalidLineFields.join(', ')}.`);
			invalidLineFields = [];
		}
	}

	doctors.every((doctor, index) => {
		//OPTIONAL PHONE BUT SHOULD VALIDATE WITH REGEX IF DEFINE
		if (doctor.phone && doctor.phone.length && !utils.phoneRegex[res.locals.reorInstance].test(doctor.phone)) {
			invalidLineFields.push('phone');
		}

		if (!doctor.streetName || !doctor.streetName.length) {
			invalidLineFields.push('streetName');
		}

		if (!doctor.city || !doctor.city.length) {
			invalidLineFields.push('city');
		}

		if (!doctor.name || !doctor.name.length || !utils.max100RegEx.test(doctor.name)) {
			invalidLineFields.push('name');
		}

		if (invalidLineFields.length > 0) {

			const localizedMessage = req.i18n.__n(
				'_ERR_DOCTOR_IMPORT_INVALID_REQUEST_FIELDS',
				invalidLineFields.length,
				invalidLineFields.join('", "')
			).replace('%line', index + 1);

			localizedInvalidLines.push(localizedMessage);
			invalidLines.push(`Line #${index + 1}: ${invalidLineFields.join(', ')}.`);
			invalidLineFields = [];

			if (invalidLines.length === 5) {
				return false;
			}
		}

		return true;
	});

	if (invalidLines.length === 5) {
		const error = new ReorientationError(
			errorCodes.InvalidParameter,
			'There is more than 5 lines in error.',
			req.i18n.__('_ERR_DOCTOR_IMPORT_FIVE_LINES_ERROR_MSG'),
			400
		);

		return callback(error, req, res, next, null);
	} else if (invalidLines.length > 0) {
		const error = new ReorientationError(
			errorCodes.InvalidParameter,
			invalidLines.join(' '),
			localizedInvalidLines.join(' '),
			400
		);

		return callback(error, req, res, next, null);
	}

	callback(null, req, res, next, doctors);
}

/**
 * Builds the _Address_ field for doctors.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {[Object]} doctors list of Doctors.
 * @param {Function} callback Callback function.
 */
function _concatDoctorsAddress(req, res, next, doctors, callback) {
	doctors = doctors.map(doctor => {
		const streetName = doctor.streetName;
		const zipCode = doctor.zipCode;
		const city = doctor.city;
		const country = doctor.country;
		const addAddrInd = doctor.addAddrInd;

		delete doctor.streetName;
		delete doctor.zipCode;
		delete doctor.city;
		delete doctor.country;
		delete doctor.addAddrInd;

		return {
			...doctor,
			address: ([streetName, zipCode, city, country, addAddrInd]).reduce((acc, currValue) => currValue ? acc.concat(`, ${currValue}`) : acc)
		};
	});

	callback(null, req, res, next, doctors);
}

/**
 * validate doctors address using google placeService.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {[Object]} doctors list of Doctors.
 * @param {Function} callback Callback function.
 */
function _validateDoctorsLocation( req, res, next, doctors, callback) {
	let field = 'formatted_address';
	let count = 0;
	async.whilst(
		() => count < doctors.length,
		(callback) => directionService.getPlaceDetails(doctors[count].address,[field], (err, result) => {
			if (err){
				callback(err);
			} else {
				if (result.status === 'OK' && result.candidates && result.candidates.length) {
					doctors[count].formattedAddress = result.candidates[0][field];
				}
				count++;
				callback(null);
			}
		}),
		(err) => callback(err, req, res, next, doctors)
	);
}

/**
 * set doctorids.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {[Object]} doctors list of Doctors.
 * @param {Function} callback Callback function.
 */
function _setDoctorId(req, res, next, doctors, callback) {
	doctorManager.getNextDoctorId((err, nextId) => {
		if (err) {
			callback(err, req, res, next, null);
		} else {
			let doctorId = nextId;
			doctors.forEach(doctor => {
				doctor.doctorId = doctorId;
				doctorId++;
			});
			callback(null, req, res, next, doctors);
		}
	})
}

/**
 * Bulk operations to save all doctors at once.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {[Object]} doctors list of Doctors.
 * @param {Function} callback Callback function.
 */
function _bulkInsertDoctors(req, res, next, doctors, callback) {
	doctorManager.addDoctors(doctors, req.i18n, (err, updatedDoctors) => {
		callback(err, req, res, next, doctors);
	});
}

/**
 * Audits the doctor's updated fields.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 * @param {[Object]} doctors list of Doctors as save to DB.
 * @param {Function} callback
 */
function _importDoctorsAuditEvent(req, res, next, doctors, callback){
	let eventsToAudit = [];
	let properties = [];
	doctors.forEach((doctor) => {
		properties = Object.keys(doctor).map(item => new auditEvent.ReorientationAuditProperty(item, doctor[item]));
		eventsToAudit.push(new auditEvent.ReorientationAuditEvent(
			req.session.user,
			req.ip,
			AuditEventEnums.ACTION_TYPES.DOCTOR_IMPORT_CREATED,
			AuditEventEnums.OBJECT_TYPES.DOCTOR,
			doctor.doctorId,
			properties
		));
	});

	let count = 0;
	async.whilst(
		() => count < eventsToAudit.length,
		(callback) => auditEventManager.createAuditEvent(eventsToAudit[count], (err, result) => { count++; callback(err) }),
		(err) => callback(err, req, res, next, doctors.length)
	);
}

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Number} nbrItems imported.
 */
function _doneImportDoctors(err, req, res, next, nbrItems) {
	if (err) {
		_errorHandling(err, req, res, 'Doctors');
	} else {
		logger.info(`[Doctors] import doctors: imported ${nbrItems} item(s)`);
		res.status(204).send({});
	}
}

/**
 * Updates given fields in body for the given doctor.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware
 */
function importDoctors(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateImportDoctorsPayload,
		_concatDoctorsAddress,
		_validateDoctorsLocation,
		_setDoctorId,
		_bulkInsertDoctors,
		_importDoctorsAuditEvent,
	], _doneImportDoctors)
}
exports.importDoctors = importDoctors;
