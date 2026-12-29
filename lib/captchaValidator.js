var https = require('https');
var querystring = require('querystring');
var logger = require('winston');

/**
 * Validates the supplied reCAPTCHA response against Google's public reCAPTCHA API. In case of
 * success, invokes the `callback` with the validation result or with an error otherwise.
 * @param {string} recaptchaResponse Recaptcha response received from the front-end form.
 * @param {Function} callback Callback.
 */
exports.validate = function validateCaptcha(recaptchaResponse, callback) {
	// Send a post to the public reCAPTCHA API to validate the responds provided by the front-end.
	var postData = querystring.stringify({
		secret: process.env.RECAPTCHA_SECRET,
		response: recaptchaResponse
	});
	var options = {
		method: 'POST',
		host: 'www.google.com',
		path: '/recaptcha/api/siteverify',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			'Content-Length': Buffer.byteLength(postData)
		}
	};
	var validationRequest = https.request(options, function (validationResponse) {
		validationResponse.setEncoding('utf8');
		var responseBody = '';
		validationResponse.on('data', function onData(chunk) {
			responseBody += chunk;
		});
		validationResponse.on('end', function () {
			const response = JSON.parse(responseBody);
			if (response.success === true) {
				callback(null, response);
			} else {
				var err = new Error('Invalid reCAPTCHA response.');
				err.code = 'invalidReCAPTCHA';
				logger.error('[User] ' + err);
				callback(err);
			}
		})
	});
	validationRequest.on('error', function (err) {
		logger.error('[User] Error while validating reCAPTCHA response: "' + err.message + '"');
		callback(err);
	});

	validationRequest.write(postData);
	validationRequest.end();
}
