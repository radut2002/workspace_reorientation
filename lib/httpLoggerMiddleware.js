const winston = require('winston');
const expressWinston = require('express-winston');
const path = require('path');

/**
 * @public
 */

module.exports = function() {
	return expressWinston.logger({
		transports: [
			new winston.transports.Console({
				json: false,
				colorize: 'all'
			}),
			new (winston.transports.File)({ filename: path.join(__dirname, '../logs/reorientation.log') })
		],
		meta: false, // optional: control whether you want to log the meta data about the request (default to true)
		msg: (req, res) => {
			if (req.headers['x-forwarded-for'] && req.headers['x-request-id']) {   //This is used to forward the origin IP to the logs
				return "[HTTP/S] {{res.statusCode}} {{req.method}} {{req.url}} {{res.responseTime}}ms request_id={{req.headers['x-request-id']}} fwd=\"{{req.headers['x-forwarded-for']}}\""; // optional: customize the default logging message. E.g. "{{res.statusCode}} {{req.method}} {{res.responseTime}}ms {{req.url}}";
			} else {
				return "[HTTP/S] {{res.statusCode}} {{req.method}} {{req.url}} {{res.responseTime}}ms";
			}
		},
		expressFormat: false, // Use the default Express/morgan request formatting. Enabling this will override any msg if true. Will only output colors with colorize set to true
		colorize: false, // Color the text and status code, using the Express/morgan color palette (text: gray, status: default green, 3XX cyan, 4XX yellow, 5XX red).
		ignoreRoute: (req, res) => { //This is used to ignore the assets and images folder
			return (req.originalUrl.startsWith('/assets') || req.originalUrl.startsWith('/images'))
		} // optional: allows to skip some log messages based on request and/or response
	});
};

