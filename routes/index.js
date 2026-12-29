require('dotenv').config();
const db = require('../lib/db.js');
require('../lib/models/doctor');
const mongoose = require('mongoose');
const captchaValidator = require('../lib/captchaValidator');
const userManager = require('../lib/userManager');
const placeManager = require('../lib/placeManager');
const errorCodes = require('../lib/errorCodes');
const ReorientationError = require('../lib/ReorientationError');
const directionService = require('../lib/directionService');
const fossReportService = require('../lib/fossReportService');
const bcrypt = require("bcryptjs");
const async = require('async');
const logger = require('../lib/logger');
const parser = require('ua-parser-js');
const roleTypes = require('../lib/roles').roleTypes;
const packageJson = require('./../package.json');
const utils = require('./../lib/utils');
const AuditEventEnums = require('../lib/auditEventEnum');
const auditEvent = require('../lib/ReorientationAuditEvent');
const auditEventManager = require('../lib/auditEventManager');
const COMMON_PASSWORD = require('../lib/commonPasswords');

/**
 * Application's root URL handler. Redirects to /loginRegister.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.root = (req, res, next) => {
	// TODO Might be a good a idea to redirect based on the current user/login state.
	res.redirect('/loginRegister');
}


/**
 * Application's root URL handler. Redirects to /loginRegister.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.getFossReport = (req, res, next) => {
	let version = req.appVersion;
	//fallback to major.
	const versionComponent = version.split(".");
	if (versionComponent.length === 3 && versionComponent[2] !== '0') {
		versionComponent[2] = '0';
		version = versionComponent.join('.');
	}

	const url = `${process.env.REOR_FOSS_REPORT_PATH}/reorientation_foss_${version}.json`;
	fossReportService.getReport(url, version, req.i18n, (err, result) => {
		if (err) {
			if (err instanceof ReorientationError) {
				logger.error(`[App] Foss Report for version : ${version}. Error: ${err.message}`);
				res.status(err.status).send({
					code: err.code,
					message: err.localizedMessage || err.message,
					type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				});
			} else {
				//500: internal error
				err = new Error('Database error: ' + err.message);
				err.code = 'dbError';
				logger.error('[App] ' + err.message);
				res.status(500).send({
					message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
					type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				});
			}
		} else {
			res.status(200).json(result);
		}
	});
}




/**
 * Health check route.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.healthcheck = (req, res, next) => {
	const dbStatus = mongoose.connection.readyState;

	res.status(200).json({
		'database': dbStatus === 1 ? 'success' : db.statuses[dbStatus].toLowerCase(),
		'application': 'success',
		'applicationVersion': packageJson.version,
		'instanceLocation': res.locals.reorInstance
	});
}

/**
 * Redirects to the login-register page when error occurs.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.authRequired = (req, res, next) => {
	req.flash('error', req.i18n.__('_ERR_LOGIN_REQUIRED'));
	res.redirect('/loginRegister');
};

/**
 * Handles requests to the password reset functionality which users access by clicking the link in the e-mail they
 * received after clicking the "forgot my password" link.
 *
 * Renders a form where users can choose and submit a new password. (the reset token and new password are validated
 * only upon form submission).
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.forgot = (req, res, next) => {
	const { token } = req.params;
	let msg = '';
	userManager.getUserByResetPassToken(token, (err, user) => {
		if (!err && user) {
			res.render('passReset.pug', {
				userEmail: user.email,
				resetToken: token,
				passwordRegEx: utils.passwordRegEx
			});
			return;
		}
		else if (!user) {
			logger.error('[Authentication] Password Reset attempt for user, token expired.');
			msg = req.i18n.__('_ERR_TOKEN_EXPIRED') + ' ' + req.i18n.__('_ERR_RESET_PASSWORD_AGAIN');
		} else {
			logger.error('[Authentication] Password Reset attempt for user: ' + err);
			msg = req.i18n.__('_ERR_AN_ERROR_OCCURRED') + ' ' + req.i18n.__('_ERR_PLEASE_TRY_AGAIN');
		}
		req.flash('error', msg);
		res.redirect('/loginRegister');
	});
};

/**
 * submit the password reset.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {captchaValidation} result of previous function.
 * @param {Function} callback Callback's function.
 */
function _submitPassReset(req, res, next, captchaValidation, callback) {
	userManager.submitPassReset(req.body.emailForRecovery, req.i18n, (err, user) => callback(err, req, res, next, user));
}

/**
 * based on user redirect to the appropriate page.
 * Throws error if not.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} user result from previous call.
 */
function _managePassReset(err, req, res, next, user) {
	const { emailForRecovery: email } = req.body;
	if (err != null) {
		if (err.code === errorCodes.NoSuchUser) {
			logger.warn('[Authentication] Failed Reset attempt for user: ' + email + ' (NoSuchUser)');
		} else if (err.code === 'invalidReCAPTCHA') {
			logger.warn(`[User] Unabled to register "${email}", error: ${err}`);
			req.flash('error', req.i18n.__('_ERR_OCCURRED_AT_PASS_RESET_WITH_RECAPTCHA'));
			res.redirect('/loginRegister');
			return;
		} else {
			logger.error('[Authentication] Failed Reset attempt for user: ' + email + ' ' + err);
			req.flash('error', req.i18n.__('_ERR_AN_ERROR_OCCURRED') + ' ' + req.i18n.__('_ERR_PLEASE_TRY_AGAIN'));
			res.redirect('/loginRegister');
			return;
		}
	} else {
		logger.info('[Authentication] Password reset generated for: ' + email);
	}

	req.flash('info', req.i18n.__('_INFO_SUBMIT_PASSWORD_REQUEST'));
	res.status(202).render('returnToLogin.pug');
}

/**
 * SubmitPassReset route.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.submitPassReset = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_checkCaptcha,
		_submitPassReset,
	], _managePassReset);
};

/**
 * Checks the new password to ensure it's valid.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
function _validateNewPasswordPayload(req, res, next, callback) {
	const payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!utils.passwordRegEx.test(payload.password)) {
		invalidFields.push('password');
		localizedInvalidFields.push(req.i18n.__('_ERR_PASSWORD_FIELD'));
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
		//retrun empty string as fourth params (filler for credentialValidation)
		callback(null, req, res, next, '');
	}
}

/**
 * Saves the new password.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {captchaValidation} result of previous function.
 */
function _submitNewPassword(req, res, next, captchaValidation, callback) {
	const resetToken = req.body.token;
	const hashedPass = bcrypt.hashSync(req.body.password, bcrypt.genSaltSync(10));

	userManager.submitNewPass(resetToken, hashedPass, req.i18n, (err, user) => callback(err, req, res, next, user));
}

/**
 * Returns result or error.
 *
 * @param {Error || ReorientationError} err Error if any.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} callback Callback function.
 * @param {Object} user User with new password.
 */
function _doneNewPassword(err, req, res, next, user) {
	if (err != null) {
		if (err instanceof ReorientationError) {
			logger.warn(`[Authentication] Password reset failed. errorCode="${err.code}", message="${err.message}", localizedMessage="${err.localizedMessage}".`);
			req.flash('error', err.localizedMessage);
		} else {
			logger.error(`[Authentication] Password reset failed. error="${err}".`);
			req.flash('error', req.i18n.__('_ERR_SORRY_UNEXPECTED_ERROR_OCCURRED'))
		}

		res.redirect('/loginRegister');
	} else {
		logger.info(`[Authentication] Password reset of user ${user.email} completed!`);
		req.flash('info', req.i18n.__('_INFO_PASSWORD_CHANGED'));
		res.render('returnToLogin.pug');
	}
}

/**
 * Submits a new password for a user.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} callback Callback function.
 */
exports.submitNewPass = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateNewPasswordPayload,
		_credentialsValidation,
		_submitNewPassword
	], _doneNewPassword);
};

/**
 * Handles logout request.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} callback Callback function.
 */
exports.logout = (req, res, next) => {
	function finishLogout() {
		req.session.reset();
		req.flash('info', req.i18n.__('_INFO_LOGOUT_SUCCESS'));
		res.redirect('/loginRegister');
	}

	if (req.session.user == null || req.session.user.email == null) {
		finishLogout();
	} else {
		userManager.invalidateSession(req.session.user.email, err => {
			if (err) {
				logger.error(`An error occured while trying to invalidate the user session, err=${err}`);
			}

			finishLogout();
		});
	}
};

/**
 * Renders the error page.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} callback Callback function.
 */
exports.error = (req, res, next) => {
	const err = new Error('Error');
	err.status = 500;

	res.render('errorClean.pug', {
		title: "Une erreur est survenue.",
		message: "Erreur/refusé par le serveur.",
		error: err
	});
};



/**
 * check if user login is valide.
 * Throws error if not.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {captchaValidation} result of previous function.
 * @param {Function} callback Callback's function.
 */
function _checkUserLogin(req, res, next, captchaValidation, callback) {
	const { login: email, pass: password } = req.body;
	if (email != null && password != null) {
		userManager.checkUserLogin(email.toLowerCase(), password, req.i18n, (err, user) => callback(err, req, res, next, user));
	} else {
		let err = new Error("loginRequired");
		err.code = "loginRequired";
		callback(err, req, res, next);
	}
}

/**
 * based on user redirect to the appropriate page.
 * Throws error if not.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Object} user result from previous call.
 */
function _manageLogin(err, req, res, next, user) {
	const { login: email } = req.body;

	if (!err) {
		const { browser, os } = parser(req.headers['user-agent']);
		logger.info(`[Authentication] Connection accepted. user="${user.email}", role="${user.role}", browser="${browser.name} - ${browser.version}", os="${os.name} - ${os.version}".`);
		req.user = user;

		// TODO : Unit test adjustements.
		const mustSelectLocation = user.multipleLocations && user.multipleLocations.filter(location => location.role === roleTypes.UNSET || location.status).length > 1;
		// Setup a new user session
		req.session.user = {
			email: user.email,
			role: user.role,
			lieuPratique: user.lieuPratique,
			sessionToken: user.sessionToken,
			mustSelectLocation: mustSelectLocation
		};
		//redirect based on user role
		res.redirect(getStartPageUrl(user));

	} else if (err instanceof ReorientationError) {
		let locked = err.code === errorCodes.UserLocked;
		logger.warn(`[Authentication] Failed login attempt. user="${email}", errorCode="${err.code}", message="${err.message}", localizedMessage="${err.localizedMessage}".`);
		req.flash('error', err.localizedMessage);
		if (locked) {
			res.render('locked', {
				displayUntil: Date.now() + userManager.LOCK_DURATION
			});
		} else {
			res.redirect('/loginRegister');
		}
	} else if (err.code === 'invalidReCAPTCHA') {
		logger.warn(`[User] Unabled to register "${email}", error: ${err}`);
		req.flash('error', req.i18n.__('_ERR_OCCURRED_AT_LOGIN_WITH_RECAPTCHA'));
		res.redirect('/loginRegister');
	} else if (err.code === 'loginRequired') {
		logger.error('[Authentication] /login requested was empty.');
		next(err.message);
	} else {
		logger.error(`[Authentication] Failed login for: ${email}, unknown error ${err}`);
		req.flash('error', req.i18n.__('_ERR_SORRY_UNEXPECTED_ERROR_OCCURRED'));
		res.redirect('/loginRegister');
	}
}

/**
 * Login call.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} callback Callback function.
 */
exports.login = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_checkCaptcha,
		_checkUserLogin,
	], _manageLogin);
};


/**
 * Save user location for multipleLocations login call.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} callback Callback function.
 */
exports.saveUserLocation = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateRequestedPlace,
		_setUserLastConnection,
		_saveLocationAuditEvent,
	], _startPage)
};

/**
 * Validate that the user requests a valid place.
 * Throws error if not.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback's function.
 */
function _validateRequestedPlace(req, res, next, callback) {
	userManager.getUserByEmailWithMultipleLocations(req.session.user.email, false, (err, user) => {
		if (err) {
			return callback(err, req, res, next);
		}

		if (!user) {
			const error = new ReorientationError(
				errorCodes.NoSuchUser,
				`Can not find '${req.session.user.email}' user.`,
				req.i18n.__('_ERR_USER_NOT_FOUND'),
				404
			);

			return callback(error, req, res, next);
		}

		const requestedLocation = user.multipleLocations.find(location => location.placeId === req.params.placeId);

		if (!requestedLocation) {
			const error = new ReorientationError(
				errorCodes.NoSuchPlace,
				`Can not find location having place ID of '${req.params.placeId}' in the multiple locations of user '${req.session.user.email}'.`,
				req.i18n.__('_ERR_PLACE_NOT_FOUND_IN_MULTIPLE_LOCATIONS').replace('%s', req.params.placeId).replace('%t', req.session.user.email),
				404
			);

			return callback(error, req, res, next);
		}

		if (!requestedLocation.status) {
			const error = new ReorientationError(
				errorCodes.Forbidden,
				`Current user, with email '${req.session.user.email}', can not login to inactive place having ID of '${req.params.placeId}'.`,
				req.i18n.__('_ERR_FORBIDDEN'),
				403
			);

			return callback(error, req, res, next);
		}

		callback(null, req, res, next);
	});
}

/**
 * Audits the location infos.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {User} user Current user.
 * @param {Function} callback Callback's function.
 */
function _saveLocationAuditEvent(req, res, next, user, callback) {
	const properties = [];
	const location = user.multipleLocations.find(item => item.placeId === req.params.placeId);

	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.ROLE, user.role));
	properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.LIEU_PRATIQUE, user.lieuPratique));

	if (location.lastConnection) {
		properties.push(new auditEvent.ReorientationAuditProperty(AuditEventEnums.PROPERTY_TYPES.USER_MULTIPLE_LOCATIONS_LASTCONNECTION, location.lastConnection));
	}

	const reorAuditEvent = new auditEvent.ReorientationAuditEvent(
		req.session.user,
		req.ip,
		AuditEventEnums.ACTION_TYPES.USER_LOCATION_UPDATED,
		AuditEventEnums.OBJECT_TYPES.USER,
		req.params.placeId,
		properties
	);

	auditEventManager.createAuditEvent(reorAuditEvent, (err, result) => callback(err, req, res, next, user));
}

/**
 * Save user location for multipleLocations login call.
 *
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _setUserLastConnection(req, res, next, callback) {
	userManager.setUserLastConnection(req.session.user.email, req.params.placeId, req.i18n, (err, user) => {
		if (err) return callback(err, req, res, next);

		// Update user session
		req.session.user = {
			email: req.session.user.email,
			role: user.role,
			lieuPratique: req.params.placeId,
			sessionToken: user.sessionToken,
			mustSelectLocation: false
		};
		callback(null, req, res, next, user);
	});
}


/**
 * Checks that the request body is valid registration payload. Passes an error to next middleware if necessary.
 *
 * @param {Request} req Current express request
 * @param {Response} res Current express response
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback
 */
function _validateRegisterPayload(req, res, next, callback) {
	const payload = req.body;
	const missingFields = [];
	const wrongFields = [];

	if (payload.email == null || payload.email.length === 0) {
		missingFields.push(req.i18n.__('_AUTH_EMAIL_LABEL'));
	} else {
		if (!utils.emailRegEx.test(payload.email)) {
			wrongFields.push(req.i18n.__('_AUTH_EMAIL_VALIDATION'));
		}
	}

	if (payload.nom == null || payload.nom.length === 0) {
		missingFields.push(req.i18n.__('_AUTH_LAST_NAME'));
	} else {
		if (!(utils.firstNameLastNameRegEx.test(payload.nom))) {
			if (payload.nom.length > utils.NAME_MAX_NB_CHAR) {
				wrongFields.push(req.i18n.__('_AUTH_LAST_NAME_TOO_LONG', utils.NAME_MAX_NB_CHAR));
			} else {
				wrongFields.push(req.i18n.__('_AUTH_LAST_NAME_CHAR_ONLY'));
			}
		}
	}

	if (payload.prenom == null || payload.prenom.length === 0) {
		missingFields.push(req.i18n.__('_AUTH_FIRST_NAME'));
	} else {
		if (!(utils.firstNameLastNameRegEx.test(payload.prenom))) {
			if (payload.prenom.length > utils.NAME_MAX_NB_CHAR) {
				wrongFields.push(req.i18n.__('_AUTH_FIRST_NAME_TOO_LONG', utils.NAME_MAX_NB_CHAR));
			} else {
				wrongFields.push(req.i18n.__('_AUTH_FIRST_NAME_CHAR_ONLY'));
			}
		}
	}

	if (payload.telephone && !utils.phoneRegex[res.locals.reorInstance].test(payload.telephone)) {
		wrongFields.push(req.i18n.__('_AUTH_PHONE_NUMBER_VALIDATION'));
	}

	if (payload.extension && !utils.extensionRegEx.test(payload.extension)) {
		wrongFields.push(req.i18n.__('_AUTH_EXTENSION_VALIDATION_NUMBER'));
	}

	if (payload.password == null || payload.password.length === 0) {
		missingFields.push(req.i18n.__('_AUTH_PASSWORD_LABEL'));
	}

	if (!utils.passwordRegEx.test(payload.password) || utils.xssPreventionRegex.test(payload.password)) {
		wrongFields.push(req.i18n.__('_AUTH_PASSWORD_LABEL'));
	}

	if (payload.lieuPratique == null || payload.lieuPratique.length === 0) {
		missingFields.push(req.i18n.__('_AUTH_PLACE_PLACEHOLDER'));
	}

	if (missingFields.length === 0 && wrongFields.length === 0) {
		return callback(null, req, res, next);
	}

	let msg = '';

	if (missingFields.length !== 0) {
		msg = req.i18n.__('_AUTH_MISSING_FIELDS') + missingFields.join(', ');
	}

	if (wrongFields.length) {
		msg += req.i18n.__('_AUTH_MISSING_FIELDS') + wrongFields.join(', ');
	}

	const error = new Error(msg);
	error.code = errorCodes.BadRequest;
	error.status = 400;

	callback(error, req, res, next);
}

/**
 * _checkCaptcha private function (validating captcha).
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {next} next Express next object.
 * @param {Function} callback Callback.
 */
function _checkCaptcha(req, res, next, callback) {
	if (utils.stringToBoolean(req.body.isCaptchaValidation)) {
		captchaValidator.validate(req.body['g-recaptcha-response'], (err, validation) => callback(err, req, res, next, validation));
	} else {
		callback(null, req, res, next, "");
	}
}

/**
 * Verifies the email and the password of the user.
 * - The password must not be part of the most common password list.
 * - The password must not contain one or many REOR keywords.
 * - The password must not contain one or many words of the email's prefix.
 * - The password must not contain one or many words of the email's domain.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object
 * @param {string} captchaValidation Captcha response (if any).
 * @param {function} callback Callback's function
 */
function _credentialsValidation(req, res, next, captchaValidation, callback) {
	const bodyPassword = req.body.password.toLowerCase();

	if (COMMON_PASSWORD.includes(bodyPassword)) {
		const error = new ReorientationError(
			errorCodes.PasswordTooCommon,
			`User's password is part of the most common password list.`,
			req.i18n.__('_AUTH_PASSWORD_TOO_COMMON_ERROR_MSG'),
			401
		);

		return callback(error, req, res, captchaValidation);
	}

	const reorKeyWords = ['reor', 'réor', 'reorientation', 'réorientation', 'redirection', 'logibec'];

	if (reorKeyWords.some(word => bodyPassword.includes(word))) {
		const error = new ReorientationError(
			errorCodes.PasswordContainsReorKeywords,
			`User's password contains one or many REOR keywords.`,
			req.i18n.__('_AUTH_PASSWORD_CONTAINS_REOR_KEYWORD_ERROR_MSG'),
			401
		);

		return callback(error, req, res, captchaValidation);
	}

	const emailPrefix = req.body.email.split('@')[0];

	if (bodyPassword.includes(emailPrefix)) {
		const error = new ReorientationError(
			errorCodes.PasswordContainsEmailPrefix,
			`User's password contains one or many words from the user's email prefix.`,
			req.i18n.__('_AUTH_PASSWORD_CONTAINS_EMAIL_PREFIX_ERROR_MSG'),
			401
		);

		return callback(error, req, res, captchaValidation);
	}

	let emailDomain = req.body.email.split('@')[1].split('.');

	emailDomain.splice(emailDomain.length - 1, 1);
	emailDomain = emailDomain.join('.');

	if (bodyPassword.includes(emailDomain)) {
		const error = new ReorientationError(
			errorCodes.PasswordContainsEmailDomain,
			`User's password contains one or many words from the user's email domain.`,
			req.i18n.__('_AUTH_PASSWORD_CONTAINS_EMAIL_DOMAIN_ERROR_MSG'),
			401
		);

		return callback(error, req, res, captchaValidation);
	}

	callback(null, req, res, next, captchaValidation);
}

/**
 * Checks if place is registrable.
 *
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {captchaValidation} result of previous function.
 * @param {Function} callback Callback.
 */
function _checkPlace(req, res, next, captchaValidation, callback) {
	placeManager.isPlaceRegistrable(req.body.lieuPratique, (err, isPlaceRegistrable) => {
		if (err) {
			return callback(err, req, res, next);
		}

		if (!isPlaceRegistrable) {
			err = new Error(`Can not register to "${req.body.lieuPratique}". Registration is disabled for this place.`);
			err.code = errorCodes.PlaceNotRegistrable;

			callback(err, req, res, next);
		} else {
			callback(null, req, res, next, true);
		}
	});
}

/**
 * Registers the user.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Boolean} isPlaceRegistrable If the place is registrable or not.
 * @param {Function} callback Callback function.
 */
function _registerUser(req, res, next, isPlaceRegistrable, callback) {
	const newUser = {
		email: req.body.email.toLowerCase(),
		nom: req.body.nom,
		prenom: req.body.prenom,
		password: bcrypt.hashSync(req.body.password, bcrypt.genSaltSync(10)),
		telephone: req.body.telephone,
		poste: req.body.poste,
		cellulaire: req.body.cellulaire,
		fax: req.body.fax,
		lieuPratique: req.body.lieuPratique
	}

	userManager.addUser(newUser, req.i18n, (err) => callback(err, req, res, next, newUser));
}

/**
 * _doneRegister private function, Handle result/error for register.
 * 
 * @param {err} error raised by previous function calls.
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {newUser} result of previous function.
 */
function _doneRegister(err, req, res, next, newUser) {
	if (!err) {
		logger.info(`[User] Registered "${newUser.email}" to the database.`);
		req.flash('info', req.i18n.__('_INFO_REGISTRATION_SUCCESS'));
	} else if (err.code === errorCodes.EmailError) {
		logger.warn(`[User] Registered "${req.body.email}" to the database, but got email error: ${err}`);
		req.flash('info', req.i18n.__('_INFO_REGISTRATION_SUCCESS'));
	} else if (err.code === errorCodes.BadRequest) {
		logger.warn(`[User] Unabled to register "${req.body.email}", error: ${err}`);
		req.flash('error', err.message);
	} else if (err.code === 'Conflict') {
		logger.warn(`[User] Unable to register "${newUser.email}", ${err}`);
		req.flash('error', req.i18n.__('_ERR_USER_IDENTIFIER_CONFLICT'));
	} else if (err.code === errorCodes.PlaceNotRegistrable) {
		logger.warn(`[User] Unabled to register "${req.body.email}", error: ${err}`);
		req.flash('error', req.i18n.__('_ERR_PLACE_NOT_REGISTRABLE'));
	} else if (err.code === errorCodes.PasswordTooCommon || err.code === errorCodes.PasswordContainsReorKeywords || err.code === errorCodes.PasswordContainsEmailPrefix || err.code === errorCodes.PasswordContainsEmailDomain) {
		logger.warn(`[User] Unabled to register "${req.body.email}", code: ${err.code}, error: ${err.message}`);
		req.flash('error', err.localizedMessage);
	} else if (err.code === 'invalidReCAPTCHA') {
		logger.warn(`[User] Unabled to register "${req.body.email}", error: ${err}`);
		req.flash('error', req.i18n.__('_ERR_OCCURRED_AT_REGISTRATION_WITH_RECAPTCHA'));
	} else {
		logger.error(`[User] Unable to register "${req.body.email}", error: ${err}`);
		req.flash('error', req.i18n.__('_ERR_AN_ERROR_OCCURRED') + ' ' + req.i18n.__('_ERR_PLEASE_TRY_AGAIN'));
	}

	res.redirect('/loginRegister');
}

/**
 * Resgister a new user.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.register = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateRegisterPayload,
		_checkCaptcha,
		_credentialsValidation,
		_checkPlace,
		_registerUser
	], _doneRegister);
};

/**
 * Checks if the place is active.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _checkIfPlaceIsActive(req, res, next, callback) {
	const clinicId = req.params.idClinic || req.body.idClinic;

	placeManager.isPlaceActive(clinicId, (err, isActive) => {
		if (err) {
			return callback(err, req, res, next);
		}

		if (!isActive) {
			callback(new ReorientationError(
				errorCodes.InactivePlace,
				'Requested place was either not found or inactive.',
				req.i18n.__('_ERR_PLACE_INACTIVE'),
				400), req, res, next);
		} else {
			callback(null, req, res, next);
		}
	});

}
exports.checkIfPlaceIsActive = _checkIfPlaceIsActive;

/**
 * Checks if the clinic is accepts pandemic cases.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _checkIfPlaceAcceptsPandemic(req, res, next, callback) {
	const clinicId = req.params.idClinic || req.body.idClinic;

	placeManager.isPlacePandemic(clinicId, (err, isPandemic) => {
		if (err) {
			return callback(err, req, res, next);
		}

		if (!isPandemic) {
			callback(new ReorientationError(
				errorCodes.UnsupportedPandemicPlace,
				'Requested place does not support pandemic cases.',
				req.i18n.__('_ERR_PLACE_UNSUPPORTED_PANDEMIC'),
				400), req, res, next);
		} else {
			callback(null, req, res, next);
		}
	});

}
exports.checkIfPlaceAcceptsPandemic = _checkIfPlaceAcceptsPandemic;

/**
 * Checks if the current user has authority over the place (clinic).
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _checkIfCurrentUserHasAuthority(req, res, next, callback) {
	const idClinic = req.params.idClinic;

	placeManager.getPlacesAndDependents(req.session.user.lieuPratique, (err, places) => {
		if (err) {
			return callback(err, req, res, next);
		}

		if (!places.some((place) => place === idClinic)) {
			err = new ReorientationError(
				errorCodes.Forbidden,
				'Forbidden access on requested place.',
				req.i18n.__('_ERR_PLACE_FORBIDDEN'),
				403
			);

			callback(err, req, res, next);
		} else {
			callback(null, req, res, next);
		}
	});
}
exports.checkIfCurrentUserHasAuthority = _checkIfCurrentUserHasAuthority;

/**
 * Sends the response back accordingly to result.
 *
 * @param {Error} err Error if there is one.
 * @param {Request} req Express request.
 * @param {Response} res Express response.
 * @param {Function} next Express middleware.
 */
function _startPage(err, req, res, next, user) {
	if (err) {
		_errorHandling(err, req, res, 'User');
	} else {
		logger.info(`[User] Updated location for user: ${user.email}`);

		res.send({ url: getStartPageUrl(user) });
	}
}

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
		logger.warn(`[${prefix}] Error: ${err.code} : ${err.message} for user: ${req.session.user.email}`);
		res.status(err.status).send({
			code: err.code,
			message: err.localizedMessage || err.message,
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		logger.error(`[${prefix}] Error: ${err.message} for user: ${req.session.user.email}`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}


/**
 * Handles requests to get direction information between two places.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.getDirection = (req, res, next) => {
	const from = req.params.sourceId === "00" ? "12" : req.params.sourceId;
	const to = req.params.destinationId;
	const destinationType = req.query.destinationType;
	const locale = req.i18n.getLocale();

	directionService.getDirection(from, to, destinationType, locale, (err, direction) => {
		if (err) {
			logger.error(`[App] Error getting direction. code="${err.code}", message="${err.message}".`);
			return res.status(500).json({
				status: 'ERROR',
				errorMessage: err.message
			});
		}

		// Format distance and duration for display
		let formatter = new Intl.NumberFormat(req.i18n.getLocale());

		const formattedDistance = req.i18n.__(
			'_MODALCLINICMAP_DISTANCE_VALUE',
			formatter.format(Math.round(direction.distance / 100) / 10)
		);

		let formattedDuration;
		const minutesDuration = direction.duration / 60;
		if (minutesDuration >= 60) {
			const hoursDuration = Math.floor(minutesDuration / 60);
			formattedDuration = req.i18n.__(
				'_MODALCLINICMAP_TIME_TO_TRAVEL_VALUE',
				`${req.i18n.__n('_MODALCLINICMAP_X_HOURS', hoursDuration)} ${req.i18n.__n('_MODALCLINICMAP_X_MINUTES', Math.round(minutesDuration - hoursDuration * 60))}`
			);
		} else {
			formattedDuration = req.i18n.__(
				'_MODALCLINICMAP_TIME_TO_TRAVEL_VALUE',
				req.i18n.__n('_MODALCLINICMAP_X_MINUTES', Math.round(minutesDuration))
			);
		}

		const result = {
			timestamp: direction.timestamp,
			sourceId: direction.sourceId,
			sourceAddress: direction.sourceAddress,
			destinationId: direction.destinationId,
			destinationAddress: direction.destinationAddress,
			destinationType: direction.destinationType,
			language: direction.language,
			copyrights: direction.copyrights,
			distance: formattedDistance,
			duration: formattedDuration
		};

		res.json(result);
	});

}

/**
 * Handles requests to get direction information between two places.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.getStaticMap = (req, res, next) => {
	const from = req.params.sourceId;
	const to = req.params.destinationId;
	const destinationType = req.query.destinationType;
	const locale = req.query.language || req.i18n.getLocale();

	directionService.getStaticMap(from, to, destinationType, locale, (err, staticMap) => {
		if (err) {
			logger.error(`[App] Error getting map. code="${err.code}", message="${err.message}".`);

			return res.status(500).json({
				status: 'ERROR',
				errorMessage: err.message
			});
		}
		res.set({ 'content-type': 'image/png' });
		res.send(staticMap.map);
	});
}

function getStartPageUrl(user) {
	switch (user.role) {
		case roleTypes.ADMIN:
		case roleTypes.GESTIONNAIREETABLISSEMENT:
			return ('/dashboard');
		case roleTypes.GESTIONNAIRECLINIC:
		case roleTypes.AGENTCLINIC:
			return (`/schedule/Specific/${user.lieuPratique}`);
		case roleTypes.PROFILSTATISTICS:
			return (`/advancedManagement`);
		default:
			return ('/select/Init');
	}
}
