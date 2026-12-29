'use strict';

const async = require('async');
const moment = require('moment');
require('../lib/db');
const Place = require('mongoose').model('Place');

/** Array of temporary created places. */
var createdPlaces = [];

/** Hash of created temporary places (keyed by type). */
var createdPlaceMap = {};

/**
 * Deletes all the created temporary places from the database.
 * @param {Function} callback
 */
exports.cleanup = function cleanup(callback) {

	if (createdPlaces.length === 0) return callback();

	Place.deleteMany({
		placeId: { $in: createdPlaces.map(p => p.placeId) }
	}, (err, affected) => {

		if (err) return callback(err);

		console.log('Cleaned up ' + affected.n + ' place(s)');
		createdPlaces = [];
		createdPlaceMap = {};
		callback();

	});

}

/**
 * Gets or creates a temporary place having the specified `placeType`.
 * @param {string} placeType Desired place type for temporary place.
 * @param {Function} callback
 */
function getOrCreatePlace(placeType, callback) {
	if (placeType in createdPlaceMap) {
		callback(null, createdPlaceMap[placeType]);
	} else {
		createPlace(placeType, callback);
	}
}
exports.getOrCreatePlace = getOrCreatePlace;

/**
 * Gets or create a temporary place have the specified `placeType` and the specified properties.
 * **Note**: Watch out for side effects, if a temporary place of the specified type had already been created, it will
 * be modified after calling this function.
 * @param {string} placeType Place type.
 * @param {Object} properties An hash of properties to set on the place.
 * @param {Function} callback Callback.
 */
exports.updateOrCreatePlace = function updateOrCreatePlace(placeType, properties, callback) {

	var placeId;

	async.waterfall([
		function getOrCreate(callback) {

			getOrCreatePlace(placeType, callback);

		}, function updatePlace(place, callback) {

			placeId = place.placeId;
			Place.updateOne({ placeId: placeId }, { $set: properties }, callback);

		}, function getUpdatedPlace(affected, callback) {

			Place.findOne({ placeId: placeId }, callback);

		}
	], callback);

}

/**
 * Deletes the temporary place of the specified type if one was created. Does nothing otherwise.
 * @param {string} placeType Place type of the temporary place to delete.
 * @param {Function} callback Callback.
 */
function deletePlace(placeType, callback) {
	if (!(placeType in createdPlaceMap)) return callback();

	var placeId = createdPlaceMap[placeType].placeId;
	delete createdPlaceMap[placeType];

	Place.deleteOne({ placeId: placeId }, callback);
}
exports.deletePlace = deletePlace;

/**
 * Creates a temporary place of the specified `placeType`.
 * @param {string} placeType Desired place type for temporary place.
 * @param {Function} callback
 */
function createPlace(placeType, callback) {

	new Place({
		placeId: '_' + moment().valueOf().toString(),
		name: 'Test ' + placeType,
		description: 'Test ' + placeType + ' (desc.)',
		placeType: placeType,
		pathologies: 'all',
		hours: {
			sun: { open: 480, close: 960 },
			sat: { open: 480, close: 960 },
			mon: { open: 480, close: 1320 },
			tue: { open: 480, close: 1320 },
			wed: { open: 480, close: 1320 },
			thu: { open: 480, close: 1320 },
			fri: { open: 480, close: 1320 }
		},
		holidays: [],
		punctualClosures: [],
		childPlaces: [],
		parentPlaces: [],
		registrable: true,
		active: true,
		licenseType: "full"
	}).save((err, place) => {

		if (err) return callback(err);

		createdPlaces.push(place);
		createdPlaceMap[placeType] = place;
		callback(null, place);

	});

}
