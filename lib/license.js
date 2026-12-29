const placeManager = require('./placeManager');
const ReorientationError = require('./ReorientationError');
const errorCodes = require('./errorCodes');
const logger = require('../lib/logger');
const async = require('async');

/**
 * Constants for the different license types.
 */
const licenseTypes = {
	/** full access to medical algo. */
	FULL: 'full',

	/** limited access to medical algo */
	TRIAL: 'trial'
};
module.exports.licenseTypes = licenseTypes;

/**
 * getRootPlaceId function, placeID of root based on hierarchy of places
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} Callback.
 */
function _getRootPlaceId(req, res, next, callback) {
	const userLieuPratique = req.user.lieuPratique === "00" ? "12" : req.user.lieuPratique;

	placeManager.getRootPlaceId(userLieuPratique, (error, rootPlaceId) => {
		callback(error, req, res, next, rootPlaceId);
	});
}

/**
 * _getPlacesById function, place based on it's Id
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {String} placeId
 * @param {Function} Callback.
 */
function _getPlaceById(req, res, next, placeId, callback){
	//Only PlaceId and licenseType, avoid heavy payload
	const select = { placeId: 1, licenseType: 1, _id: 0 };

	placeManager.getPlaceById(placeId, select, req.i18n, (error, place) => {
		callback(error, req, res, next, place);
	});
}

/**
 * _computeResult function, inject licenseType in req based on result from previous call
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Object} place
 * @param {Function} Callback.
 */
function _computeResult(err, req, res, next, place) {
	if (err) {
		if (err instanceof ReorientationError) {
			next(err);
		} else {
			const error = new ReorientationError(
				err.code,
				err.message,
				null,
				500
			);

			next(error);
		}
	} else {
		if ( place.licenseType == null || ( place.licenseType !== licenseTypes.FULL && place.licenseType !== licenseTypes.TRIAL ) ) {
			const error = new ReorientationError(
				errorCodes.NoLicenseSet,
				'Missing license type for the specified place',
				null,
				400
			);

			logger.error('[Authorization] Missing license type for the place (ID) : ' + place.placeId);

			next(error);
		} else {
			req.licenseType =  place.licenseType;
			res.locals.licenseType =  place.licenseType;

			next();
		}
	}
}

/**
 * Injects the license type in `req` and `res.locals`.
 * @param {req} req Express request object.
 * @param {res} res Express request object.
 * @param {next} next Express request object.
 */
module.exports.licenseValidation = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		_getRootPlaceId,
		_getPlaceById,
	], _computeResult);
}
