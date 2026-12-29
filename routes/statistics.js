/** Fichier de routes pour les statistiques **/
const statsManager = require('../lib/statsManager');
const searchManager = require('../lib/searchManager');
const placeManager = require('../lib/placeManager');
const placeTypes = require('../lib/placeTypes');
const roleTypes = require('../lib/roles').roleTypes;
const routes_pages = require('./pages');
const logger = require('../lib/logger');
const async = require('async');
const moment = require('moment');
const errorCodes = require('../lib/errorCodes');
const RDV_GROUPINGS = require('../lib/rdvGroupings');
const CASE_TYPES = require('../lib/caseTypes').CASE_TYPES;
const APPT_DESTINATION = require('./../lib/apptDestination').APPT_DESTINATION;
const ReorientationError = require('../lib/ReorientationError');
const { AMENDMENTS } = require('../lib/utils');
const licenseTypes = require('../lib/license').licenseTypes;


/**
 * Common function for error handling in the statistics routing file.
 *
 * @param {Error} err Error, if any were thrown during process.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {String} prefix Logger prefix message.
 */
function _errorHandling(err, req, res, prefix) {
	if (err instanceof ReorientationError) {
		logger.warn(`[${prefix}] Error: ${err.code} : ${err.message}.`);
		res.status(err.status).send({
			code: err.code,
			message: err.localizedMessage || err.message,
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		logger.error(`[${prefix}] Error: ${err.message}.`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}


/*
	getStatsBySearch route.
*/

/**
 * _validateGetStatsBySearchPayload private function, validate if we have at least one clinic, one CH and one status in the payload
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} Callback.
 */
function _validateGetStatsBySearchPayload(req, res, next, callback) {
	const payload = req.body;
	let invalidFields = [];
	let localizedInvalidFields = [];

	if (!payload) {
		invalidFields.push('request body');
		localizedInvalidFields.push(req.i18n.__('_COMMON_MISSING_REQUEST_BODY'));
	} else {
		// `appointmentDestination`
		const appointmentDestination = payload.appointmentDestination
		if (appointmentDestination == null || !Object.values(APPT_DESTINATION).includes(appointmentDestination.toString())) {
			invalidFields.push('appointmentDestination');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_APPOINTMENT_DESTINATION'));
		}

		// `places`
		if (!payload.places) {
			invalidFields.push('places');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE'));
		} else {
			// `places.chs`
			const chs = payload.places.chs;
			const chsIsAnArray = Array.isArray(chs);
			if (!chs || !chsIsAnArray || chs.length === 0) {
				invalidFields.push('places.chs');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_REFERRERS_SUB_TITLE'));
			}

			// `places.clinics`
			if (payload.appointmentDestination === APPT_DESTINATION.PARTNER_CLINICS) {
				const clinics = payload.places.clinics;
				const clinicsIsAnArray = Array.isArray(clinics);
				if (!clinics || !clinicsIsAnArray || clinics.length === 0) {
					invalidFields.push('places.clinics');
					localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_CLINICS_SUB_TITLE'));
				}
			}
		}

		// `status`
		const status = payload.status;
		const statusIsAnArray = Array.isArray(status);
		if (!status || !statusIsAnArray || payload.status.length === 0) {
			invalidFields.push('status');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_STATUSES_PANEL_TITLE'));
		}

		// `dates`
		const dates = payload.dates;
		if (!dates) {
			invalidFields.push('dates');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
		} else if (!dates.dateFrom) {
			invalidFields.push('dates.dateFrom');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_FROM'));
		} else if (!dates.dateTo) {
			invalidFields.push('dates.dateTo');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_TO'));
		} else {
			const dateFrom = moment(dates.dateFrom);
			const dateTo = moment(dates.dateTo);
			if (dateTo.isBefore(dateFrom)) {
				invalidFields.push('dates');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
			}
		}

		// `groupBy`
		if (payload.groupBy == null || !Object.values(RDV_GROUPINGS).includes(payload.groupBy.toString())) {
			invalidFields.push('groupBy');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_BTN_GROUP_BY_LABEL'));
		}

		// `caseType`
		const caseType = payload.caseType
		if (caseType == null || !Object.values(CASE_TYPES).includes(caseType.toString())) {
			invalidFields.push('caseType');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_CASE_TYPE'));
		}
	}

	if (invalidFields.length === 0) {
		callback(null, req, res, next);
	} else {
		const message = 'Invalid request. The following field(s) is(are) missing: ' + invalidFields.join(', ');
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);
		callback(error, req, res, next);
	}
}

/**
 * Ensures that the user has authority for what he's asking.
 * - GestionnaireClinic can't access external appointments stuff.
 *
 * @param {Request} req Express' request object.
 * @param {Reponse} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _validateGetStatsBySearchUserAuthority(req, res, next, callback) {
	const unauthorizedFields = [];
	const localizedUnauthorizedFields = [];

	if (req.user.role === roleTypes.GESTIONNAIRECLINIC && req.body.appointmentDestination === APPT_DESTINATION.EXTERNAL_SYSTEM) {
		unauthorizedFields.push('appointmentDestination');
		localizedUnauthorizedFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_APPOINTMENT_DESTINATION'));
	}

	if (unauthorizedFields.length === 0) {
		callback(null, req, res, next);
	} else {
		const message = `Unauthorized request field. The content of the following field(s) is unauthorized for the current user role: ${unauthorizedFields.join(', ')}.`;
		const localizedMessage = req.i18n.__n(
			'_ERR_UNAUTHORIZED_REQUEST_FIELDS',
			localizedUnauthorizedFields.length,
			localizedUnauthorizedFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.Forbidden, message, localizedMessage, 403);

		callback(error, req, res, next);
	}
}

/**
 * _getPlacesOfTypeCiusss private function, getPlaces of type ciusss, all ciusss in case of Admin
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {rootPlaceId} placeId of ciusss.
 * @param {Function} Callback.
 */
function _getPlacesOfTypeCiusss(req, res, next, rootPlaceId, callback) {
	const select = { placeId: 1, _id: 0 };
	if (req.user.role === roleTypes.ADMIN) {
		placeManager.getPlacesByTypes(placeTypes.ciusss, select, null, (error, ciusss) => {
			if (error) return callback(error, req, res, next, null);
			//extract ids
			var ids = ciusss.map(x => x.placeId);
			callback(error, req, res, next, ids);
		})
	} else {
		callback(null, req, res, next, [rootPlaceId]);
	}
}

/**
 * _getStats private function, add ciusss places to query, stats results based on params
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {ids} ciusss ids collection.
 * @param {Function} Callback.
 */
function _getStats(req, res, next, ids, callback) {
	var queryContent = req.body;
	// Add collection of ciusss ids to places.
	queryContent.places.ciusss = ids;
	searchManager.getStatsBySearch(
		queryContent.dates,
		queryContent.places,
		queryContent.status,
		queryContent.groupBy,
		queryContent.caseType,
		queryContent.appointmentDestination === APPT_DESTINATION.EXTERNAL_SYSTEM,
		req.i18n,
		req.user.institution.timezone,
		(error, result) => {
			callback(error, req, res, next, result);
		}
	);
}

/**
 * _doneGetStatsBySearch private function, stats results based on params
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {result} stats result.
 */
function _doneGetStatsBySearch(error, req, res, next, result) {
	if (error) {
		_errorHandling(error, req, res, 'Stats');
	} else {
		const body = req.body;
		logger.info(
			`[Stats] Compiled stats for: ` +
			`dateFrom="${body.dates && body.dates.dateFrom}" ` +
			`dateTo="${body.dates && body.dates.dateTo}" ` +
			`clinicIds=["${body.places && body.places.clinics && body.places.clinics.join('", "')}"] ` +
			`chIds=["${body.places && body.places.chs && body.places.chs.join('", "')}"] ` +
			`statuses=["${body.status && body.status.join('", "')}"] ` +
			`groupBy="${body.groupBy}" ` +
			`caseType="${body.caseType}" ` +
			`user="${req.user.email}" userRole="${req.user.role}"` +
			`; returning ${result.length} result(s)`
		);
		res.json(result);
	}
}

/**
 * Advanced Management page (stats)
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getStatsBySearch = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateGetStatsBySearchPayload,
		_validateGetStatsBySearchUserAuthority,
		routes_pages.getRootPlaceId,
		_getPlacesOfTypeCiusss,
		_getStats,
	], _doneGetStatsBySearch);
};


/*
	getUserStatsBySearch route.
*/

/** _validateGetUserStatsBySearchPayload private function, validate if we have at least one status in the payload
* @param {req} req Express request object.
* @param {res} res Express response object.
* @param {Function} next Express middleware.
* @param {Function} Callback.
*/
function _validateGetUserStatsBySearchPayload(req, res, next, callback) {
	let payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!payload) {
		invalidFields.push('request body');
		localizedInvalidFields.push(req.i18n.__('_COMMON_MISSING_REQUEST_BODY'));
	} else {
		// `places` - Users stats doesn't use places parameter.

		// `status`
		const status = payload.status;
		const statusIsAnArray = Array.isArray(status);
		if (!status || !statusIsAnArray || payload.status.length === 0) {
			invalidFields.push('status');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_STATUSES_PANEL_TITLE'));
		}

		// `dates`
		const dates = payload.dates;
		if (!dates) {
			invalidFields.push('dates');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
		} else if (!dates.dateFrom) {
			invalidFields.push('dates.dateFrom');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_FROM'));
		} else if (!dates.dateTo) {
			invalidFields.push('dates.dateTo');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_TO'));
		} else {
			const dateFrom = moment(dates.dateFrom);
			const dateTo = moment(dates.dateTo);
			if (dateTo.isBefore(dateFrom)) {
				invalidFields.push('dates');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
			}
		}

		// `groupBy` - Users stats doesn't use groupBy parameter.

		// `caseType`
		const caseType = payload.caseType
		if (caseType == null || !Object.values(CASE_TYPES).includes(caseType.toString())) {
			invalidFields.push('caseType');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_CASE_TYPE'));
		}

		// `appointmentDestination`
		const appointmentDestination = payload.appointmentDestination
		if (appointmentDestination == null || !Object.values(APPT_DESTINATION).includes(appointmentDestination.toString())) {
			invalidFields.push('appointmentDestination');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_APPOINTMENT_DESTINATION'));
		}
	}

	if (invalidFields.length === 0) {
		callback(null, req, res, next);
	} else {
		const message = `Invalid request. The following field(s) is(are) missing: ${invalidFields.join(', ')}`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);
		callback(error, req, res, next);
	}
}

/**
 * _getUserPlaces private function, places under user authority
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Function's callback.
 */
function _getUserPlaces(req, res, next, callback) {
	//result is a collection of placeIds, will containt clinicIds but does not really mather
	placeManager.getPlacesAndDependents(req.user.lieuPratique, (err, result) =>
		callback(err, req, res, next, result)
	);
}

/**
 * _getUserStats private function, stats results based on params and places under user authority
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {places} place ids collection, under user authority.
 */
function _getUserStats(req, res, next, places, callback) {
	searchManager.getUserStatsBySearch(
		req.body.dates,
		places,
		req.body.status,
		req.body.caseType,
		req.body.appointmentDestination === APPT_DESTINATION.EXTERNAL_SYSTEM,
		req.user.institution.timezone,
		(err, result) => callback(err, req, res, next, result)
	);
}

/**
 * _doneGetUserStatsBySearch private function, stats results based on params
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {result} user stats result.
 */
function _doneGetUserStatsBySearch(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Stats');
	} else {
		const body = req.body;
		logger.info(
			`[Stats] Compiled user stats for: ` +
			`dateFrom="${body.dates && body.dates.dateFrom}" ` +
			`dateTo="${body.dates && body.dates.dateTo}" ` +
			`statuses=["${body.status && body.status.join('", "')}"] ` +
			`user="${req.user.email}" userRole="${req.user.role} userPlaceId=${req.user.lieuPratique}"` +
			`; returning ${result.length} result(s)`
		);
		res.json(result);
	}
}

/**
 * Advanced Management page (user stats)
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getUserStatsBySearch = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateGetUserStatsBySearchPayload,
		_getUserPlaces,
		_getUserStats,
	], _doneGetUserStatsBySearch);
};

/*
	getDoctorStatsBySearch route.
*/

/** _validateGetUserStatsBySearchPayload private function, validate if we have at least one status in the payload
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} Callback.
 */
function _validateGetDoctorStatsBySearchPayload(req, res, next, callback) {
	let payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (!payload) {
		invalidFields.push('request body');
		localizedInvalidFields.push(req.i18n.__('_COMMON_MISSING_REQUEST_BODY'));
	} else {
		// `places`
		if (!payload.places) {
			invalidFields.push('places');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE'));
		} else {
			// `places.chs`
			const chs = payload.places.chs;
			const chsIsAnArray = Array.isArray(chs);
			if (!chs || !chsIsAnArray || chs.length === 0) {
				invalidFields.push('places.chs');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_REFERRERS_SUB_TITLE'));
			}
		}

		// `dates`
		const dates = payload.dates;
		if (!dates) {
			invalidFields.push('dates');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
		} else if (!dates.dateFrom) {
			invalidFields.push('dates.dateFrom');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_FROM'));
		} else if (!dates.dateTo) {
			invalidFields.push('dates.dateTo');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_TO'));
		} else {
			const dateFrom = moment(dates.dateFrom);
			const dateTo = moment(dates.dateTo);
			if (dateTo.isBefore(dateFrom)) {
				invalidFields.push('dates');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
			}
		}

		// `groupBy`
		if (payload.groupBy == null || !Object.values(RDV_GROUPINGS).includes(payload.groupBy.toString())) {
			invalidFields.push('groupBy');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_BTN_GROUP_BY_LABEL'));
		}

		// `caseType`
		const caseType = payload.caseType
		if (caseType == null || !Object.values(CASE_TYPES).includes(caseType.toString())) {
			invalidFields.push('caseType');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_CASE_TYPE'));
		}
	}

	if (invalidFields.length === 0) {
		callback(null, req, res, next);
	} else {
		const message = `Invalid request. The following field(s) is(are) missing: ${invalidFields.join(', ')}`;
		const localizedMessage = req.i18n.__n(
			'_ERR_INVALID_REQUEST_FIELDS',
			localizedInvalidFields.length,
			localizedInvalidFields.join('", "')
		);
		const error = new ReorientationError(errorCodes.BadRequest, message, localizedMessage, 400);
		callback(error, req, res, next);
	}
}

/**
 * _getDoctorStats private function, stats results based on params and places under user authority
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {ids} ciusss ids collection.
 * @param {Function} Callback.
 */
function _getDoctorStats(req, res, next, ids, callback) {
	// Add collection of ciusss ids to places.
	req.body.places.ciusss = ids;
	searchManager.getDoctorStatsBySearch(
		req.body.dates,
		req.body.places,
		req.body.groupBy,
		req.body.caseType,
		req.i18n,
		req.user.institution.timezone,
		(err, result) => callback(err, req, res, next, result)
	);
}

/**
 * _doneGetDoctorStatsBySearch private function, stats results based on params
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {result} doctor stats result.
 */
function _doneGetDoctorStatsBySearch(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Stats');
	} else {
		const body = req.body;
		logger.info(
			`[Stats] Compiled user stats for: ` +
			`dateFrom="${body.dates && body.dates.dateFrom}" ` +
			`dateTo="${body.dates && body.dates.dateTo}" ` +
			`statuses=["${body.status && body.status.join('", "')}"] ` +
			`user="${req.user.email}" userRole="${req.user.role} userPlaceId=${req.user.lieuPratique}"` +
			`; returning ${result.length} result(s)`
		);
		res.json(result);
	}
}

/**
 * Advanced Management page (doctor stats)
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getDoctorStatsBySearch = (req, res, next) => {

	async.waterfall([
		async.constant(req, res, next),
		_validateGetDoctorStatsBySearchPayload,
		routes_pages.getRootPlaceId,
		_getPlacesOfTypeCiusss,
		_getDoctorStats,
	], _doneGetDoctorStatsBySearch);
}

/*
	getStats route.
*/

/**
 * Handles call to get stats. The request is expected to have a `range` query parameter and will use current user's
 * `lieuPratique` as `placeId`.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getStats = (req, res, next) => {
	const range = req.params.range;
	// Special case for range forever with optional param total: 1
	const placeId = (range === 'forever' && req.query.total == 1) ? '00' : req.user.lieuPratique;

	statsManager.getStats(range, placeId, req.i18n, (err, stats) => {
		if (err) {
			_errorHandling(err, req, res, 'Dashboard_Stats');
		} else {
			if (range === 'forever') {	// Case of forever, we require total field only
				delete stats.stats;
				delete stats.from;
				delete stats.to;
			}

			logger.info(`[Dashboard_Stats] Successfully returned dashboard stats for range "${range}" for ${req.user.email}.`);
			res.json(stats);
		}
	});
}


/*
	getGraphStats route.
*/

/**
 * Handles call to get stats to generate a graph. The request is expected to have a `range` query parameter and will
 * use current user's `lieuPratique` as `placeId`.
 *
 * @param {Request} req
 * @param {Response} res
 * @param {Function} next
 */
exports.getGraphStats = (req, res, next) => {
	const range = req.params.range;
	const placeId = req.user.lieuPratique;

	statsManager.getGraphStats(range, placeId, req.i18n, (err, stats) => {
		if (err) {
			_errorHandling(err, req, res, 'Dashboard_Stats');
		} else {
			logger.info(`[Dashboard_Stats] Successfully returned dashboard graph stats for range "${range}" for ${req.user.email}.`);
			res.json(stats);
		}
	});
}


/*
	getAmountOfRedirections route.
*/

/**
 * Handles call to get exposed stats: amount of redirections. The request is expected to have a starting date and a `range` query parameter for a date interval and will
 * use every places.
 * @param {Request} req
 * @param {Response} res
 * @param {Function} next
 */
function getAmountOfRedirections(req, res, next) {
	const rangeRequested = req.query.range ? req.query.range : 'forever';

	statsManager.getStatsCurrentActivity(rangeRequested, req.i18n, (err, count) => {
		if (err) {
			_errorHandling(err, req, res, 'Stats');
		} else {
			logger.info(`[Stats] Successfully returned exposed stats with range: ${rangeRequested}`);
			res.json({ amountOfRedirections: count });
		}
	});
}
exports.getAmountOfRedirections = getAmountOfRedirections;


/*
	getComplaintStatsBySearch route.
*/

function _validateGetComplaintStatsBySearchPayload(req, res, next, callback) {
	const payload = req.body;
	const userLieuPratique = req.user.lieuPratique;
	const userRole = req.user.role;
	let invalidFields = [];
	let localizedInvalidFields = [];

	if (!payload) {
		invalidFields.push('request body');
		localizedInvalidFields.push(req.i18n.__('_COMMON_MISSING_REQUEST_BODY'));
	} else {
		// `appointmentDestination`
		const appointmentDestination = payload.appointmentDestination
		if (appointmentDestination == null || !Object.values(APPT_DESTINATION).includes(appointmentDestination.toString())) {
			invalidFields.push('appointmentDestination');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_APPOINTMENT_DESTINATION'));
		}

		// `places`
		if (!payload.places) {
			invalidFields.push('places');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE'));
		} else {
			// `places.chs`
			const chs = payload.places.chs;
			const chsIsAnArray = Array.isArray(chs);
			const lieuPratiqueNotOkForGestInstal = chsIsAnArray ? userRole === roleTypes.GESTIONNAIREINSTALLATION && ((chs.length > 1) || (chs.length === 1 && chs[0] !== userLieuPratique)) : false;
			if (!chs || !chsIsAnArray || chs.length === 0 || lieuPratiqueNotOkForGestInstal) {
				invalidFields.push('places.chs');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_REFERRERS_SUB_TITLE'));
			}

			// `places.clinics`
			if (payload.appointmentDestination === APPT_DESTINATION.PARTNER_CLINICS) {
				const clinics = payload.places.clinics;
				const clinicsIsAnArray = Array.isArray(clinics);
				if (!clinics || !clinicsIsAnArray || clinics.length === 0) {
					invalidFields.push('places.clinics');
					localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_CLINICS_SUB_TITLE'));
				}
			}
		}

		// `status`
		const status = payload.status;
		const statusIsAnArray = Array.isArray(status);
		if (!status || !statusIsAnArray || payload.status.length === 0) {
			invalidFields.push('status');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_STATUSES_PANEL_TITLE'));
		}

		// `dates`
		const dates = payload.dates;
		if (!dates) {
			invalidFields.push('dates');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
		} else if (!dates.dateFrom) {
			invalidFields.push('dates.dateFrom');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_FROM'));
		} else if (!dates.dateTo) {
			invalidFields.push('dates.dateTo');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_TO'));
		} else {
			const dateFrom = moment(dates.dateFrom);
			const dateTo = moment(dates.dateTo);
			if (dateTo.isBefore(dateFrom)) {
				invalidFields.push('dates');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
			}
		}

		// `groupBy` - Users stats doesn't use groupBy parameter.

		// `caseType`
		const caseType = payload.caseType
		if (caseType == null || !Object.values(CASE_TYPES).includes(caseType.toString())) {
			invalidFields.push('caseType');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_CASE_TYPE'));
		}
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

function _getComplaintStats(req, res, next, institutionIds, callback) {
	const payload = req.body;
	const isTrialMode = req.licenseType === licenseTypes.TRIAL;

	payload.places.ciusss = institutionIds;
	searchManager.getComplaintStatsBySearch(
		payload.dates,
		payload.places,
		payload.status,
		isTrialMode,
		payload.caseType,
		payload.appointmentDestination === APPT_DESTINATION.EXTERNAL_SYSTEM,
		req.i18n,
		req.user.institution.timezone,
		(err, result) => callback(err, req, res, next, result)
	);
}

/**
 * _doneGetUserStatsBySearch private function, stats results based on params
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {result} user stats result.
 */
function _doneGetComplaintStatsBySearch(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Stats');
	} else {
		let body = req.body;
		logger.info(
			`[Stats] Compiled COMPLAINT stats for: dateFrom="${body.dates && body.dates.dateFrom}" dateTo="${body.dates && body.dates.dateTo}" clinicIds=["${body.places && body.places.clinics && body.places.clinics.join('", "')}"] chIds=["${body.places && body.places.chs && body.places.chs.join('", "')}"] statuses=["${body.status && body.status.join('", "')}"] user="${req.user.email}" userRole="${req.user.role}" ; returning ${result.length} result(s)`
		);
		res.json(result);
	}
}

/**
 * Advanced Management page (complaint stats)
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getComplaintStatsBySearch = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateGetComplaintStatsBySearchPayload,
		routes_pages.getRootPlaceId,
		_getPlacesOfTypeCiusss,
		_getComplaintStats,
	], _doneGetComplaintStatsBySearch);
};


/*
	getScheduleModificationsStatsBySearch route.
*/

/**
 * Validates the payload informations.
 *
 * @param {Object} req Express request object.
 * @param {Object} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback's function.
 */
function _validateGetScheduleModificationsBySearchPayload(req, res, next, callback) {
	const payload = req.body;
	const invalidFields = [];
	const localizedInvalidFields = [];

	if (payload == null) {
		invalidFields.push('request body');
		localizedInvalidFields.push(req.i18n.__('_COMMON_MISSING_REQUEST_BODY'));
	} else {
		// Validate the `places` property.
		if (payload.places == null) {
			invalidFields.push('places');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE'));
		} else {
			const clinics = payload.places.clinics;

			if (!Array.isArray(clinics) || clinics.length === 0) {
				invalidFields.push('places.clinics');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_CLINICS_SUB_TITLE'));
			}
		}

		// Validate the `dates` property.
		if (payload.dates == null) {
			invalidFields.push('dates');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATES_PANEL_TITLE'));
		} else if (payload.dates.dateFrom == null) {
			invalidFields.push('dates.dateFrom');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_FROM'));
		} else if (payload.dates.dateTo == null) {
			invalidFields.push('dates.dateTo');
			localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_LBL_DATE_TO'));
		} else {
			const dateFrom = moment(payload.dates.dateFrom);
			const dateTo = moment(payload.dates.dateTo);

			if (dateTo.isBefore(dateFrom)) {
				invalidFields.push('dates');
				localizedInvalidFields.push(req.i18n.__('_ADVMANAGEMENT_DATE_TO_BEFORE_DATE_FROM_ERROR_MSG'));
			}
		}
	}

	callback(null, req, res, next, { invalidFields: invalidFields, localizedInvalidFields: localizedInvalidFields });
}

/**
 * Throws a ReorientationError if there are any payload errors. Skips to the next step otherwise.
 *
 * @param {Request} req Express' Request object.
 * @param {Response} res Express' Response object.
 * @param {Function} next Express' middleware.
 * @param {Array} payloadErrors Errors from the payload, if any.
 * @param {Function} callback Callback function.
 */
function _computeErrorsIfPayloadNotValid(req, res, next, payloadErrors, callback) {
	const invalidFields = payloadErrors.invalidFields;
	const localizedInvalidFields = payloadErrors.localizedInvalidFields;

	if (invalidFields.length === 0) {
		return callback(null, req, res, next);
	} else {
		callback(
			new ReorientationError(
				errorCodes.BadRequest,
				`Invalid request. The following field(s) is(are) missing: ${invalidFields.join(', ')}`,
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
 * Retrieves the appointments' stats by clinic by period.
 * 
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {function} next Express' middleware.
 * @param {[string]} ids List of all the CIUSSS' ID.
 * @param {function} callback Callback's function.
 */
function _getRdvStatsByClinicByDate(req, res, next, ids, callback) {
	const body = req.body;

	body.places.ciusss = ids;

	searchManager.getRdvStatsForDateInterval(
		body.dates,
		body.places,
		req.user.institution.timezone,
		(err, result) => callback(err, req, res, next, result)
	);
}

/**
 * Retrieves the schedule modifications statistics.
 *
 * @param {Object} req Request's Express object.
 * @param {Object} res Response's Express object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback's function.
 */
function _getScheduleModificationsStats(req, res, next, redirectionStats, callback) {
	const payload = req.body;

	searchManager.getScheduleModificationsStatsBySearch(
		payload.dates,
		payload.places,
		req.user.institution.timezone,
		(err, result) => callback(err, req, res, next, redirectionStats, result)
	);
}

/**
 * Merges the appointments' stats and the schedule modifications stats.
 * It basically adds the count (as a new field) of appointments to the object returned from the
 * schedule modifications stats.
 * 
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {function} next Express' middleware.
 * @param {[string]} ids List of all the CIUSSS' ID.
 * @param {function} callback Callback's function.
 */
function _mergeRdvAndServiceStats(req, res, next, rdvStats, serviceStats, callback) {
	serviceStats.forEach(clinic => {
		const clinicId = clinic.clinicId;
		const detailedDays = clinic.detailedDaysForClinic;

		Object.keys(detailedDays).forEach(day => {
			const numberOfRdvs = rdvStats[clinicId][day];

			detailedDays[day].numberOfRdvs = numberOfRdvs;
		});
	});

	callback(null, req, res, next, serviceStats);
}

/**
 * Sends the resulting schedule modifications stats.
 *
 * @param {Error} err Error, might be null.
 * @param {Object} req Request's Express object.
 * @param {Object} res Response's Express object.
 * @param {Function} next Express' middleware.
 * @param {Function} result Callback's function.
 */
function _doneGetScheduleModificationsStats(err, req, res, next, stats) {
	if (err) {
		_errorHandling(err, req, res, 'Stats');
	} else {
		const body = req.body;

		logger.info(`[Stats] Compiled Schedule Modifications stats for: dateFrom="${moment.tz(body.dates.dateFrom, req.user.institution.timezone).format('YYYY-MM-DD')}" dateTo="${moment.tz(body.dates.dateTo, req.user.institution.timezone).format('YYYY-MM-DD')}"  clinicIds=["${body.places.clinics.join('", "')}"] user="${req.user.email}" userRole="${req.user.role}"`);
		res.json(stats);
	}
}

/**
 * Advanced Management page (schedule modifications stats)
 *
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getScheduleModificationsStatsBySearch = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateGetScheduleModificationsBySearchPayload,
		_computeErrorsIfPayloadNotValid,
		routes_pages.getRootPlaceId,
		_getPlacesOfTypeCiusss,
		_getRdvStatsByClinicByDate,
		_getScheduleModificationsStats,
		_mergeRdvAndServiceStats
	], _doneGetScheduleModificationsStats);
};


/*
	getAppointmentsList route.
*/

/**
 * _getAppointmentsList private function, add ciusss places to query, stats results based on params
 * @param {Object} req Express request object.
 * @param {Object} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Array} ids Array of the CIUSSS' ids.
 * @param {Function} Callback.
 */
function _getAppointmentsList(req, res, next, ids, callback) {
	const queryContent = req.body;

	queryContent.places.ciusss = ids;

	searchManager.getAppointmentsList(
		queryContent.dates,
		queryContent.places,
		queryContent.status,
		queryContent.caseType,
		queryContent.appointmentDestination,
		req.user.role,
		req.i18n,
		req.user.institution.timezone,
		(error, result) => {
			callback(error, req, res, next, result);
		}
	);
}

/**
 * Sends the resulting appointments List.
 * @param {Error} err Error, might be null.
 * @param {Object} req Request's Express object.
 * @param {Object} res Response's Express object.
 * @param {Function} next Express' middleware.
 * @param {Function} result Callback's function.
 */
function _doneGetAppointmentsList(err, req, res, next, result) {
	if (err) {
		_errorHandling(err, req, res, 'Stats');
	} else {
		const body = req.body;
		logger.info(
			`[Stats] Appointments List for: dateFrom="${body.dates.dateFrom}" dateTo="${body.dates.dateTo}"  clinicIds=["${body.places.clinics.join('", "')}"] user="${req.user.email}" userRole="${req.user.role}" ; returning ${result.length} result(s)`
		);
		res.json(result);
	}
}

/**
 * Advanced Management page (appoimtemtns LIst)
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getAppointmentsList = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_validateGetStatsBySearchPayload,
		routes_pages.getRootPlaceId,
		_getPlacesOfTypeCiusss,
		_getAppointmentsList,
	], _doneGetAppointmentsList);
};
