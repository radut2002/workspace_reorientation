require('../lib/db.js');
require('../lib/models/place');
const async = require('async');
const Rdv = require('mongoose').model('Rdv');
const Place = require('mongoose').model('Place');
const moment = require('moment-timezone');
const rdvStatuses = require('./rdvManager').RDV_STATUSES;
const RDV_GROUPINGS = require('./rdvGroupings');
const CASE_TYPES = require('./caseTypes').CASE_TYPES;
const complaintManager = require('./complaintManager');
const ReorientationError = require('./ReorientationError');
const errorCodes = require('./errorCodes');
const { punctualCounterReducer } = require('./utils.js');
const { roleTypes } = require('./roles.js');
const APPT_DESTINATION = require('./../lib/apptDestination').APPT_DESTINATION;
/**
 * Performs a rendez-vous search using the specified criteria.
 *
 * Not all date ranges are valid depending on the chosen grouping:
 * - Grouping by days are limited to periods of 3 months.
 * - Grouping by weeks are limited to periods of 13 month.
 *
 * If the requested date range is not valid for the specified grouping, the function calls back with an
 * `InvalidDateRange` error.
 *
 * @param {Object} dates Optional date range to select rendez-vous. Supports `dateFrom` and `dateTo` properties, both
 * optional.
 * @param {Object} places IDs of places to consider. Should have `clinics`, `chs` and `ciusss` arrays.
 * @param {Array} statuses Array of statuses to consider.
 * @param {String} groupBy Grouping of the resulting stats. see `rdvGroupings`.
 * @param {String} caseType Case type of the resulting stats. see `CASE_TYPES`.
 * @param {Boolean} externalAppointment (True, False).
 * @param {Object} i18n Localizer instance.
 * @param {String} tzid Timezone.
 * @param {Function} callback Callback's function.
 */
module.exports.getStatsBySearch = function (dates, places, statuses, groupBy, caseType, externalAppointment, i18n, tzid, callback) {
	// Assert mandatory params.
	if (places == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"places" parameter must be defined`
		));
	}

	if (statuses == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"status" parameter must be defined`
		));
	}

	// Assert "groupBy" is valid.
	if (Object.values(RDV_GROUPINGS).indexOf(groupBy) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'groupBy', "${ groupBy }", is invalid`));
	}

	// Assert "caseType" is valid.
	if (Object.values(CASE_TYPES).indexOf(caseType) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'caseType', "${ caseType }", is invalid`));
	}

	// Compute effective dates (using defaults when not specified).
	const dateFrom = dates && dates.dateFrom
		? moment.tz(dates.dateFrom, tzid).startOf('day').toDate()
		: moment.tz(['2015'], tzid).startOf('year').toDate();

	const dateTo = dates && dates.dateTo
		? moment.tz(dates.dateTo, tzid).endOf('day').toDate()
		: moment.tz(tzid).endOf('year').add(1, 'year').toDate();

	// Prepare the matching aggregation stage.
	const matchStage = {
		$match: {
			rdvTime: {
				$gte: dateFrom,
				$lte: dateTo
			},
			idClinic: {
				$in: places.clinics || []
			},
			idPlaceCreator: {
				$in: (places.chs || []).concat(places.ciusss)
			}
		}
	};
	// Case of external appointment, set idClinic and doctor search to $eq: null.
	if (externalAppointment){
		matchStage.$match.idClinic = {
			$eq: null
		};
		matchStage.$match.doctor = {
			$eq: null
		};
	}

	switch(caseType) {
		case CASE_TYPES.COVID19:
			matchStage.$match.suspectedCovid = {
				$eq: true
			};
			break;
		case CASE_TYPES.REGULAR:
			matchStage.$match = {
				$and: [
					{
						...matchStage.$match
					},
					{
						$or:[
							{ suspectedCovid: { $eq: false } },
							{ suspectedCovid: {$exists: false } }
						]
					}
				]
			};
			break;
		default:
			break;
	}

	// Prepare the grouping aggregation stage (and finalize the match stage according to the grouping).
	let groupStage, dateOptions;
	if (groupBy === RDV_GROUPINGS.CLINIC) {

		// When grouping by clinic, we only match rendez-vous of specified status
		matchStage.$match.rdvStatus = { $in: statuses };

		// Grouping by clinics.
		groupStage = {
			$group: {
				_id: '$idClinic',
				count: { $sum: 1 }
			}
		};

	} else {

		// Grouping by date.
		dateOptions = setDateOptions(groupBy, dateFrom, dateTo, i18n);
		if (dateOptions instanceof ReorientationError) {
			return callback(dateOptions);
		}
		groupStage = {
			$group: {
				_id: {
					$dateToString: {
						date: '$rdvTime',
						format: dateOptions.dateFormat,
						timezone: moment().format('Z')
					}
				}
			}
		};

		statuses.forEach(s => {
			groupStage.$group[s] = { $sum : { $cond: {
				if: { $eq: [ '$rdvStatus', s] },
				then: 1,
				else: 0
			} } }
		});

		groupStage.$group['total'] =  { $sum: { $cond: {
			if: { $ne: [ '$rdvStatus', rdvStatuses.REMOVED] },
			then: 1,
			else: 0
		} } }

	}

	Rdv.aggregate(
		[ matchStage, groupStage ],
		(err, result) => {
			if (err) {
				callback(err);
			} else {
				if (groupBy === RDV_GROUPINGS.CLINIC) {
					// Add missing clinics, count = 0 to result.
					places.clinics.forEach(clinicId => {
						if (!result.find(item => item._id === clinicId)) {
							result.push({ _id: clinicId, count: 0 });
						}
					});
				} else {
					// Add missing groups.
					for (let m = moment(dateFrom); m.isBefore(dateTo); m.add(dateOptions.groupDuration)) {
						const period = m.format(dateOptions.momentFormat);
						if (!result.find(item => item._id === period)) {
							const empty = { _id: period};
							statuses.forEach(s => empty[s] = 0);
							empty['total'] = 0;
							result.push(empty);
						}
					}
				}

				callback(null, result);
			}
		}
	);
};

/**
 * Performs a rendez-vous search using the specified criteria.
 * @param {Object} dates Optional date range to select rendez-vous. Supports `dateFrom` and `dateTo` properties, both
 * optional.
 * @param {Array} places Array of places (IDs) from which the rendez-vous were taken.
 * @param {Array} statuses Array of status to consider.
 * @param {String} caseType Case type of the resulting stats. see `CASE_TYPES`.
 * @param {Boolean} externalAppointment (True, False).
 * @param {string} tzid, timezone.
 * @param {Function} callback Callback function.
 */
module.exports.getUserStatsBySearch = function (dates, places, statuses, caseType, externalAppointment, tzid, callback) {
	// Assert mandatory params.
	if (places == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"places" parameter must be defined`
		));
	}

	if (statuses == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"status" parameter must be defined`
		));
	}

	if (!caseType || Object.values(CASE_TYPES).indexOf(caseType) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'caseType', "${ caseType }", is invalid`));
	}

	// Compute effective dates (using defaults when not specified).
	const dateFrom = dates && dates.dateFrom
		? moment.tz(dates.dateFrom, tzid).startOf('day').toDate()
		: moment.tz(['2015'], tzid).startOf('year').toDate();

	const dateTo = dates && dates.dateTo
		? moment.tz(dates.dateTo, tzid).endOf('day').toDate()
		: moment.tz(tzid).endOf('year').add(1, 'year').toDate();


	const matchStage = {
		$match: {
			rdvTime: {
				$gte: dateFrom,
				$lte: dateTo
			},
			idPlaceCreator: {
				$in: (places || [])
			}
		}
	};
	// Case of external appointment, set idClinic search to $eq: null.
	matchStage.$match.idClinic = (externalAppointment) ? { $eq: null } : { $ne: null };

	switch(caseType) {
		case CASE_TYPES.COVID19:
			matchStage.$match.suspectedCovid = {
				$eq: true
			};
			break;
		case CASE_TYPES.REGULAR:
			matchStage.$match = {
				$and: [
					{
						...matchStage.$match
					},
					{
						$or:[
							{ suspectedCovid: { $eq: false } },
							{ suspectedCovid: {$exists: false } }
						]
					}
				]
			};
			break;
		default:
			break;
	}

	// Prepare the grouping aggregation stage.
	const groupStage = {
		$group: {
			_id: '$idCreator'
		}
	};

	statuses.forEach(s => {
		groupStage.$group[s] = { $sum: { $cond : {
			if: { $eq: [ '$rdvStatus', s ] },
			then: 1,
			else: 0
		} } }
	});

	groupStage.$group['total'] = { $sum: { $cond: {
		if: { $ne: [ '$rdvStatus', rdvStatuses.REMOVED] },
		then: 1,
		else: 0
	} } }

	Rdv.aggregate(
		[
			matchStage,
			groupStage,
			{
				$lookup: {
					from: 'users',
					localField: '_id',
					foreignField: 'email',
					as: 'userDetails'
				}
			},
			{
				$unwind: '$userDetails'
			},
			{
				$addFields: {
					user: {
						firstName: '$userDetails.prenom',
						lastName: '$userDetails.nom'
					}
				}
			},
			{
				$project: {
					_id: 0,
					userDetails: 0
				}
			}
		],
		callback
	);
}

/**
 * Performs a rendez-vous search using the specified criteria.
 * @param {Object} dates Optional date range to select rendez-vous. Supports `dateFrom` and `dateTo` properties, both
 * optional.
 * @param {Object} places IDs of places to consider. Should have `clinics`, `chs` and `ciusss` arrays.
 * @param {Array} statuses Array of status to consider.
 * @param {Boolean} isTrialMode, true when licenseType is in trial mode, limit stats results to rdv results only
 * @param {String} caseType Case type of the resulting stats. see `CASE_TYPES`.
 * @param {Boolean} externalAppointment (True, False).
 * @param {Object} i18n Localizer instance.
 * @param {string} tzid timezone.
 * @param {Function} callback Callback function.
 */

/**
 * Performs a rendez-vous search using the specified criteria.
 * @param {Object} dates Optional date range to select rendez-vous. Supports `dateFrom` and `dateTo` properties, both
 * optional.
 * @param {Object} places IDs of places to consider. Should have `chs` and `ciusss` arrays.
 * @param {String} groupBy Grouping of the resulting stats. see `rdvGroupings`.
 * @param {String} caseType Case type of the resulting stats. see `CASE_TYPES`.
 * @param {Object} i18n Localizer instance.
 * @param {string} tzid, timezone.
 * @param {Function} callback Callback function.
 */
module.exports.getDoctorStatsBySearch = function (dates, places, groupBy, caseType, i18n, tzid, callback) {
	// Assert mandatory params.
	if (places == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"places" parameter must be defined`
		));
	}

	// Assert "groupBy" is valid.
	if (Object.values(RDV_GROUPINGS).indexOf(groupBy) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'groupBy', "${ groupBy }", is invalid`));
	}

	// Assert "caseType" is valid.
	if (!caseType || Object.values(CASE_TYPES).indexOf(caseType) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'caseType', "${ caseType }", is invalid`));
	}

	// Compute effective dates (using defaults when not specified).
	const dateFrom = dates && dates.dateFrom
		? moment.tz(dates.dateFrom, tzid).startOf('day').toDate()
		: moment.tz(['2015'], tzid).startOf('year').toDate();

	const dateTo = dates && dates.dateTo
		? moment.tz(dates.dateTo, tzid).endOf('day').toDate()
		: moment.tz(tzid).endOf('year').add(1, 'year').toDate();

	// Grouping by date, with default value.
	let dateOptions = {
		dateFormat: '%Y-%m',
		momentFormat: 'YYYY-MM',
		groupDuration: moment.duration(1, 'month')
	};

	if (groupBy !== RDV_GROUPINGS.DOCTOR){
		dateOptions = setDateOptions(groupBy, dateFrom, dateTo, i18n);
		if (dateOptions instanceof ReorientationError) {
			return callback(dateOptions);
		}
	}

	const matchStage = {
		$match: {
			rdvTime: {
				$gte: dateFrom,
				$lte: dateTo
			},
			idPlaceCreator: {
				$in:  (places.chs || []).concat(places.ciusss)
			},
			doctor: {
				$exists: true
			}
		}
	}

	switch(caseType) {
		case CASE_TYPES.COVID19:
			matchStage.$match.suspectedCovid = {
				$eq: true
			};
			break;
		case CASE_TYPES.REGULAR:
			matchStage.$match = {
				$and: [
					{
						...matchStage.$match
					},
					{
						$or:[
							{ suspectedCovid: { $eq: false } },
							{ suspectedCovid: { $exists: false } }
						]
					}
				]
			};
			break;
		default:
			break;
	}

	// Prepare the grouping aggregation stage.
	const groupStage = {
		$group: {
			"_id": null,
			"count":{
				"$sum":1
			}
		}
	};

	if(groupBy !== RDV_GROUPINGS.DOCTOR){
		groupStage.$group._id = {
			"doctorId": "$doctor.doctorId",
			"name": "$doctor.name",
			"dateToString": {
				$dateToString: {
					date: '$rdvTime',
					format: dateOptions.dateFormat,
					timezone: moment().format('Z')
				}
			}

		}
	}

	const projectStage = {
		$project: {
			"_id": "$_id.name",
			"period": "$_id.dateToString",
			"count": 1
		}
	};

	Rdv.aggregate(
		[
			matchStage,
			groupStage,
			projectStage
		],
		(err, result) => {
			if (err) {
				callback(err);
			} else {
				if (groupBy !== RDV_GROUPINGS.DOCTOR){
					// Add missing period for each doctors.
					result.forEach(doctor => {
						for (let m = moment(dateFrom); m.isBefore(dateTo); m.add(dateOptions.groupDuration)) {
							const period = m.format(dateOptions.momentFormat);
							if (!result.find(item => item._id === doctor._id && item.period === period)) {
								result.push({_id: doctor._id, period: period, count: 0});
							}
						}
					});

					//GroupBy Doctor each period become a property
					const reducer = (coll, el) => {
						const group = coll.find(item => item._id === el._id);

						if (group) {
							group[el.period] = el.count;
							group.total += el.count;
						} else {
							const tmp = { _id: el._id, total: el.count };

							tmp[el.period] = el.count;
							coll.push(tmp);
						}
						return coll;
					}

					result = result.reduce(reducer, []);

					//Sort by doctor name
					result.sort( (a, b) => {
						return (a._id > b._id) ? 1 : -1 ;
					});
				}

				callback(null, result);
			}
		}
	);
}

module.exports.getComplaintStatsBySearch = (dates, places, statuses, isTrialMode, caseType, externalAppointment, i18n, tzid, callback) => {
	// Assert mandatory params.
	if (!places) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`'places' parameter must be defined`
		));
	}

	if (!statuses) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`'status' parameter must be defined`
		));
	}

	if (!caseType || Object.values(CASE_TYPES).indexOf(caseType) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'caseType', "${ caseType }", is invalid`));
	}

	// Compute effective dates (using defaults when not specified).
	const dateFrom = dates && dates.dateFrom
		? moment.tz(dates.dateFrom, tzid).startOf('day').toDate()
		: moment.tz(['2015'], tzid).startOf('year').toDate();

	const dateTo = dates && dates.dateTo
		? moment.tz(dates.dateTo ,tzid).endOf('day').toDate()
		: moment.tz(tzid).endOf('year').add(1, 'year').toDate();

	// Preparing the matching stage.
	const matchStage = {
		$match: {
			rdvTime: {
				$gte: dateFrom,
				$lte: dateTo
			},
			idClinic: {
				$in: places.clinics || []
			},
			idPlaceCreator: {
				$in: (places.chs || []).concat(places.ciusss)
			}
		}
	};
	// Case of external appointment, set idClinic search to $eq: null.
	if (externalAppointment){
		matchStage.$match.idClinic = {
			$eq: null
		}
	}

	switch(caseType) {
		case CASE_TYPES.COVID19:
			matchStage.$match.suspectedCovid = {
				$eq: true
			};
			break;
		case CASE_TYPES.REGULAR:
			matchStage.$match = {
				$and: [
					{
						...matchStage.$match
					},
					{
						$or:[
							{ suspectedCovid: { $eq: false } },
							{ suspectedCovid: {$exists: false } }
						]
					}
				]
			};
			break;
		default:
			break;
	}

	// Prepare the grouping aggregation stage.
	const groupStage = {
		$group: {
			_id: '$rdvComplaintId'
		}
	};

	statuses.forEach(s => {
		groupStage.$group[s] = { $sum: { $cond : {
					if: { $eq: [ '$rdvStatus', s ] },
					then: 1,
					else: 0
				} } }
	});

	groupStage.$group['total'] = { $sum: { $cond: {
		if: { $ne: [ '$rdvStatus', rdvStatuses.REMOVED] },
		then: 1,
		else: 0
	} } }

	async.parallel([
		function getComplaintStats (callback) {
			Rdv.aggregate(
				[
					matchStage,
					groupStage,
					{
						$lookup: {
							from: 'complaints',
							localField: '_id',
							foreignField: 'complaintId',
							as: 'complaintDetails'
						}
					},
					{
						$unwind: '$complaintDetails'
					},
					{
						$addFields: {
							complaint: '$complaintDetails.language.' + i18n.getLocale() + '.name',
							complaintId: '$complaintDetails.complaintId'
						}
					},
					{
						$sort: {
							complaintId: 1
						}
					},
					{
						$project: {
							_id: 0,
							complaintDetails: 0
						}
					}
				],
				callback
			);
		},
		function getAllComplaints (callback) {
			complaintManager.getLocalizedComplaintNames(i18n.getLocale(), callback);
		},
		//TODO FIND A BETTER SOLUTION FOR DEPRECATED COMPLAINT
		//SPECIAL CASE FOR OLD COMPLAINT "Anxiété ou symptôme dépressif"
		function getObsoleteComplaintStats(callback){
			let complaintName = "Anxiété ou symptôme dépressif";
			Rdv.aggregate(
				[
					{
						$match: {
							rdvComplaint: complaintName,
							rdvTime: {
								$gt: dateFrom,
								$lt: dateTo
							},
							idClinic: {
								$in: places.clinics || []
							},
							idPlaceCreator: {
								$in: (places.chs || []).concat(places.ciusss)
							}
						}
					},
					groupStage,
					{
						$addFields: {
							complaint: complaintName,
							complaintId: 1000
						}
					},
					{
						$project: {
							_id: 0
						}
					}
				],
				callback
			);
		}], (err, results) => {
				if (err) {
					callback(err);
				} else {
					let stats = results[0];
					let complaints = results[1];
					let complaintsToAdd = results[2];

					if(!isTrialMode){
						// Add missing complaints, total = 0 (and selected statuses) to result.
						complaints.forEach(complaint => {
							if (!stats.find(item => {
								return item.complaintId === complaint.complaintId;
							})) {
								let toAdd = {complaintId: complaint.complaintId, complaint: complaint.name};
								statuses.forEach(s => toAdd[s] = 0);
								toAdd['total'] = 0;
								stats.push(toAdd);
							}
						});

						//SPECIAL CASE FOR OLD COMPLAINT "Anxiété ou symptôme dépressif"
						//SINCE ONLY AT CIUSSS DU NORD DE L ILE NO NEED TO TRANSLATE
						if (complaintsToAdd.length) {
							stats = stats.concat(complaintsToAdd);
						} else {
							let toAdd = {complaintId: 1000, complaint: "Anxiété ou symptôme dépressif", total: 0};
							statuses.forEach(s => toAdd[s] = 0);
							stats.push(toAdd);
						}
					}

					callback(null, stats);
				}
	});
}


/**
 * Retrieves the appointments of a specified date interval.
 * The result of this operation is the number of appointments by clinics, by period (day duration).
 * 
 * @param {{ dateFrom: string, dateTo: string }} dates Date interval.
 * @param {{ clinics: [string], chs: [string], ciusss: [string] }} places ID of places to validate the authority on the desired appointments.
 * @param {string} tzid Timezone.
 * @param {function} callback Callback's function.
 */
 module.exports.getRdvStatsForDateInterval = (dates, places, tzid, callback) => {
	const dateFrom = moment.tz(dates.dateFrom, tzid).startOf('day').toDate()
	const dateTo = moment.tz(dates.dateTo, tzid).endOf('day').toDate();
	const matchStage = {
		$match: {
			rdvTime: {
				$gte: dateFrom,
				$lte: dateTo
			},
			idClinic: {
				$in: places.clinics || []
			},
			idPlaceCreator: {
				$in: (places.chs || []).concat(places.ciusss)
			},
			rdvStatus: { $ne: rdvStatuses.REMOVED }
		}
	};
	const groupByPeriodStage = {
		$group: {
			_id: {
				period: { 
					$dateToString: {
						date: '$rdvTime',
						format: '%Y-%m-%d',
						timezone: moment().format('Z')
					}
				},
				idClinic: '$idClinic'
			},
			count: { $sum: 1 }
		}
	};
	const groupByClinicIdStage = {
		$group: {
			_id: '$_id.idClinic',
			periods: {
				$push: {
					period: '$_id.period',
					counts: '$count'
				}
			}
		}
	};

	Rdv.aggregate([
		matchStage,
		groupByPeriodStage,
		groupByClinicIdStage
	], (err, rdvsByClinic) => {
		if (err) {
			return callback(err, null);
		}

		const results = {};

		// Fill the missing clinic IDs.
		places.clinics.forEach(clinicId => {
			if (!rdvsByClinic.find(c => c._id === clinicId)) {
				rdvsByClinic.push({
					_id: clinicId,
					periods: []
				});
			}
		});

		// Fill the missing periods for each clinic.
		rdvsByClinic.forEach(clinic => {
			results[clinic._id] = {};
			
			for (const m = moment(dateFrom); m.isBefore(dateTo); m.add(1, 'day')) {	
				const currentPeriod = m.format('YYYY-MM-DD');
				const foundClinicPeriodInfos = clinic.periods.find(item => item.period === currentPeriod);

				results[clinic._id][currentPeriod] = foundClinicPeriodInfos ? foundClinicPeriodInfos.counts : 0;
			}
		});

		callback(null, results);
	});
}

/**
 * Computes the punctuals stats (`punctualClosures`, `punctualOpenings`, `holidays`).
 *
 * @param {Object} dates Contains a `dateFrom` property and a `dateTo` property.
 * @param {Object} places Contains a `clinics` property and a `chs` property which are both IDs array.
 * @param {String} groupBy Value from the RDV_GROUPINGS constant.
 * @param {String} amendment Value from the AMENDMENT constant.
 * @param {String} tzid The timezone
 * @param {Function} callback Callback's function.
 */
module.exports.getScheduleModificationsStatsBySearch = (dates, places, tzid, callback) => {
	const { dateFrom, dateTo, matchStage } = getAggregateParamsForServiceOfferingStats(dates, places, tzid);

	async.waterfall([
		(callback) => { Place.aggregate(matchStage).exec(callback) },
		(placesSchedules, callback) => {
			const aggregatedDaysResultPerClinic = [];	// Declare aggregated results of all clinics.
			let i = 0;

			async.whilst(
				() => i < placesSchedules.length,
				(callback) => {
					try {
						// Build default schedule calculations for each remaining schedules of the current clinic.
						_setupScheduleCalculations(placesSchedules[i].schedules);

						// Build result for all days.
						const detailedDaysForClinic = _generateDetailedDaysForServiceOffering(placesSchedules[i].schedules, dateFrom, dateTo, tzid);

						// For each holidays, swap the "day" to take the holiday schedule and adjust values.
						_swapHolidaysForServiceOffering(placesSchedules[i].holidays, detailedDaysForClinic, tzid);

						// For each punctual closures/openings, check their validity and calculate impact on results.
						_calculatePunctualClosuresServiceOfferingImpact(placesSchedules[i].punctualClosures, detailedDaysForClinic, tzid);
						_calculatePunctualOpeningsServiceOfferingImpact(placesSchedules[i].punctualOpenings, detailedDaysForClinic, tzid);

						// Set calculated detailed days for the clinic.
						_cleanUpDetailedDaysForClinic(detailedDaysForClinic, dateFrom, dateTo, tzid);
						aggregatedDaysResultPerClinic.push({ "clinicId": placesSchedules[i].placeId, detailedDaysForClinic });
					} catch (e) {
						return callback(e);
					}

					async.setImmediate(() => callback(null, i++));
				}, (err) => {
					if (err) {
						callback(err);
					} else {
						callback(null, aggregatedDaysResultPerClinic);
					}
				}
			)
		}
	], callback);
}

/**
 * Builds the set of parameters usefull for the service offering stats aggregates.
 *
 * @param {Object} dates A `dateFrom` and a `dateTo` dates.
 * @param {Object} places Contains a `chs` ID's array and a `clinics` ID's array.
 * @param {String} tzid The timezone.
 */
function getAggregateParamsForServiceOfferingStats(dates, places, tzid) {
	const dateFrom = dates && dates.dateFrom
		? moment.tz(dates.dateFrom, tzid).startOf('day')
		: moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf('day');
	const dateTo = dates && dates.dateTo
		? moment.tz(dates.dateTo ,tzid).endOf('day')
		: moment.tz(tzid).endOf('year').add(1, 'year');
	const interval = { dateTo: dateTo, dateFrom: dateFrom };
	const filterCondition = {
		$and: [
			{ $gte: [ '$$item',  interval.dateFrom.toDate() ] },
			{ $lte: [ '$$item',  interval.dateTo.toDate() ] }
		]
	};
	const filterSchedulesCondition = {
		$and: [
			{ $lte: [ '$$item.dateFrom',  interval.dateTo.toDate() ] },
			{ $lte: [ interval.dateFrom.toDate() , '$$item.dateTo' ] }
		]
	};
	const matchStage = [
		{
			$match: {
				placeId: { $in: places.clinics }
			}
		},
		{
			$project: {
				_id: 0,
				placeId: 1,
				punctualOpenings: {
					$filter: {
						input: "$punctualOpenings",
						as: "item",
						cond: filterCondition
					}
				},
				punctualClosures: {
					$filter: {
						input: "$punctualClosures",
						as: "item",
						cond: filterCondition
					}
				},
				holidays: {
					$filter: {
						input: "$holidays",
						as: "item",
						cond: filterCondition
					}
				},
				schedules: {
					$filter: {
						input: '$schedules',
						as: 'item',
						cond: filterSchedulesCondition
					}
			   }
			}
		}
	];

	return {
		dateFrom: dateFrom,
		dateTo: dateTo,
		matchStage: matchStage
	};
}

/**
 * Augments each schedules with a base slot count according to it's configuration.
 *
 * @param {Object} currentClinicSchedules Schedules within requested date interval to build.
 */
function _setupScheduleCalculations(currentClinicSchedules) {
	currentClinicSchedules.forEach(currentSchedule => {
		currentSchedule.baseServiceOffering = {};
		currentSchedule.multipleSlotsOpenedCount = {};
		currentSchedule.multipleSlotsClosedCount = {};
		// Calculate how many slots between base open/close.

		for (let day in currentSchedule.hours) {
			const currentDayOpenTime = currentSchedule.hours[day].open;
			const currentDayCloseTime = currentSchedule.hours[day].close;

			if (currentSchedule.multipleSlots && currentSchedule.multipleSlots[day] && currentSchedule.multipleSlots[day].length){
				currentSchedule.multipleSlotsOpenedCount[day] = Object.assign({}, ...currentSchedule.multipleSlots[day].map(item => ({[item.time]: item.base - item.closed})));
				currentSchedule.multipleSlotsClosedCount[day] = Object.assign({}, ...currentSchedule.multipleSlots[day].map(item => ({[item.time]: item.closed})));
			}

			const multipleSlotsToRemoveFromBlockedHours = [];
			let amountOfBaseSlots = 0;

			if (currentSchedule.multipleSlots && currentSchedule.multipleSlots[day] && currentSchedule.multipleSlots[day].length) {	// If the multipleSlots field is defined, we must take them into consideration for the base computation.
				for (let i = currentDayOpenTime; i < currentDayCloseTime; i += 30) {

					const multipleSlotsOpenedCount = currentSchedule.multipleSlotsOpenedCount[day][i];

					if (typeof multipleSlotsOpenedCount !== "undefined") {
						amountOfBaseSlots += multipleSlotsOpenedCount;
						multipleSlotsToRemoveFromBlockedHours.push(i);
					} else {
						amountOfBaseSlots++;
					}

				}
			} else {	// Simple computation when there are no multiple slots.
				amountOfBaseSlots = Math.floor((currentDayCloseTime - currentDayOpenTime) / 30);	// 1 possible slot per 30mins.
			}

			if (currentSchedule.blockedHours && currentSchedule.blockedHours[day]) {	// Remove outside of open hours blockedHours and any overlapping multipleSlots-blockedHours.
				const remainingBlockedHours = currentSchedule.blockedHours[day].filter(time => time >= currentDayOpenTime && time < currentDayCloseTime && !multipleSlotsToRemoveFromBlockedHours.includes(time));

				amountOfBaseSlots -= remainingBlockedHours.length;
			}

			currentSchedule.baseServiceOffering[day] = amountOfBaseSlots;	// Add the results to a new object per schedule.
		}
	});
}

/**
 * Builds detailed days (for each day in the interval), which consist of the configuration for that day with matching stat counts.
 *
 * @param {Object} currentClinicSchedules Augmented schedules of the clinic
 * @param {Moment} dateFrom Requested starting date of the interval to build
 * @param {Moment} dateTo Requested ending date of the interval to build
 * @param {String} tzid The timezone identifier
 * @returns {Object} The detail of each day in the interval.
 */
function _generateDetailedDaysForServiceOffering(currentClinicSchedules, dateFrom, dateTo, tzid) {
	const maxDate = moment.tz(dateTo, tzid);	// Copy to avoid mutable changes.
	const currentIterationDate = moment.tz(dateFrom, tzid);	// Copy to avoid mutable changes.
	const detailedDays = {};

	// For each day in the interval requested.
	for (; currentIterationDate.isBefore(maxDate); currentIterationDate.add(1, 'day')) {
		const currentIterationDay = currentIterationDate.format("ddd").toLowerCase();
		// Get base schedule for that day.
		const matchingSchedule = currentClinicSchedules.find(schedule =>
			currentIterationDate.isBefore(moment.tz(schedule.dateTo, tzid))
			&& currentIterationDate.isSameOrAfter(moment.tz(schedule.dateFrom, tzid)));

		// According to the schedule found, build a detailed day.
		if (matchingSchedule) {
			const detailedDay = {
				date: currentIterationDate.toDate(),
				day: currentIterationDay,
				scheduleForTheDay: matchingSchedule,
				openingTimeInMinutes: matchingSchedule.hours[currentIterationDay].open,
				closingTimeInMinutes: matchingSchedule.hours[currentIterationDay].close,
				openSlotAgreement: matchingSchedule.openSlotAgreementAmount[currentIterationDay],
				punctualOpenings: 0,
				punctualClosures: 0,
				baseServiceOffering: matchingSchedule.baseServiceOffering[currentIterationDay],
				serviceOffering: matchingSchedule.baseServiceOffering[currentIterationDay]	// By default, if no punctuals are set, this is the same as base
			}
			detailedDays[currentIterationDate.format('YYYY-MM-DD')] = detailedDay;
		}
	}

	return detailedDays;
}

/**
 * Checks each holidays and swaps the schedule configuration for the matching day.
 *
 * @param {Object} currentClinicHolidays A list of all current clinic holidays between the date intervals
 * @param {Object} currentClinicDetailedDays The detailed days object of basic daily configurations and count previously built
 * @param {String} tzid The timezone identifier
 */
function _swapHolidaysForServiceOffering(currentClinicHolidays, currentClinicDetailedDays, tzid) {
	if (currentClinicHolidays) {
		currentClinicHolidays.forEach(holiday => {
			// Get day details to swap according to date of holiday.
			const swappedHoliday = currentClinicDetailedDays[moment.tz(holiday, tzid).format("YYYY-MM-DD")];

			if (swappedHoliday) {
				swappedHoliday.day = "holiday";
				swappedHoliday.openingTimeInMinutes = swappedHoliday.scheduleForTheDay.hours["holiday"].open;
				swappedHoliday.closingTimeInMinutes = swappedHoliday.scheduleForTheDay.hours["holiday"].close;
				swappedHoliday.openSlotAgreement = swappedHoliday.scheduleForTheDay.openSlotAgreementAmount["holiday"];
				swappedHoliday.openSlotBaseAgreement = swappedHoliday.scheduleForTheDay.baseServiceOffering["holiday"];
				swappedHoliday.baseServiceOffering = swappedHoliday.scheduleForTheDay.baseServiceOffering["holiday"];
				swappedHoliday.serviceOffering = swappedHoliday.scheduleForTheDay.baseServiceOffering["holiday"];
			}
		});
	}
}

/**
 * Validates each punctual closure integrity and adjusts counted values.
 *
 * @param {Object} currentClinicClosures All punctual closures of the clinic to validate.
 * @param {Object} currentClinicDetailedDays Built detailed counts for each day.
 * @param {String} tzid The timezone identifier.
 */
function _calculatePunctualClosuresServiceOfferingImpact(currentClinicClosures, currentClinicDetailedDays, tzid) {
	if (currentClinicClosures) {
		const punctualClosuresCount = currentClinicClosures.reduce(punctualCounterReducer, {});

		for (let punctualClosure in punctualClosuresCount) {
			const quantity = punctualClosuresCount[punctualClosure];
			const detailedDayMatching = currentClinicDetailedDays[moment.tz(punctualClosure, tzid).format("YYYY-MM-DD")];

			if (detailedDayMatching) {
				const punctualClosureInMinutes = moment.duration(moment.tz(punctualClosure, tzid).format('HH:mm')).asMinutes();
				const isPunctualClosureBetweenOpenedHours =
					punctualClosureInMinutes >= detailedDayMatching.openingTimeInMinutes
					&& punctualClosureInMinutes < detailedDayMatching.closingTimeInMinutes;
				const multipleSlotsOpenedCount = (detailedDayMatching.scheduleForTheDay.multipleSlotsOpenedCount != {} && detailedDayMatching.scheduleForTheDay.multipleSlotsOpenedCount[detailedDayMatching.day]) ? detailedDayMatching.scheduleForTheDay.multipleSlotsOpenedCount[detailedDayMatching.day][punctualClosureInMinutes] : undefined;

				let nbValidPunctualClosures = 0;

				if (typeof multipleSlotsOpenedCount !== "undefined") {
					const availableTimeSlots = multipleSlotsOpenedCount;
					const isPunctualClosureOverClosedTimeSlot = quantity > availableTimeSlots;
					nbValidPunctualClosures = isPunctualClosureOverClosedTimeSlot ? availableTimeSlots : quantity;
				} else {
					const isPunctualClosureOverClosedTimeSlot = detailedDayMatching.scheduleForTheDay.blockedHours[detailedDayMatching.day].includes(punctualClosureInMinutes);
					nbValidPunctualClosures = isPunctualClosureOverClosedTimeSlot ? 0 : 1;
				}

				if (isPunctualClosureBetweenOpenedHours) {
					detailedDayMatching.punctualClosures += nbValidPunctualClosures;
					detailedDayMatching.serviceOffering -= nbValidPunctualClosures;
				}
			}
		}
	}
}

/**
 * Validate each punctual opening integrity and adjusts counted values.
 *
 * @param {Object} currentClinicOpenings All punctual openings of the clinic to validate.
 * @param {Object} currentClinicDetailedDays Built detailed counts for each day.
 * @param {String} tzid The timezone identifier.
 */
function _calculatePunctualOpeningsServiceOfferingImpact(currentClinicOpenings, currentClinicDetailedDays, tzid) {
	if (currentClinicOpenings) {
		const punctualOpeningsCount = currentClinicOpenings.reduce(punctualCounterReducer, {});

		for (let punctualOpening in punctualOpeningsCount) {
			const quantity = punctualOpeningsCount[punctualOpening];
			const detailedDayMatching = currentClinicDetailedDays[moment.tz(punctualOpening, tzid).format("YYYY-MM-DD")];

			if (detailedDayMatching) {
				const punctualOpeningInMinutes = moment.duration(moment.tz(punctualOpening, tzid).format('HH:mm')).asMinutes();
				const isPunctualOpeningBetweenOpenedHours =
					punctualOpeningInMinutes >= detailedDayMatching.openingTimeInMinutes
					&& punctualOpeningInMinutes < detailedDayMatching.closingTimeInMinutes;
				const multipleSlotsClosedCount = (detailedDayMatching.scheduleForTheDay.multipleSlotsClosedCount != {} && detailedDayMatching.scheduleForTheDay.multipleSlotsClosedCount[detailedDayMatching.day]) ? detailedDayMatching.scheduleForTheDay.multipleSlotsClosedCount[detailedDayMatching.day][punctualOpeningInMinutes] : undefined;
				let nbValidPunctualOpenings = 0;

					if (typeof multipleSlotsClosedCount !== "undefined") {
					const isPunctualOpeningOverClosedTimeSlot = quantity > multipleSlotsClosedCount;
					nbValidPunctualOpenings = isPunctualOpeningOverClosedTimeSlot ? multipleSlotsClosedCount : quantity;
				} else {
					const isPunctualOpeningOverClosedTimeSlot = detailedDayMatching.scheduleForTheDay.blockedHours[detailedDayMatching.day].includes(punctualOpeningInMinutes);
					nbValidPunctualOpenings = isPunctualOpeningOverClosedTimeSlot ? 1 : 0;
				}

				if (isPunctualOpeningBetweenOpenedHours) {
					detailedDayMatching.punctualOpenings += nbValidPunctualOpenings;
					detailedDayMatching.serviceOffering += nbValidPunctualOpenings;
				}
			}
		}
	}
}

/**
 * Cleans up the data, so it doesn't send back unused data in the FE.
 * Considerably reduces the size of the returned payload.
 *
 * @param {Object[]} detailedDaysForClinic Results of the clinic.
 * @param {Moment} dateFrom Requested starting date of the interval to build.
 * @param {Moment} dateTo Requested ending date of the interval to build.
 * @param {String} tzid The timezone identifier.
 */
function _cleanUpDetailedDaysForClinic(detailedDaysForClinic, dateFrom, dateTo, tzid) {
	const maxDate = moment.tz(dateTo, tzid);
	const currentIterationDate = moment.tz(dateFrom, tzid);

	for (; currentIterationDate.isBefore(maxDate); currentIterationDate.add(1,'day')) {
		delete detailedDaysForClinic[currentIterationDate.format('YYYY-MM-DD')].scheduleForTheDay;
		delete detailedDaysForClinic[currentIterationDate.format('YYYY-MM-DD')].openingTimeInMinutes;
		delete detailedDaysForClinic[currentIterationDate.format('YYYY-MM-DD')].closingTimeInMinutes;
	}
}


/**
 * Performs a rendez-vous search using the specified criteria.
 *
 * @param {Object} dates Optional date range to select rendez-vous. Supports `dateFrom` and `dateTo` properties, both
 * optional.
 * @param {Object} places IDs of places to consider. Should have `clinics`, `chs` and `ciusss` arrays.
 * @param {Array} statuses Array of statuses to consider.
 * @param {String} caseType Case type of the resulting stats. see `CASE_TYPES`.
 * @param {String} appointmentDestination, see `APPT_DESTINATION`.
 * @param {String} role User's role.
 * @param {Object} i18n Localizer instance.
 * @param {String} tzid Timezone.
 * @param {Function} callback Callback's function.
 */
module.exports.getAppointmentsList = (dates, places, statuses, caseType, appointmentDestination, role, i18n, tzid, callback) => {
	// Assert mandatory params.
	if (places == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"places" parameter must be defined`
		));
	}

	if (statuses == null) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`"status" parameter must be defined`
		));
	}

	// Assert "caseType" is valid.
	if (Object.values(CASE_TYPES).indexOf(caseType) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'caseType', "${ caseType }", is invalid`));
	}

	// Assert "appointmentDestination" is valid.
	if (Object.values(APPT_DESTINATION).indexOf(appointmentDestination) === -1) {
		return callback(new ReorientationError(
			errorCodes.InvalidParameter,
			`Specified 'appointmentDestination', "${ appointmentDestination }", is invalid`));
	}

	// Compute effective dates (using defaults when not specified).
	const dateFrom = dates && dates.dateFrom
		? moment.tz(dates.dateFrom, tzid).startOf('day').toDate()
		: moment.tz(['2015'], tzid).startOf('year').toDate();

	const dateTo = dates && dates.dateTo
		? moment.tz(dates.dateTo, tzid).endOf('day').toDate()
		: moment.tz(tzid).endOf('year').add(1, 'year').toDate();

	// Prepare the matching aggregation stage.
	const matchStage = {
		$match: {
			rdvTime: {
				$gte: dateFrom,
				$lte: dateTo
			},
			idClinic: {
				$in: places.clinics || []
			},
			idPlaceCreator: {
				$in: (places.chs || []).concat(places.ciusss)
			},
			rdvStatus: {
				$in: statuses
			}
		}
	};
	// Case of external appointment, set idClinic search to $eq: null.
	if (appointmentDestination === APPT_DESTINATION.EXTERNAL_SYSTEM){
		matchStage.$match.idClinic = {
			$eq: null
		}
		matchStage.$match.doctor = {
			$eq: null
		};
		delete matchStage.$match.rdvStatus;
	}

	// Case of P.P. appointment, set doctor search to $exists: true.
	if(appointmentDestination === APPT_DESTINATION.PARTNER_PROFESSIONAL){
		matchStage.$match.idClinic = {
			$eq: null
		}
		matchStage.$match.doctor = {
			$exists: true
		}
		delete matchStage.$match.rdvStatus;
	}

	switch(caseType) {
		case CASE_TYPES.COVID19:
			matchStage.$match.suspectedCovid = {
				$eq: true
			};
			break;
		case CASE_TYPES.REGULAR:
			matchStage.$match = {
				$and: [
					{
						...matchStage.$match
					},
					{
						$or:[
							{ suspectedCovid: { $eq: false } },
							{ suspectedCovid: {$exists: false } }
						]
					}
				]
			};
			break;
		default:
			break;
	}

	const finalProjectStage = {
		_id: 0,
		appointmentType: 1,
		suspectedCovid: 1,
		idPatient: 1,
		idClinic: 1,
		clinicName: { $ifNull: ['$placeClinic.name',  i18n.__('_COMMON_UNDETERMINED')] },
		idPlaceCreator: 1,
		placeCreatorName: '$placeCreator.name',
		timeTaken: 1,
		rdvTime: 1,
		rdvStatus: 1,
		rdvComplaintId: 1,
		complaintName: 1,
		hasExternalAppointmentDateTime: 1,
		doctorName:{ $ifNull: ['$doctor.name',  i18n.__('_COMMON_UNDETERMINED')] }
	};

	if (role !== roleTypes.GESTIONNAIRECLINIC) {
		finalProjectStage["idCreator"] = { $ifNull: [ { $concat: ['$userCreator.prenom', ' ', '$userCreator.nom'] }, i18n.__('_COMMON_UNDETERMINED') ] };
	}

	// Case of external appointment, remove clinic.
	if (appointmentDestination === APPT_DESTINATION.EXTERNAL_SYSTEM || appointmentDestination === APPT_DESTINATION.PARTNER_PROFESSIONAL){
		delete finalProjectStage["idClinic"];
		delete finalProjectStage["clinicName"];
	}
	// Case of clinics appointment, remove doctor.
	if(appointmentDestination === APPT_DESTINATION.PARTNER_CLINICS){
		delete finalProjectStage["doctorName"];
	}

	Rdv.aggregate([
		matchStage,
		{
			$lookup: {
				from: 'complaints',
				localField: 'rdvComplaintId',
				foreignField: 'complaintId',
				as: 'complaint'
			}
		},
		{
			$unwind: {
				path: '$complaint',
				preserveNullAndEmptyArrays: true
			}
		},
		{
			$addFields: {
				complaintName: { $ifNull : ['$complaint.language.' + i18n.getLocale() + '.name', '$rdvComplaint'] },
				complaintId: { $ifNull: ['$complaint.complaintId', null] }
			}
		},
		{
			$lookup: {
				from: 'places',
				localField: 'idPlaceCreator',
				foreignField: 'placeId',
				as: 'placeCreator'
			}
		},
		{
			$unwind: "$placeCreator"
		},
		{
			$lookup: {
				from: 'places',
				localField: 'idClinic',
				foreignField: 'placeId',
				as: 'placeClinic'
			}
		},
		{
			$unwind: {
				path: '$placeClinic',
				preserveNullAndEmptyArrays: true
			}
		},
		{
			$lookup: {
				from: 'users',
				localField: 'idCreator',
				foreignField: 'email',
				as: 'userCreator'
			}
		},
		{
			$unwind: {
				path: '$userCreator',
				preserveNullAndEmptyArrays: true
			}
		},
		{
			$project: finalProjectStage
		}], callback
	);
}


function setDateOptions (groupBy, dateFrom, dateTo, i18n){
	//date options: default to month
	let dateOptions = {
		dateFormat: '%Y-%m',
		momentFormat: 'YYYY-MM',
		groupDuration: moment.duration(1, 'month')
	};

	if (groupBy === RDV_GROUPINGS.DAY) {
		let monthSpan = moment(dateTo).diff(dateFrom, 'months', true);
		if (monthSpan > 3) {
			return new ReorientationError(errorCodes.InvalidDateRange,
				`Specified date range is too long. When grouping by days, the maximum range of the interval is 3 months`,
				i18n.__('_ADVMANAGEMENT_GROUP_BY_DAY_DATE_RANGE_OVER_THREE_MONTHS_TOOLTIP_MSG'),
				400
			);
		}

		dateOptions.dateFormat = '%Y-%m-%d';
		dateOptions.momentFormat = 'YYYY-MM-DD';
		dateOptions.groupDuration = moment.duration(1, 'day');

	} else if (groupBy === RDV_GROUPINGS.WEEK) {

		let monthSpan = moment(dateTo).diff(dateFrom, 'months', true);
		if (monthSpan > 13) {
			return new ReorientationError(errorCodes.InvalidDateRange,
				`Specified date range is too long. When grouping by weeks, the maximum range of the interval is 13 months`,
				i18n.__('_ADVMANAGEMENT_GROUP_BY_WEEK_DATE_RANGE_OVER_13_MONTHS_TOOLTIP_MSG'),
				400
			);
		}

		dateOptions.dateFormat = '%G-%V';
		dateOptions.momentFormat = 'GGGG-WW';
		dateOptions.groupDuration = moment.duration(1, 'week');

	}

	return dateOptions;

}
