const logger = require('../lib/logger');
const utils = require('./utils');
const errorCodes = require('../lib/errorCodes');
const ReorientationError = require('../lib/ReorientationError');
/**
 * Get foss report (json) based on url *
 * @param {string} url
 * @param {string} version
 * @param {Object} i18n Localized messages object.
 * @param {Function} callback
 */
function _getReport(url, version, i18n, callback) {
	utils.httpsGet(url,(err, responseBuffer) => {
		if (err) {
			callback(err, null);
		} else if (utils.isJson(responseBuffer)) {
			callback(null, JSON.parse(responseBuffer))
		} else if (responseBuffer.includes("OutOfRangeInput")) {
			return callback(new ReorientationError(
				errorCodes.WrongReportPath,
				`Wrong path for report having version "${version}".`,
				i18n.__('_ERR_FOSS_REPORT_WRONG_PATH', version),
				409
			));
		} else if (responseBuffer.includes("BlobNotFound")) {
			return callback(new ReorientationError(
				errorCodes.NoSuchReport,
				`Could not find report having version "${version}".`,
				i18n.__('_ERR_FOSS_REPORT_NOT_FOUND', version),
				404
			));
		} else {
			return callback(new ReorientationError(
				errorCodes.WrongReportFormat,
				`Report having version "${version}" is not in JSON format.`,
				i18n.__('_ERR_FOSS_REPORT_WRONG_FORMAT', version),
				422
			));
		}
	});
}

module.exports = {
	getReport: _getReport
};
