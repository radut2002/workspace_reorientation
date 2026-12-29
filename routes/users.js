const moment = require('moment');
const async = require('async');
const User = require('../lib/models/user');
const userManager = require('../lib/userManager');
const placeManager = require('../lib/placeManager');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const AuditEventEnums = require('../lib/auditEventEnum');
const CHANGE_LOCATION_TYPE = require('../lib/locationChangeType');
const logger = require('../lib/logger');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const utils = require('./../lib/utils');
const { roleTypes } = require('../lib/roles');

/**
 * Gets a collection of PlaceId the currentUser can managed (make sure the user we want to activate is part of them).
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getPlacesAndDependentsForCurrentUser(req, res, next, callback) {
	placeManager.getPlacesAndDependents(req.session.user.lieuPratique, (err, places) => callback(err, req, res, next, places));
}


/*
	deleteUser route
*/

/**
 * Deletes a user if under currentUser authority.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} places Array of the places the current user can manage.
 * @param {Function} callback Callback function.
 */
function _deleteUser(req, res, next, places, callback) {
	userManager.deleteUser(req.body.email, places, req.i18n, (err, user, updatedUser) => callback(err, req, res, next, user, updatedUser));
}

/**
 * Creates auditEvent item.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} user User before being deleted.
 * @param {Object} updatedUser Deleted user.
 * @param {Function} callback Callback function.
 */
function _deleteUserAuditEvent(req, res, next, user, updatedUser, callback) {
	const properties = [];
	const activatedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ACTIVATED, updatedUser.activated);
	const deletedProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.DELETED, updatedUser.deleted);
	properties.push(activatedProperty, deletedProperty);

	if (updatedUser.multipleLocations && updatedUser.multipleLocations.length > 0) {
		const diffLocation = updatedUser.multipleLocations.find(l => l.status !== user.multipleLocations.find(ul => ul.placeId === l.placeId).status);

		if (diffLocation) {
			const locationPlaceIdProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_PLACEID, diffLocation.placeId);
			const locationStatusProperty = new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_STATUS, diffLocation.status);
			properties.push(locationPlaceIdProperty, locationStatusProperty);
		}
	}

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.USER_DELETED,
		AuditEventEnums.OBJECT_TYPES.USER,
		req.body.email,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Done deleting the user handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneDeleteUser(err, req, res, next) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.error('[User] Delete user for: ' + req.body.email + ' by user: ' + req.session.user.email + ' with role: ' + req.session.user.role + ' failed. Error: ' + err.message);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			//500: internal error
			err = new Error('Database error: ' + err.message);
			err.code = 'dbError';
			logger.error('[User] ' + err.message);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.status(200).send({response: "success"});
		logger.info('[User] User: ' + req.body.email + ' deleted by user: ' + req.session.user.email + ' with role: ' + req.session.user.role);
	}
}

/**
 * Updates ("deletes") a user from list (in fact, permanent deactivate it).
 * TODO This needs to be redone to allow softdelete
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' repsonse object.
 * @param {Function} next Express' middleware.
 */
function deleteUser(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_getPlacesAndDependentsForCurrentUser,
		_deleteUser,
		_deleteUserAuditEvent,
	], _doneDeleteUser)
}
exports.deleteUser = deleteUser;


/*
	activateUser route
*/

/**
 * Activates a user if under current user authority.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} places Array of the places the current user can manage.
 * @param {Function} callback Callback function.
 */
function _activateUser(req, res, next, places, callback) {
	userManager.activateUser(req.body, places, req.i18n, (err, user, updatedUser) => {
		if (err == null && !updatedUser) {  // Special case of user not activated raise error.
			err = new ReorientationError(
				errorCodes.UserActivationFailure,
				'Activation of user has failed',
				req.i18n.__('_ERR_USER_ACTIVATION_FAILED'),
				500
			);
		}
		callback(err, req, res, next, user, updatedUser);
	});
}

/**
 * Creates auditEvent item for the `activateUser` call.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} user original user.
 * @param {Object} updatedUser updated user.
 * @param {Function} callback Callback function.
 */
function _activateUserAuditEvent(req, res, next, user, updatedUser, callback) {
	const properties = [];

	if (updatedUser.multipleLocations && updatedUser.multipleLocations.length > 0) {
		const location = updatedUser.multipleLocations.find(item => item.placeId === req.body.lieuPratique && item.role === req.body.role);

		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_STATUS, location.status));
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_ROLE, location.role));
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_PLACEID, location.placeId));

		if (!user.activated) {
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ACTIVATED, updatedUser.activated));
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ROLE, updatedUser.role));
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.LIEU_PRATIQUE, updatedUser.lieuPratique));
		}
	} else {
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ACTIVATED, updatedUser.activated));
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ROLE, updatedUser.role));
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.LIEU_PRATIQUE, updatedUser.lieuPratique));
	}

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.USER_ACTIVATED,
		AuditEventEnums.OBJECT_TYPES.USER,
		req.body.email,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Done activating the user handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware
 */
function _doneActivateUser(err, req, res, next) {
	if (err != null) {
		if (err instanceof ReorientationError) {
			logger.warn('[User] User activation for: ' + req.body.email + ' by user: ' + req.session.user.email + ' with role: ' + req.session.user.role + ' failed. Error: ' + err.message);
			res.status(err.status ).send({
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_USER_STATUS')
			});
		} else {
			err = new Error('Database error: ' + err.message);
			err.code = 'dbError';
			logger.error('[User] ' + err.message);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.status(200).send({response: "success"});
		logger.info('[User] User: ' + req.body.email + ' with role: ' + req.body.role + ' activated by user: ' + req.session.user.email + ' with role: ' + req.session.user.role);
	}
}

/**
 * Activates a user.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' repsonse object.
 * @param {Function} next Express' middleware.
 */
function activateUser(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_getPlacesAndDependentsForCurrentUser,
		_activateUser,
		_activateUserAuditEvent,
	], _doneActivateUser)
}
exports.activateUser = activateUser;


/*
	deactivateUser route
*/

/**
 * Deactivates a user if under current user authority.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} places Array of the places the current user can manage.
 * @param {Function} callback Callback function.
 */
function _deactivateUser(req, res, next, places, callback) {
	userManager.deactivateUser(req.body.email, req.body.placeId, places, req.i18n, (err, user, updatedUser) => {
		if (err == null && !user) {    // Special case of user not activated raise error.
			err = new ReorientationError(
				errorCodes.UserDeactivationFailure,
				'Deactivation of user has failed',
				req.i18n.__('_ERR_USER_DEACTIVATION_FAILED'),
				500
			);
		}

		callback(err, req, res, next, user, updatedUser);
	});
}

/**
 * Creates an auditEvent item for the `deactivateUser` call.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware
 * @param {Object} user user copy before updated.
 * @param {Object} updatedUser user updated.
 * @param {Function} callback Callback function.
 */
function _deactivateUserAuditEvent(req, res, next, user, updatedUser, callback) {
	const properties = [];
	if (user.multipleLocations && user.multipleLocations.length > 0) {
		let location = updatedUser.multipleLocations.find(item => item.placeId === req.body.placeId);
		if (user.lieuPratique !== updatedUser.lieuPratique){
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.LIEU_PRATIQUE, updatedUser.lieuPratique));
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ROLE, updatedUser.role));
		} else if (!updatedUser.activated){
			properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ACTIVATED, updatedUser.activated));
		}
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_PLACEID, location.placeId));
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_STATUS, location.status));
	} else {
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ACTIVATED, updatedUser.activated));
	}

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.USER_DEACTIVATED,
		AuditEventEnums.OBJECT_TYPES.USER,
		req.body.email,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Done deactivating the user handle logger and returns.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware
 */
function _doneDeactivateUser(err, req, res, next) {
	if (err != null) {
		if (err instanceof ReorientationError) {
			logger.warn('[User] User deactivation for: ' + req.body.email + ' by user: ' + req.session.user.email + ' with role: ' + req.session.user.role + ' failed. Error: ' + err.message);
			res.status(err.status ).send({
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_USER_STATUS')
			});
		} else {
			err = new Error('Database error: ' + err.message);
			err.code = 'dbError';
			logger.error('[User] ' + err.message);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.status(200).send({response: "désactivé"});
		logger.info('[User] User deactivated: ' + req.body.email + ' by user: ' + req.session.user.email + ' with role: ' + req.session.user.role);
	}
}

/**
 * Deactivates a user.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' repsonse object.
 * @param {Function} next Express' middleware.
 */
exports.deactivateUser = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getPlacesAndDependentsForCurrentUser,
		_deactivateUser,
		_deactivateUserAuditEvent,
	], _doneDeactivateUser)
};


/*
	setUserLocale route
*/

/**
 * Set the user language.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _setUserlanguage(req, res, next, callback) {
	userManager.setUserLanguage(req.session.user.email, req.body.locale, req.i18n, (err, result) => callback(err, req, res, next));
}

/**
 * Done set user language function.
 *
 * @param {Error || ReorientationError} err Error if any are raised by previous function calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneSetUserLanguage(err, req, res, next) {
	if (err != null) {
		if (err instanceof ReorientationError) {
			logger.warn(`[User] User: ${req.session.user.email} setting his language to: ${req.body.locale} failed. Error: ${err.message}`);
			res.status(err.status ).send({
				message: err.localizedMessage,
				type: req.i18n.__('_INFO_TOAST_TYPE_USER_STATUS')
			});
		} else {
			logger.error('[User] ' + err.message);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		res.status(200).send({response: "success"});
		logger.info(`[User] User: ${req.session.user.email} has set his language to: ${req.body.locale} with success.`);
	}
}

/**
 * Updates the language of the user (require locale in body).
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function setUserLocale(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_setUserlanguage,
	], _doneSetUserLanguage)
}
exports.setUserLocale = setUserLocale;


/*
	updateUserProfil route.
*/

/**
 * Validates the payload for further actions.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateUpdateUserProfilePayload(req, res, next, callback) {
	const payload = req.body;
	const missingFields = [];
	const wrongFields = [];

	//check always
	if (payload.email == null || payload.email.length === 0) {
		missingFields.push(req.i18n.__('_AUTH_EMAIL'));
		wrongFields.push(req.i18n.__('_AUTH_EMAIL'));
	} else {
		if (!utils.emailRegEx.test(payload.email)) {
			wrongFields.push(req.i18n.__('_AUTH_EMAIL_VALIDATION'));
		}
	}

	if (!payload.hasOwnProperty('displayMode')) {
		if (payload.nom == null || payload.nom.length === 0) {
			missingFields.push(req.i18n.__('_AUTH_LAST_NAME'));
			wrongFields.push(req.i18n.__('_AUTH_LAST_NAME'));
		} else {
			if (!utils.firstNameLastNameRegEx.test(payload.nom)) {
				if (payload.nom.length > utils.NAME_MAX_NB_CHAR) {
					wrongFields.push(req.i18n.__('_AUTH_LAST_NAME_TOO_LONG', utils.NAME_MAX_NB_CHAR));
				} else {
					wrongFields.push(req.i18n.__('_AUTH_LAST_NAME_CHAR_ONLY'));
				}
			}
		}

		if (payload.prenom == null || payload.prenom.length === 0) {
			missingFields.push(req.i18n.__('_AUTH_FIRST_NAME'));
			wrongFields.push(req.i18n.__('_AUTH_FIRST_NAME'));
		} else {
			if (!utils.firstNameLastNameRegEx.test(payload.prenom)) {
				if (payload.prenom.length > utils.NAME_MAX_NB_CHAR) {
					wrongFields.push(req.i18n.__('_AUTH_FIRST_NAME_TOO_LONG', utils.NAME_MAX_NB_CHAR));
				} else {
					wrongFields.push(req.i18n.__('_AUTH_FIRST_NAME_CHAR_ONLY'));
				}
			}
		}

		if (payload.telephone && !utils.phoneRegex[res.locals.reorInstance].test(payload.telephone)) {
			wrongFields.push(req.i18n.__('_AUTH_PHONE'));
		}

		if (payload.extension && !utils.extensionRegEx.test(payload.extension)) {
			wrongFields.push(req.i18n.__('_AUTH_EXTENSION_LABEL'));
		}
	} else {
		if (payload.displayMode &&
			payload.displayMode !== User.DISPLAY_MODE_ENUM.EXTENDED &&
			payload.displayMode !== User.DISPLAY_MODE_ENUM.SIMPLIFIED
		) {
			wrongFields.push(req.i18n.__('_SCHEDULE_DISPLAY_MODE_LABEL'));
		}
	}

	if (missingFields.length === 0 && wrongFields.length === 0) {
		callback(null, req, res, next);
	} else {
		callback(
			new ReorientationError(
				errorCodes.InvalidParameter,
				'Invalid request. The following field(s) is(are) missing: ' + [...new Set(missingFields.concat(wrongFields))].join(', '),
				req.i18n.__n(
					'_ERR_INVALID_REQUEST_FIELDS',
					[...new Set(missingFields.concat(wrongFields))].length,
					[...new Set(missingFields.concat(wrongFields))].join(', ')
				),
				400
			),
			req, res, next
		);
	}
}

/**
 * Validates if current user match user email profile.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _checkIfCurrentUserMatchUserProfil(req, res, next, callback) {
	if (req.session.user.email !== req.body.email) {
		callback(new ReorientationError(
			errorCodes.Forbidden,
			'Forbidden access on requested user.',
			req.i18n.__('_ERR_FORBIDDEN'),
			403
		), req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Update user profile.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _updateUserProfile(req, res, next, callback) {
	const payload = req.body;
	const updates = {};
	if (payload.hasOwnProperty('displayMode')) {
		updates.displayMode = payload.displayMode
	} else{
		updates.nom = payload.nom;
		updates.prenom = payload.prenom;
		updates.telephone = payload.telephone;
		updates.extension = payload.extension;
	};

	userManager.updateUser(payload.email, updates, req.i18n,(err, result) => callback(err, req, res, next))
}

/**
 * Creates an audit event for the delete plannedHours action.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _updateUserProfileAudit(req, res, next, callback) {
	const payload = req.body;
	const properties = Object.keys(req.body).filter(item => item !== 'email').map(item => new auditEvent.ReorientationAuditProperty(item, req.body[item]));
	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.USER_PROFILE_UPDATED,
		AuditEventEnums.OBJECT_TYPES.USER,
		payload.email,
		properties
	);
	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Done updating user profile.
 *
 * @param {Error} err error raise from previous call.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneUpdateUserProfil (err, req, res, next){
	if (err) {
		if (err instanceof ReorientationError) {
			logger.error(`[User] Updating user with email: ${req.body.email} failed. Error: ${err.message}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			err = new Error('Database error: ' + err.message);
			err.code = 'dbError';
			logger.error('[User] ' + err.message);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		logger.info(`[User] Updated user with email: ${req.body.email}.`);
		res.status(204).send({});
	}
}

/**
 * Update the user profil.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function updateUserProfil(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateUpdateUserProfilePayload,
		_checkIfCurrentUserMatchUserProfil,
		_updateUserProfile,
		_updateUserProfileAudit,
	], _doneUpdateUserProfil);
}
exports.updateUserProfil = updateUserProfil;


/**
 * Update the user location .
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.requestLocationChange = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateLocationChangePayload,
		_checkIfCurrentUserMatchUserProfil,
		_retrieveUserInfos,
		_saveUserMultipleLocation,
		_updateUserChangeLocationAudit,
	], _doneRequestLocationChange);
}

/**
 * Validates the payload of the `requestLocationChange` route.
 * Throws an error of the `requestType` is invalid.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _validateLocationChangePayload(req, res, next, callback) {
	const missingFields = [];
	const wrongFields = [];

	if (!req.body.email) {
		missingFields.push(req.i18n.__('_AUTH_EMAIL'));
	}

	if (!req.body.workPlace) {
		missingFields.push(req.i18n.__('_AUTH_PLACE_PLACEHOLDER'));
	}

	if (!req.body.requestType || req.body.requestType === '') {
		missingFields.push(req.i18n.__('_PROFILE_ACCOUNT_CHANGE_LOCATION_REQUEST_MENU'));
	} else if (!Object.values(CHANGE_LOCATION_TYPE).includes(req.body.requestType)) {
		wrongFields.push(req.i18n.__('_PROFILE_ACCOUNT_CHANGE_LOCATION_REQUEST_MENU_WRONG_VALUE'));
	}

	if (missingFields.length === 0 && wrongFields.length === 0) {
		callback(null, req, res, next);
	} else {
		callback(
			new ReorientationError(
				errorCodes.InvalidParameter,
				'Invalid request. The following field(s) is(are) missing: ' + [...new Set(missingFields.concat(wrongFields))].join(', '),
				req.i18n.__n(
					'_ERR_INVALID_REQUEST_FIELDS',
					[...new Set(missingFields.concat(wrongFields))].length,
					[...new Set(missingFields.concat(wrongFields))].join(', ')
				),
				400
			),
			req, res, next
		);
	}
}

/**
 * Retrieves the given user from the email in the request's body.
 * Throws an error if no user's found.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _retrieveUserInfos(req, res, next, callback) {
	userManager.getUserByEmailWithMultipleLocations(req.body.email, false, (err, user) => {
		if (err) {
			return callback(err, req, res, next, null);
		}

		if (!user) {
			const error = new ReorientationError(
				errorCodes.NoSuchUser,
				`Can not find '${req.body.email}' user.`,
				req.i18n.__('_ERR_USER_NOT_FOUND'),
				404
			);

			return callback(error, req, res, next);
		}

		callback(err, req, res, next, user)
	});
}

/**
 * Save new location
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} user The complete user object associated to the request body's email.
 * @param {Function} callback Callback's function.
 */
function _saveUserMultipleLocation(req, res, next, user, callback) {
	const payload = req.body;
	const isSingleLocationUser = !user.multipleLocations || user.multipleLocations.length < 2;
	const locationToAdd = [];

	if (payload.requestType === CHANGE_LOCATION_TYPE.TRANSFER || isSingleLocationUser) {
		const currentLocation = {
			placeId: user.lieuPratique,
			role: user.role,
			status: user.role === roleTypes.UNSET ? false : true
		};

		locationToAdd.push(currentLocation);
	}

	const requestedLocation = {
		placeId: payload.workPlace,
		status: false,
		role: roleTypes.UNSET,
		requestedChangeType: payload.requestType
	};

	locationToAdd.push(requestedLocation);

	let count = 0;
	async.whilst(
		() => count < locationToAdd.length,
		(callback) => userManager.addUserMultipleLocation(payload.email, locationToAdd[count], req.i18n, (err, result) => { count++; callback(err, result); }),
		(err, user) => callback(err, req, res, next, user)
	);
}

/**
 * Creates an audit event for the user change location action.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' reponse object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _updateUserChangeLocationAudit(req, res, next, updatedUser, callback) {
	const properties = [new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS, updatedUser.multipleLocations)];
	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.USER_LOCATION_ADDED,
		AuditEventEnums.OBJECT_TYPES.USER,
		req.body.email,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next));
}

/**
 * Done updating user profile.
 * @param {Error} err error raise from previous call.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _doneRequestLocationChange(err, req, res, next) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[User] Location change request failed for ${req.body.email}. Code:${err.code}. Error: ${err.message}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			err = new Error(`Database error: ${err.message}`);
			err.code = 'dbError';
			logger.error(`[User] ${err.message}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		logger.info(`[User] Location change request saved for ${req.body.email} of type '${req.body.requestType}' for place '${req.body.workPlace}'.`);
		res.status(204).send({});
	}
}
/**
 * request user transfer .
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function requestUserTransfer(req, res, next) {
	async.waterfall([
		async.constant(req, res, next),
		_validateLocationChangePayload,
		_retrieveUserInfos,
		_saveUserMultipleLocation,
		_updateUserChangeLocationAudit,
	], _doneRequestLocationChange);
}
exports.requestUserTransfer = requestUserTransfer;


/*
	getDowngradableHospitals route.
*/

/**
 * Retrieving the hospitals of the current CIUSSS (user lieuPratique).
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getDowngradableHospitals(req, res, next, callback) {
	const placeId = req.session.user.lieuPratique === '00' ? '12' : req.session.user.lieuPratique;

	placeManager.getChildrenPlaces(placeId, (err, hospitals) => {
		if (err) {
			return callback(err, req, res, next, null);
		}

		callback(null, req, res, next, hospitals.map(h => {
			return {
				id: h.placeId,
				text: h.description
			}
		}));
	});
}

/**
 * Done retrieving the hospitals. Sending data back to the FE.
 *
 * @param {Error} err Error raised from previous calls.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} hospitals List of the hospitals.
 */
function _doneGetDowngradableHospitals(err, req, res, next, hospitals) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[User] Retrieving hospitals for user role downgrade failed for ${req.session.user.email}. Code:${err.code}. Error: ${err.message}`);
			res.status(err.status).send({
				code: err.code,
				message: err.localizedMessage || err.message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		} else {
			logger.error(`[User] Retrieving hospitals for user role downgrade failed. ${err.message}`);
			res.status(500).send({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		}
	} else {
		logger.info(`[User] Retrieving hospitals for user role downgrade success for ${req.session.user.email} for place '${req.session.user.lieuPratique}'.`);
		res.send(hospitals);
	}
}

/**
 * getDowngradableHospitals route.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.getDowngradableHospitals = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getDowngradableHospitals,
	], _doneGetDowngradableHospitals);
}
