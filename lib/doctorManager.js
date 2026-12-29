require('../lib/models/doctor');
const async = require('async');
const mongoose = require('mongoose');
const Doctor = mongoose.model('Doctor');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const utilsSearch = require('../lib/utilsSearch');

/**
 * Get (true|false) check if a doctor already exist  identified by its `hospitalIds` and name.
 *
 * Calls back with an error if the doctor can not be found.
 *
 * @param {String} name
 * @param {[String]} hospitalIds
 * @param {callback} callback
 */
function doesDoctorExist(name, hospitalIds, callback){
	let match = {};
	// for admin hospitalIds collection is empty
	if (hospitalIds.length){
		match.hospitalIds = {$in: hospitalIds};
	}
	if (name) {
		match.name = {$eq: name};
	}
	let query = Doctor.findOne(match);

	query.lean().exec((error, doctor) => {
		if (error){
			callback(error);
		} else {
			callback(null, doctor != null);
		}
	});
}
module.exports.doesDoctorExist = doesDoctorExist;

/**
 * Gets a doctor collection identified by its `hospitalIds`.
 * Calls back with an error if the doctor can not be found.
 *
 * @param {String} [search] _Optional_ Character to make a search by name.
 * @param {String[]} [hospitalIds] _Optional_ List of hospital's ID.
 * @param {Object} [select]  _Optional_ Fields to select.
 * @param {Object} [sort] _Optional_ Sort On Fields.
 * @param {Function} callback Callback's function.
 */
function getDoctors(search, hospitalIds, select, sort, callback) {
	const LIMIT = 5;
	async.waterfall([
		(callback)=> {
			let match = {};
			// for admin hospitalIds collection is empty
			if (hospitalIds.length) {
				match.hospitalIds = {$in: hospitalIds};
			}
			if (search) {
				match.active = {$eq: true};
			}
			let query = Doctor.find(match);

			//see models/doctor.js for definition of «byName»
			if (search) {
				query.byName(search);
			}

			if (select) {
				query.select(select);
			}

			if (sort) {
				query.sort(sort);
			}

			//in case of search, limit to n items at a time
			if (search){
				query.limit(LIMIT);
			}

			query.lean().exec(callback);
		},
		(doctors, callback) => {
			if (doctors.length) {
				callback(null, doctors);
			} else if (!doctors.length && search) {
				//nothing found, get all doctors and do a levenshtein on it
				let match = {};
				// for admin hospitalIds collection is empty
				if (hospitalIds.length){
					match.hospitalIds = {$in: hospitalIds};
					match.active = {$eq: true};
				}
				let query = Doctor.find(match);

				if (select) {
					query.select(select);
				}

				if (sort) {
					query.sort(sort);
				}

				query.lean().exec((error, doctors) => {
					if (error) {
						callback(error)
					} else {
						//filter results for best candidates
						utilsSearch.filterForCandidates(search, doctors,['name'], LIMIT, callback);
					}
				});
			} else {
				callback(null, doctors);
			}
		}
	], callback)
}
module.exports.getDoctors = getDoctors;

/**
 * Gets a doctor document identified by its `doctorId`.
 *
 * Calls back with an error if the doctor can not be found.
 *
 * @param {Number} doctorId
 * @param {Object} select  Fields to select.
 * @param {Object} i18n Translater instance.
 * @param {callbackFunction} callback
 */
function getDoctorById(doctorId, select, i18n, callback) {
	const query = Doctor.findOne({
		doctorId: doctorId
	});

	if (select) {
		query.select(select);
	}

	query.lean().exec((err, result) => {
		if (err) return callback(err);

		if (result == null) {
			// No result
			callback(new ReorientationError(
				errorCodes.NoSuchDoctor,
				`Can not find a doctor with specified doctorId,'${doctorId}'.`,
				i18n.__('_ERR_DOCTOR_NOT_FOUND').replace('%s', doctorId),
				404
			));
		} else {
			callback(null, result);
		}
	});
}
module.exports.getDoctorById = getDoctorById;

/**
 * Updates fields with values for the place.
 *
 * @param {String} doctorId ID of the doctor that will be updated.
 * @param {Dictionnary} updates Contains the fields/values that will be updated.
 * @param {callbackFunction} callback Callback function.
 */
function updateBasicInfos(doctorId, updates, callback) {
	Doctor.updateOne(
		{
			doctorId: parseInt(doctorId),
		},
		{
			$set: updates
		}, callback
	);
}
module.exports.updateBasicInfos = updateBasicInfos;

/**
 * Add collection of doctors in DB.
 *
 * @param {Object} doctors collection of doctors to insert.
 * @param {Object} i18n Localized labels object.
 * @param {callbackFunction} callback Callback function.
 */
function addDoctor(payload, i18n, callback) {
	const doctor = new Doctor({
		doctorId: payload.doctorId,
		name: payload.name,
		address: payload.address,
		formattedAddress: payload.formattedAddress,
		phone: payload.phone,
		active: payload.active,
		hospitalIds: payload.hospitalIds,
		location: payload.location
	});

	doctor.save((err, result) => {
		if (err) {
			if (err.code === 11000 && err.keyPattern.hasOwnProperty('doctorId')) {
				callback(new ReorientationError(
					errorCodes.DuplicatedKey,
					`There is already a document with the unique value '${payload.doctorId}' for the field "doctorId".`,
					i18n.__('_ERR_DOCTOR_DUPLICATED_KEY', payload.doctorId),
					409
				));
			} else {
				callback(err);
			}
		} else {
			// do not expose DB _id.
			delete result._id;
			delete result.__v;

			callback(null, result);
		}
	});
}
module.exports.addDoctor = addDoctor;

/**
 * Add collection of doctors in DB.
 *
 * @param {Object[]} doctors collection of doctors to insert.
 * @param {Object} i18n Localized labels object.
 * @param {callbackFunction} callback Callback function.
 */
function addDoctors(doctors, i18n, callback) {
	Doctor.insertMany(
		doctors,
		(err, docs) => {
			if (err) {
				if (err.code === 11000 && err.errmsg.includes('doctorId')) {
					let doctorId = err.op.doctorId;
					callback(new ReorientationError(
						errorCodes.DuplicatedKey,
						`There is already a document with the unique value '${doctorId}' for the field "doctorId".`,
						i18n.__('_ERR_DOCTOR_DUPLICATED_KEY', doctorId),
						409
					));
				} else {
					callback(err);
				}
			} else {
				callback(null, docs);
			}
		}
	);
}
module.exports.addDoctors = addDoctors;

/**
 * Gets the next available doctor ID.
 * The next available doctor ID is computed by retrieving the higher doctor ID and adding 1 to it.
 *
 * @param {Function} callback Callback's function.
 * @returns {Integer} The next available doctor ID.
 */
function getNextDoctorId(callback) {
	Doctor.findOne().sort({ doctorId: -1 }).exec((err, doctor) => {
		if (err) {
			callback(err);
		} else {
			callback(null, doctor ? doctor.doctorId + 1 : 1);
		}
	});
}
module.exports.getNextDoctorId = getNextDoctorId;
