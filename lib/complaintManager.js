const mongoose = require('mongoose');
const Complaint = mongoose.model('Complaint');
const errorCodes = require('./errorCodes');
const ReorientationError = require('./ReorientationError');

/**
 * Gets a complaint document identified by its `complaintId`.
 *
 * Calls back with an error if no complaint matches the specified ID.
 *
 * @param {number} complaintId ID of the complaint to retrieve.
 * @param {object} select Fields to select. Optional.
 * @param {Function} callback
 */
function getComplaintById(complaintId, select, callback) {
	let query = Complaint.findOne({ complaintId: complaintId });

	if (select) {
		query.select(select);
	}

	query.lean().exec((err, complaint) => {
		if (err || complaint == null) {
			return callback(err || new ReorientationError(
				errorCodes.NoSuchComplaint,
				`Could not find complaint having ID "${ complaintId }".`,
				null,
				404
			));
		}
		callback(null, complaint);
	});
}
module.exports.getComplaintById = getComplaintById;

/**
 * Gets all complaint documents from the database.
 *
 * @param match Optional criteria object passed to mongoose.
 * @param select Optional property selector passed to mongoose.
 * @param sort Optional sorting option passed to mongoose.
 * @param callback
 */
function getComplaints(match, select, sort, callback) {
	let query = Complaint.find(match);

	if (select) {
		query.select(select);
	}
	if (sort) {
		query.sort(sort);
	}

	query.lean().exec(callback);
}
module.exports.getComplaints = getComplaints;

function addComplaint(newComplaint, res, callback) {
    Complaint.countDocuments({}, function(err, count)
    {
        //var complaintId = (parseInt(count)+1);
        if (newComplaint.CIs[0] === ""){
            newComplaint.CIs[0] = "Aucune contre-indication";
        }

        new Complaint(
        {
            name: newComplaint.name,
            complaintId: newComplaint.complaintId,
            longName: newComplaint.longName,
            specialMessage: newComplaint.specialMessage,
            advice: newComplaint.advicePath,
            CIs: newComplaint.CIs

        }).save(function(err) {
            if (!err) {
                callback(null);
            }
            else {
                if (err.code === 11000){
                    var error = 'complaintAlreadyExist'
                }
                callback(error);
            }
        });
    });
}
module.exports.addComplaint = addComplaint;

/**
 * Gets an array of `{ complaintId, name }` objects for each complaint document found in the database. The name is
 * loccalized according to the specified `locale`.
 *
 * @param {String} locale Language used to localize the complaint names.
 * @param {Function} callback
 */
function getLocalizedComplaints(locale, callback) {
	Complaint.find({}, null, {sort: { complaintId : 1 }},(err, complaints) => {
		if (err) return callback(err);

		let localizedComplaints = [];
		for (let i = 0; i < complaints.length; i++) {
			let complaint = complaints[i];
			let language = complaint.language.get(locale);
			if (language) {
				localizedComplaints.push({
					complaintId: complaint.complaintId,
					exclusionBlocs: complaint.exclusionBlocs,
					name: language.name,
					longName: language.longName,
					shortName: language.shortName,
					specialMessage: language.specialMessage,
					CIs: language.CIs
				});
			}
		}

		callback(null, localizedComplaints);
	});
}
module.exports.getLocalizedComplaints = getLocalizedComplaints;

/**
 * Gets an array of `{ complaintId, name }` objects for each complaint document found in the database. The name is
 * loccalized according to the specified `locale`.
 *
 * @param {String} locale Language used to localize the complaint names.
 * @param {Function} callback
 */
function getLocalizedComplaintNames(locale, callback) {
	Complaint.find({}, null, {sort: { complaintId : 1 }}, (err, complaints) => {
		if (err) return callback(err);

		let localizedComplaints = [];
		for (let i = 0; i < complaints.length; i++) {
			let complaint = complaints[i];
			let language = complaint.language.get(locale);
			if (language) {
				localizedComplaints.push({
					complaintId: complaint.complaintId,
					name: language.name
				});
			}
		}

		callback(null, localizedComplaints);
	});
}
module.exports.getLocalizedComplaintNames = getLocalizedComplaintNames;

/**
 * Gets an array of `{ complaintId, name }` objects for each complaint document found in the database. The selected
 * name is the "shortName", if any, or the "name" otherwise. The name is loccalized according to the specified
 * `locale`.
 *
 * @param {String} locale Language used to localize the complaint names.
 * @param {Function} callback
 */
function getLocalizedComplaintShortNames(locale, callback) {
	Complaint.find({}, null, {sort: { complaintId : 1 }}, (err, complaints) => {
		if (err) return callback(err);

		let localizedComplaints = [];
		for (let i = 0; i < complaints.length; i++) {
			let complaint = complaints[i];
			let language = complaint.language.get(locale);
			//Insert complaint only if language is present
			if (language) {
				localizedComplaints.push({
					complaintId: complaint.complaintId,
					name: language.shortName || language.name
				});
			}
		}
		callback(null, localizedComplaints);
	});
}
module.exports.getLocalizedComplaintShortNames = getLocalizedComplaintShortNames;

/**
 * Generates a localized version of the specified complaint document.
 *
 * Returns a new object where globalized properties found in the `language` map of `complaint` are replicated at the
 * root of the object using the specified `locale`.
 *
 * @param complaint A complaint document as stored in the database containing a `language` map.
 * @param locale Language to use to produce the localized object.
 * @returns A new object representing the localized version of the specified `complaint`.
 */

function localizeComplaint(complaint, locale) {
	let localized = Object.assign(
		{
			complaintId: complaint.complaintId,
			limitedLicenseType: complaint.limitedLicenseType,
			exclusionBlocs: complaint.exclusionBlocs || []
		},
		// It is important to check for the type of `language` because it is a Map (as per the document schema
		// definition), but if it has gone through an aggregation pipeline, it could have been transformed in a plain
		// Object.
		complaint.language instanceof Map ? complaint.language.get(locale) : complaint.language[locale]
	);

	return localized;
}
module.exports.localizeComplaint = localizeComplaint;


/**
 * Gets an array of exclusion blocks identified by their `blocId`s.
 * @param {Int32Array[]} blocsIds List of blocs IDs
 * @param {Function} callback
 */
function getComplaintsByExclusionBlocIds (blocIds, callback) {
	// Ensuring the blocIds are Int.
	blocIds = blocIds.map(blocId => parseInt(blocId));

	Complaint.aggregate([
		{
			$match: {
				exclusionBlocs: {$in: blocIds}
			}
		},
		{
			$sort: {'complaintId': 1}
		},
		{
			$unwind: "$exclusionBlocs"
		},
		{
			$project: {
				"_id": 0,
				"complaintId": 1,
				"exclusionBlocs": 1
			}
		}], callback);
}
module.exports.getComplaintsByExclusionBlocIds = getComplaintsByExclusionBlocIds;
