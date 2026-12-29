const logger = require('../lib/logger');
const complaintManager = require('../lib/complaintManager');


/**
 * Adds a new complaint. *DEPRECATED*
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.addComplaint = (req, res, next) => {
	const newComplaint = {
		complaintId: req.body.id,
		name: req.body.name,
		longName: req.body.longName,
		specialMessage: req.body.specialMessage,
		advice: req.body.advice,
		CIs: req.body.CIs
	};

	complaintManager.addComplaint(newComplaint, res, (err) => {
		if (err == null) {
			logger.info(`[Complaints] Added ${req.body.name} to database.`);
			res.send({response: "success"});
		} else if (err == "placeAlreadyExist") {
			logger.warn(`[Complaints] The complaint ${newComplaint.name} already exist.`);
			res.send({response: "fail", message: "Cette plainte existe déjà"});
		} else {
			logger.error('[Complaints] Database error');
			res.send({response: "fail"});
		}
	});
};
