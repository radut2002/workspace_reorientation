require('../lib/models/ipLocation');
const async = require('async');
const logger = require('../lib/logger');
const utils = require('./utils');
const mongoose = require('mongoose');
const IpLocation = mongoose.model('IpLocation');
const errorCodes = require('../lib/errorCodes');
const ReorientationError = require('../lib/ReorientationError');
require('dotenv').config(); //This is used to load env vars like db infos and api keys

/**
 * Gets a "ip location" object for specified `fields` all otherwise
 * @param {string} ip, to get location for
 * @param {string[]} fields, collection of fields (see `https://ipstack.com/documentation#fields` for suppported values)
 * @param {Function} callback
 */
function _getLocation(ip, fields, callback) {
	const apiKey = process.env.IPSTACK_API_KEY;

	if (!apiKey || apiKey === '') {
		return callback({
			type: errorCodes.MissingKey,
			info: 'The ipStack API Key is missing.'
		});
	}

	async.waterfall([
		(callback) => {
			//check in cache if there
			IpLocation.findOne({ ipAddress: ip }, callback);
		},
		(ipLocation, callback) => {
			if (ipLocation != null) {
				callback(null, ipLocation);
			} else {
				let url;
				if (fields.length) {
					url = `http://api.ipstack.com/${ip}?fields=${fields.join(',')}&access_key=${apiKey}`;
				} else{
					url = `http://api.ipstack.com/${ip}?access_key=${apiKey}`;
				}

				utils.httpGet(url,(err, responseBuffer) => {
					if (err) {
						callback(err);
					} else {
						const response = JSON.parse(responseBuffer.toString());
						if (response.error){
							callback(response.error);
						} else {
							//cache response
							const ipLocation = {
								timestamp: new Date(),
								ipAddress: ip,
								continent_code: response.continent_code,
								country_code: response.country_code,
								region_code: response.region_code
							};

							IpLocation.create(ipLocation, callback);
						}
					}
				});
			}
		}
	], callback);
}

module.exports = {
	getLocation: _getLocation
};
