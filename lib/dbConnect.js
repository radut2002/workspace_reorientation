const mongoose = require('mongoose');
const logger = require('../lib/logger');

////////////////////////////////////////////////////////////////////
let dbUsername = process.env.DB_USER;
let dbPassword = process.env.DB_PASSWORD;
let dbAddress = process.env.DB_URI;
let dbScheme = process.env.DB_SCHEME;
let options = {
	useNewUrlParser: true,
	useCreateIndex: true,
	useFindAndModify: false,
	poolSize: 3,
	useUnifiedTopology: true
};
////////////////////////////////////////////////////////////////////

// Connect to mongoLab db
function connect() {
	if (!dbScheme || dbScheme === '') {
		dbScheme = 'mongodb';
	}
	let url = dbScheme + '://' + dbUsername + ':' + dbPassword + dbAddress;
	mongoose.connect(url, options);
}
module.exports.connect = connect;

function registerEventListeners() {
	mongoose.connection.on('error', function (error) {
		logger.error("[App] Mongodb error " + error);
	});

	mongoose.connection.on('connected', function () {
		logger.info('[App] Mongodb is connected.');
	});

	mongoose.connection.on('disconnecting', function () {
		logger.info('[App] Mongodb is disconnecting.');
	});

	mongoose.connection.on('disconnected', function () {
		logger.info('[App] Mongodb is disconnected.');
	});

	mongoose.connection.on('timeout', function (error) {
		logger.error("[App] Mongodb timeout " + error);
	});

	mongoose.connection.on('reconnected', function () {
		logger.info('[App] Mongodb is reconnected.');
	});

	mongoose.connection.on('close', function () {
		logger.info('[App] mongodb connection closed.');
	});
}
module.exports.registerEventListeners = registerEventListeners;

function disconnect() {
	mongoose.disconnect();
}
module.exports.disconnect = disconnect;

//do listeners registration
registerEventListeners();
