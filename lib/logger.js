const winston = require('winston');
const path = require('path');

const logger = new (winston.Logger)({
	transports: [
		new (winston.transports.Console)({
			colorize:'all'
		}),
		new (winston.transports.File)({
			filename: path.join(__dirname, '../logs/reorientation.log'),
			maxsize: 10000000
		})
	]
});
logger.info('[App] Logging configured using Winston.');
module.exports = logger;
