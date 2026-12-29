'use strict';

const errorCodes = require('./errorCodes');

/**
 * Reorientation error. Custom error type for Reorientation.
 * @param {String} code Error code. See `errorCodes`.
 * @param {String} message Error message.
 * @param {String} localizedMessage Localized error message (for the user).
 * @param {Number} status HTTP status code corresponding to the error (if any).
 */
function ReorientationError(code, message, localizedMessage, status) {

	if (code == null) code = errorCodes.Unspecified;
	if (message == null) message = code;
	if (localizedMessage == null) localizedMessage = message;
	if (status == null) status = 500;

	var native = Error.call(this, message || code);
	native.name = 'ReorientationError';

	Object.defineProperties(this, {
		name: {
			value: native.name,
			writable: false
		},
		stack: {
			get: () => native.stack
		},
		code: {
			value: code,
			writable: false
		},
		message: {
			get: () => native.message
		},
		localizedMessage: {
			value: localizedMessage,
			writable: false
		},
		status: {
			value: status,
			writable: false
		}
	});
}

ReorientationError.prototype = Object.create(Error.prototype);

module.exports = ReorientationError;
