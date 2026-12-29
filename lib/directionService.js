require('../lib/models/doctor');
require('../lib/models/place');
const async = require('async');
const logger = require('../lib/logger');
const mongoose = require('mongoose');
const Direction = mongoose.model('Direction');
const StaticMap = mongoose.model('Static_map');
const MODEL_TYPES = require('../lib/directionEnum').MODEL_TYPES;
const Place = mongoose.model('Place');
const Doctor = mongoose.model('Doctor');
const ReorientationError = require('./ReorientationError');
const errorCodes = require('./errorCodes');
const utils = require('./utils');

const MAP_SIZE_X = 640;
const MAP_SIZE_Y = 610;
const PATH_STYLE = 'weight:5|color:#1D95E0|enc:';
const STYLE = 'feature:poi|element:labels|visibility:off';

//TO DO - ONCE AVAILABLE IN PROD REPLACE BY
//const HOSPITAL_URL = 'https://bit.ly/3zNzmzQ'; //'https://www.reorlogibec.com/images/icons/GmapsIcons/marker_maps_hospital.png';
//const CLINIC_URL = 'https://bit.ly/2V1cSfR'; //'https://www.reorlogibec.com/images/icons/GmapsIcons/marker_maps_clinic.png';
const HOSPITAL_URL = 'https://bit.ly/2W47M0Y'; //https://www.reorlogibec.com/images/icons/hospital-symbol-solid-green.png';
const CLINIC_URL = 'https://bit.ly/2JOq0gj'; //'https://www.reorlogibec.com/images/icons/clinic-medical-solid-blue.png';

const MARKER_HOSPITAL = 'icon:' + HOSPITAL_URL + '|';
const MARKER_CLINIC = 'icon:' + CLINIC_URL + '|';

/**
 * Gets oringin et destination object for specified `from` and `to` places (identified by their IDs.)
* @param {string} from, ID of the origin
* @param {string} to, ID of the destination
* @param {Function} callback
 */
function _getSourceDestinationFromPlace(from, to, callback){
	Place.find({placeId: { $in: [ from, to ] }}, {placeId: 1, formattedAddress: 1}, (err, places) => {
		if (err) return callback(err);

		// Query external API for direction (using place addresses).

		if (places == null || places.length === 0) {
			return callback(new ReorientationError(
				errorCodes.NoSuchPlace,
				`Origin and destination (places having IDs "${ from }" and "${ to }") could not be found.`
			));
		}

		let origin = places.find(p => p.placeId === from);
		let destination = places.find(p => p.placeId === to);

		if (origin == null) {
			return callback(new ReorientationError(
				errorCodes.NoSuchPlace,
				`Origin (place having ID "${ from }") could not be found.`
			));
		}
		if (origin.formattedAddress == null || origin.formattedAddress === '') {
			return callback(new ReorientationError(
				errorCodes.MissingAddress,
				`Origin (place having ID "${ from }") is missing a formatted address.`
			));
		}

		if (destination == null) {
			return callback(new ReorientationError(
				errorCodes.NoSuchPlace,
				`Destination (place having ID "${ to }") could not be found.`
			));
		}
		if (destination.formattedAddress == null || destination.formattedAddress === '') {
			return callback(new ReorientationError(
				errorCodes.MissingAddress,
				`Destination (place having ID "${ to }") is missing a formatted address.`
			));
		}
		callback(null, origin, destination);
	});
}

/**
 * Gets origin object for specified `from` places (identified by its ID.)
 * @param {string} from, ID of the origin
 * @param {Function} callback
 */
function _getSourceFromPlace(from, callback){
	Place.findOne({placeId: from }, {placeId: 1, formattedAddress: 1}, (err, origin) => {
		if (err) return callback(err);

		if (origin == null) {
			return callback(new ReorientationError(
				errorCodes.NoSuchPlace,
				`Origin (place having ID "${ from }") could not be found.`
			));
		}
		if (origin.formattedAddress == null || origin.formattedAddress === '') {
			return callback(new ReorientationError(
				errorCodes.MissingAddress,
				`Origin (place having ID "${ from }") is missing a formatted address.`
			));
		}

		callback(null, origin);

	});
}

/**
 * Gets destination object for specified `to` doctors (identified by its ID.)
 * @param {string} to, ID of the origin
 * @param {Function} callback
 */
function _getDestinationFromDoctor(to, callback){
	Doctor.findOne({doctorId: parseInt(to) }, {doctorId: 1, formattedAddress: 1}, (err, destination) => {
		if (err) return callback(err);

		if (destination == null) {
			return callback(new ReorientationError(
				errorCodes.NoSuchDoctor,
				`Origin (doctor having ID "${ to }") could not be found.`
			));
		}
		if (destination.formattedAddress == null || destination.formattedAddress === '') {
			return callback(new ReorientationError(
				errorCodes.MissingAddress,
				`Origin (doctor having ID "${ to }") is missing a formatted address.`
			));
		}

		callback(null, destination);

	});
}

/**
 * Gets a "direction" object for specified `from` and `to` places (identified by their IDs.)
 *
 * Calls back with a Direction document having the following properties:
 * - `timestamp`: The time at which the information was received.
 * - `fromPlaceId`: The ID of the starting place.
 * - `fromAddress`: The formatted starting address.
 * - `toPlaceId`: The ID of the destination place.
 * - `toAddress`: The formatted destination address.
 * - `language`: The language used for the request.
 * - `copyrights`: The copyright information accompaniying the result (must be displayed).
 * - `distance`: The distance, in meter, between the origin and the destination.
 * - `duration`: The duration, in seconds, of the travel.
 * - `path`: Encoded representation of the itinerary. Can be used to display on a map.
 *
 * @param {string} from, ID of the origin
 * @param {string} to, ID of the destination
 * @param {string} destinationType, type of the destination
 * @param {string} locale, Requested language
 * @param {Function} callback
 */
function _getDirection(from, to, destinationType, locale, callback){

	if (!process.env.GMAPS_API_KEY || process.env.GMAPS_API_KEY === '') {
		return callback(new ReorientationError(
			errorCodes.MissingKey,
			`The google maps API Key is missing.`
		));
	}
	async.waterfall([
		(callback) => {
			Direction.findOne({ sourceId: from, destinationId: to, destinationType: destinationType, language: locale}, callback);
		},
		(direction, callback) => {
			if (direction != null) {
				callback(null, direction);
			} else {
				logger.info('[App] directionService: cache miss for ' + `from="${ from }", to="${ to }", destinationType="${ destinationType }", locale="${ locale }".`);
				async.waterfall([
					(callback) => {
						if (destinationType === MODEL_TYPES.PLACE)
							_getSourceDestinationFromPlace(from, to, callback);
						else {
							async.parallel([
								(callback) => {
									_getSourceFromPlace(from, callback);
								},
								(callback) => {
									_getDestinationFromDoctor(to, callback);
								},
							], (err, results) => {
								if (err) return callback(err);
								callback(null, results[0], results[1])
							});
						}
					},
					(origin, destination, callback) => {
						let url =
							'https://maps.googleapis.com/maps/api/directions/json?' +
							'origin=' + encodeURIComponent(origin.formattedAddress) +
							'&destination=' + encodeURIComponent(destination.formattedAddress) +
							'&key=' + encodeURIComponent(process.env.GMAPS_API_KEY) +
							'&language=' + locale;
						utils.httpsGet(url, (err, responseBuffer) => {

							if (err) return callback(err);

							let response;
							try {
								response = JSON.parse(responseBuffer.toString());
							}
							catch(error) {
								logger.error(
									'[App] directionService: Error while fetching direction information from ' +
									`external API (Google Maps). from="${ from }", to="${ to }", locale="${ locale }"`
								);
								return callback(new ReorientationError(
									errorCodes.ExternalError,
									'An error occured while fetching direction information from external provider. Unable to parse response.'
								));
							}

							if (response.status !== 'OK' || response.routes.length === 0) {
								logger.error(
									'[App] directionService: Error while fetching direction information from ' +
									`external API (Google Maps). from="${ from }", to="${ to }", locale="${ locale }", ` +
									`response.status="${ response.status }", ` +
									`response.error_message="${ response.error_message }".`
								);
								return callback(new ReorientationError(
									errorCodes.ExternalError,
									'An error occured while fetching direction information from external provider'
								));
							}

							const dir = {
								timestamp: new Date(),
								sourceId: from,
								sourceAddress: origin.formattedAddress,
								destinationId: to,
								destinationAddress: destination.formattedAddress,
								destinationType: destinationType,
								language: locale,
								copyrights: response.routes[0].copyrights,
								distance: response.routes[0].legs[0].distance.value,
								duration: response.routes[0].legs[0].duration.value,
								path: response.routes[0].overview_polyline.points
							};

							Direction.create(dir, callback);

						});
					}
				], callback)
			}
		},
	], callback);
}

/**
 * Gets a "static_map" object for specified `from` and `to` places (identified by their IDs.)
 *
 * Calls back with a static_map document having the following properties:
 * - `timestamp`: The time at which the information was received.
 * - `fromPlaceId`: The ID of the starting place.
 * - `toPlaceId`: The ID of the destination place.
 * - `language`: The language used for the request.
 * - `map`: Map image.
 *
 * @param {string} from, ID of the origin
 * @param {string} to, ID of the destination
 * @param {string} destinationType, type of the destination
 * @param {string} locale Requested language
 * @param {Function} callback
 */
function _getStaticMap(from, to, destinationType, locale, callback){

	if (!process.env.GMAPS_API_KEY || process.env.GMAPS_API_KEY === '') {
		return callback(new ReorientationError(
			errorCodes.MissingKey,
			`The google maps API Key is missing.`
		));
	}

	// Admin's have "00" as placeId. Hard coding it to 12 for the moment.
	from = from === "00" ? "12" : from;

	async.waterfall([
		(callback) => {
			StaticMap.findOne({sourceId: from, destinationId: to, destinationType: destinationType, language: locale}, callback);
		},
		(staticMap, callback) => {
			if (staticMap != null) {
				callback(null, staticMap);
			} else {
				async.waterfall([
					(callback) => {
						_getDirection(from, to, destinationType, locale, callback);
					},
					(direction, callback) => {
						let url =
							'https://maps.googleapis.com/maps/api/staticmap?' +
							'size=' + MAP_SIZE_X + 'x' + MAP_SIZE_Y +
							'&maptype=' + 'roadmap' +
							'&style='+ encodeURIComponent(STYLE) +
							'&markers=' + encodeURIComponent(MARKER_HOSPITAL + direction.sourceAddress) +
							'&markers=' + encodeURIComponent(MARKER_CLINIC + direction.destinationAddress) +
							'&path=' + encodeURIComponent(PATH_STYLE + direction.path) +
							'&key=' + encodeURIComponent(process.env.GMAPS_API_KEY) +
							'&language=' + locale;

						utils.httpsGet(url, (err, responseBuffer) => {
							if (err) return callback(err);

							const sMap = {
								timestamp: new Date(),
								sourceId: from,
								destinationId: to,
								destinationType: destinationType,
								language: locale,
								map: responseBuffer
							};
							StaticMap.create(sMap, callback);
						});
					}
				], callback);
			}
		}
	], callback);
}

/**
 * Delete a direction based on destination ID and destinationType(use toPlaceId or doctorId)
 *
 * @param {string} destinationId
 * @param {String} destinationType
 * @param {Function} callback
 */
function _deleteDirections(destinationId, destinationType, callback){
	Direction.deleteMany({ destinationId: destinationId , destinationType: destinationType }, callback);
}

/**
 * Delete a staticMap based on destination ID and destinationType(use toPlaceId or doctorId)
 *
 * @param {string} destinationId
 * @param {String} destinationType
 * @param {Function} callback
 */
function _deleteStaticMaps(destinationId, destinationType, callback){
	StaticMap.deleteMany({ destinationId: destinationId, destinationType: destinationType }, callback);
}

/**
 * Get place details based on address, return info for fields
 * allowed fields: address_component, adr_address, business_status, formatted_address, geometry, icon, name, photo, place_id, plus_code, type, url, utc_offset, vicinity
 * @param {string} address
 * @param {string[]} fields
 * @param {Function} callback
 */
function _getPlaceDetails(address,fields, callback){
	if (!process.env.GMAPS_API_KEY || process.env.GMAPS_API_KEY === '') {
		return callback(new ReorientationError(
			errorCodes.MissingKey,
			`The google maps API Key is missing.`
		));
	}

	let url =
	'https://maps.googleapis.com/maps/api/place/findplacefromtext/json?' +
	'input=' + encodeURIComponent(address) +
	'&inputtype=textquery' +
	'&fields=' + fields.join(',') +
	'&key=' + encodeURIComponent(process.env.GMAPS_API_KEY);

	utils.httpsGet(url, (err, responseBuffer) => {
		if (err) return callback(err);

		let response;
		try {
			response = JSON.parse(responseBuffer.toString());
		} catch (error) {
			logger.error(
				`[App] directionService: Error while fetching place details information from ` +
				`external API (Google Maps). address="${ address }"`
			);
			return callback(new ReorientationError(
				errorCodes.ExternalError,
				'An error occured while fetching place details information from external provider. Unable to parse response.'
			));
		}
		if (response.status === 'ZERO_RESULTS') {
			logger.error(
				`[App] directionService: Error while fetching place details information from ` +
				`external API (Google Maps). address="${ address }", ` +
				`response.status="${ response.status }".`
			);
			return callback(new ReorientationError(
				errorCodes.ExternalError,
				'An error occured while fetching place details information from external provider. Nothing found.'
			));
		}

		callback(null, response);
	});
}

module.exports = {

	getDirection: _getDirection,
	getStaticMap: _getStaticMap,
	deleteDirections: _deleteDirections,
	deleteStaticMaps: _deleteStaticMaps,
	getPlaceDetails: _getPlaceDetails
};
