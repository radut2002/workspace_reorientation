'use strict';

const sinon = require('sinon');
const logger = require('../lib/logger');
const expressWinston = require('express-winston');

/**
 * Stubs the logger functions, effectively shutting them down.
 */
function stubLoggers() {
	// `log` is the only function that need to be stubbed, because all other
	// "leveled functions" (from `silly` to `error`) internally uses `log`.
	sinon.stub(logger, 'log');
	sinon.stub(expressWinston, 'logger').returns(function(req, res, next) { next(); });
}

/**
 * Resets registered call on stubbed logger functions.
 */
function resetLoggers() {
	logger.log.reset();
	expressWinston.logger.reset();
}

/**
 * Restores the logger functions to their original behaviors.
 */
function restoreLoggers() {
	logger.log.restore();
	expressWinston.logger.restore();
}

module.exports = {
	stub: stubLoggers,
	reset: resetLoggers,
	restore: restoreLoggers
};