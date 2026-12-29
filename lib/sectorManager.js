require('../lib/models/sector');
const mongoose = require('mongoose');
const Sector = mongoose.model('Sector');
const async = require('async');
const ReorientationError = require('./ReorientationError');
const errorCodes = require('./errorCodes');

/**
 * Gets a sector document identified by its `sectorId`.
 *
 * Calls back with an error if the sector can not be found.
 *
 * @param {Number} sectorId
 * @param {Object} select  Fields to select.
 * @param {Object} i18n Translater instance.
 * @param {callbackFunction} callback
 */
function getSectorById(sectorId, select, i18n, callback) {
	const query = Sector.findOne({
		sectorId: sectorId
	});

	select = Object.assign({}, select, { _id: 0 });
	if (select) {
		query.select(select);
	}

	query.lean().exec((err, result) => {
		if (err) return callback(err);

		if (result == null) {
			// No result
			callback(new ReorientationError(
				errorCodes.NoSuchSector,
				`Can not find a sector with specified sectorId,'${sectorId}'.`,
				i18n.__('_ERR_SECTOR_NOT_FOUND').replace('%s', sectorId),
				404
			));
		} else {
			//some cleanup
			if (result && result.language && result.language.fr) delete result.language.fr._id;
			if (result && result.language && result.language.en) delete result.language.en._id;
			callback(null, result);
		}
	});
}
module.exports.getSectorById = getSectorById;

/**
 * Gets an array of sectors identified by their `sectorId`s.
 * 
 * @param {String[]} sectorIds List of sector IDs
 * @param {Object} [select] Fields to select
 * @param {Object} [sort] Sort On Fields.
 * @param {Function} callback Callback's function.
 */
function getSectorsById(sectorIds, select, sort, callback) {
	const query = Sector.find({
		sectorId: { $in: sectorIds }
	});

	if (select) {
		query.select(select);
	}

	if (sort) {
		query.sort(sort);
	}

	query.lean().exec(callback);
}
module.exports.getSectorsById = getSectorsById;

/**
 * Gets a sector collection identified by its `sectorIds`.
 *
 * @param {[Number]} sectorIds collection of sector IDs.
 * @param {Function} callback Callback function.
 */
function getSectorsWithClinics(sectorIds, isPandemicModeActive, callback) {
	Sector.aggregate([
		{
			$match: {
				sectorId: { $in: sectorIds }
			}
		},
		{
			$lookup: {
				from: "places",
				localField: "clinicIds",
				foreignField: "placeId",
				as: "clinics"
			}
		},
		{
			$unwind: {
				path: '$clinics',
				preserveNullAndEmptyArrays: true
			}
		},
		{
			$addFields: {
				"sort": {
					"$indexOfArray": ["$clinicIds", "$clinics.placeId"]
				}
			}
		},
		{ $sort: { "placeId": 1, "sort": 1 } },
		{
			$group: {
				_id: "$_id",
				sectorId: { "$first": "$sectorId" },
				supportPandemic: { "$first": "$supportPandemic" },
				language: { "$first": "$language" },
				clinics: { "$push": "$clinics" }
			}
		},
		{
			$project: {
				_id: 0,
				sectorId: 1,
				supportPandemic: 1,
				language: 1,
				'clinics.placeId': 1,
				'clinics.active': 1,
				'clinics.name': 1,
				'clinics.description': 1,
				'clinics.ownPatientOnly': 1,
				'clinics.sisterClinicType': 1,
				'clinics.supportPandemic': 1,
				'clinics.home': 1,
				'clinics.appointmentType': 1
			}
		},
		{
			$project: {
				sectorId: 1,
				supportPandemic: 1,
				language: 1,
				"clinics": {
					$filter: {
						input: "$clinics",
						as: "item",
						cond: { $eq: ["$$item.active", true] }
					}
				}
			}
		}
	]).exec((err, sectors) => {
		if (err) {
			callback(err);
		} else {
			if (!isPandemicModeActive) {
				sectors = sectors.filter(sector => !sector.supportPandemic);
			}

			sectors.sort((a, b) => {
				return sectorIds.indexOf(a.sectorId) - sectorIds.indexOf(b.sectorId);
			});

			callback(null, sectors);
		}
	});
}
module.exports.getSectorsWithClinics = getSectorsWithClinics;

/**
 * Update a sector identified by its `sectorId`.
 *
 * @param {Number} sectorId ID of sector.
 * @param {Object} update to apply.
 * @param {Object} i18n Translation object.
 * @param {Function} callback Callback function.
 */
function updateSector(sectorId, update, i18n, callback) {
	if (isNaN(sectorId)) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`The given sector is not a number.`,
			i18n.__n('_ERR_INVALID_REQUEST_FIELDS', 1, 'sectorId'),
			400
		));
	}
	Sector.findOneAndUpdate(
		{ sectorId: sectorId },
		{ $set: update },
		{ new: true }
	).lean().exec((err, result) => {
		if (err) {
			callback(err);
		} else {
			//some cleanup
			delete result._id;
			if (result && result.language && result.language.fr) delete result.language.fr._id;
			if (result && result.language && result.language.en) delete result.language.en._id;
			callback(null, result);
		}
	})
}
module.exports.updateSector = updateSector;


/**
 * Updates the `clinicIds` field of a sector with the new given order.
 * To this new order is added the inactive clinics of the sector.
 *
 * @param {Number} sectorId The ID of the sector to update.
 * @param {Array<String>} newClinicIdsOrder The new position of the clinic ID.
 * @param {Object} i18n Translation object.
 * @param {Function} callback Callback function.
 */
module.exports.updateSectorClinicIdsOrder = (sectorId, newClinicIdsOrder, i18n, callback) => {
	if (isNaN(sectorId)) {
		const error = new ReorientationError(
			errorCodes.InvalidParameter,
			`The given sector is not a number.`,
			i18n.__n('_ERR_INVALID_REQUEST_FIELDS', 1, 'sectorId'),
			400
		);

		return callback(error, null);
	}

	if (!Array.isArray(newClinicIdsOrder)) {
		const error = new ReorientationError(
			errorCodes.InvalidParameter,
			`The new clinic IDs order is not an array.`,
			i18n.__n('_ERR_INVALID_REQUEST_FIELDS', 1, 'newClinicIdsOrder'),
			400
		);

		return callback(error, null);
	}

	async.waterfall([
		(callback) => Sector.findOne({ sectorId: sectorId }, { _id: 0, clinicIds: 1 }, callback),
		(sector, callback) => {
			if (!sector) {
				const error = new ReorientationError(
					errorCodes.NoSuchSector,
					`Sector not found.`,
					i18n.__('_ERR_SECTOR_NOT_FOUND').replace('%s', sectorId),
					404
				);

				return callback(error);
			}

			sector.clinicIds.forEach(clinicId => {
				if (!newClinicIdsOrder.includes(clinicId)) {
					newClinicIdsOrder.push(clinicId);
				}
			});

			callback();
		},
		(callback) => Sector.findOneAndUpdate(
			{ sectorId: sectorId },
			{ clinicIds: newClinicIdsOrder },
			{ new: true },
			callback
		)
	], (err, updatedSector) => {
		if (err) {
			return callback(err, null);
		}

		callback(null, updatedSector);
	});
}

/**
 * Adds a sector to the DB.
 *
 * @param {Object} payload The fields and values of the new sector.
 * @param {Object} i18n Localized labels object.
 * @param {Function} callback Callback function.
 */
function addSector(payload, i18n, callback) {
	const sector = new Sector({
		sectorId: payload.sectorId,
		language: payload.language
	});

	sector.save((err, sector) => {
		if (err) {
			//customize error in case of duplicated key (case placeId and name)
			if (err.code === 11000 && err.keyPattern.hasOwnProperty('sectorId')) {
				callback(new ReorientationError(
					errorCodes.DuplicatedKey,
					`There is already a document with the unique value '${payload.sectorId}' for the field "sectorId".`,
					i18n.__('_ERR_SECTOR_DUPLICATED_KEY', payload.sectorId),
					409
				));
			} else {
				callback(err);
			}
		} else {
			callback(null, sector);
		}
	});
}
module.exports.addSector = addSector;

/**
 * Gets the next available sector ID.
 * The next available sector ID is computed by retrieving the higher sector ID and adding 1 to it.
 *
 * @param {Function} callback Callback's function.
 * @returns {Integer} The next available sector ID.
 */
function getNextSectorId(callback) {
	Sector.findOne().sort({ sectorId: -1 }).exec((err, sector) => {
		if (err) {
			callback(err);
		} else {
			callback(null, sector ? sector.sectorId + 1 : 1);
		}
	});
}
module.exports.getNextSectorId = getNextSectorId;
