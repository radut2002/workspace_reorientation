const logger = require('../lib/logger');
const utils = require('../lib/utils');
const scheduleManager = require('../lib/scheduleManager');
const ReorientationError = require('../lib/ReorientationError');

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
		logger.error(`[${prefix}] Error: ${err.code} : ${err.message} for clinics: ${req.params.clinicIds.split(",")}`);
		res.status(err.status).send({
			code: err.code,
			message: err.localizedMessage || err.message,
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	} else {
		logger.error(`[${prefix}] Error: ${err.message} for clinics: ${req.params.clinicIds.split(",")}`);
		res.status(500).send({
			message: req.i18n.__('_INFO_UNKNOWN_ERROR'),
			type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
		});
	}
}

/**
 * Gets the whole schedule for clinic's.
 *
 * @param {Request} req Express request
 * @param {Response} res Express response
 * @param {Function} next Express middleware
 */
exports.getScheduleByClinics = (req, res, next) => {
	const clinicIds = req.params.clinicIds.split(",");
	const previewDate = req.query.previewDate;
	const user = req.session.user;
	const nbrDays = req.query.nbrDays;
	const selectedComplaintId = req.query.selectedComplaintId;
	const useSupportPandemicClinics = utils.stringToBoolean(req.query.useSupportPandemicClinics);
	const checkForTimeslotAvailability = (req.query.checkForTimeslotAvailability) ? utils.stringToBoolean(req.query.checkForTimeslotAvailability) : false;

	scheduleManager.getScheduleByClinics(
		clinicIds,
		user,
		previewDate,
		nbrDays,
		req.i18n,
		req.user.institution.timezone,
		selectedComplaintId,
		useSupportPandemicClinics,
		checkForTimeslotAvailability,
		(err, schedule) => {
			if (err) {
				_errorHandling(err, req, res, 'Schedule-clinic');
			} else {
				res.json(schedule);
			}
		}
	);
}
