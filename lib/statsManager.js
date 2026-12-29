require('../lib/db.js');
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const async = require('async');
const moment = require('moment-timezone');
const rdvStatus = require('./rdvManager').RDV_STATUSES;
const placeManager = require('./placeManager');
const ReorientationError = require('./ReorientationError.js');
const errorCodes = require('./errorCodes.js');
const { STATS_RANGE } = require('./utils.js');

/**
 * Gets rendez-vous stats (total only) for all clinics "under" the specified place for the specified range.
 * 
 * @param {String} range Range of required data. Accepted values are 'week' and 'year'.
 * @param {String} placeId ID of Place at the root of the desired hierarchy. Will be passed to `placeManager.getPlacesAndDependents`.
 * @param {Function} callback Callback function.
 */
module.exports.getStats = (range, placeId, i18n, callback) => {
	const includeAll = placeId === '00';

	if (!validateRange(range, i18n, callback)) return;

	async.waterfall([
		(callback) => placeManager.getPlacesAndDependents(placeId, callback),
		(placeIds, callback) => {
			// Add null to placeIds to get all type of rdvs, including externalSystem rdvs
			placeIds.push(null);
			const dates = getRangeDates(range, i18n);

			Rdv.aggregate([
				{ $match: getRdvMatch(placeIds, dates.from, dates.to, includeAll) },
				{
					$group: {
						_id: { $ifNull: ['$idClinic', "es"] },
						count: { $sum: 1 },
						partnerClinicsCount: {
							$sum: {
								$cond: {
									if: { $gt: ['$idClinic', null] },
									then: 1,
									else: 0
								}
							}
						},
						externalSystemsCount: {
							$sum: {
								$cond: {
									if : {
										$and: [
											{ $lte: ['$idClinic', null] },
											{ $lte: ['$doctor', null] }
										]
									},
									then: 1,
									else: 0
								}
							}
						},
						professionalPartnerCount: {
							$sum: {
								$cond: {
									if: { 
										$and: [
											{ $lte: ['$idClinic', null] },
											{ $gt: ['$doctor', null] }
										]
									 },
									then: 1,
									else: 0
								}
							}
						}
					}
				}
			], (err, counts) => {
				if (err) return callback(err);

				let total = 0;
				let partnerClinicsTotal = 0;
				let externalSystemsTotal = 0;
				let professionalPartnerTotal = 0;
				const stats = counts.reduce(
					(accumulator, current) => {
						accumulator[current._id] = current.count;
						total += current.count;
						partnerClinicsTotal += current.partnerClinicsCount;
						externalSystemsTotal += current.externalSystemsCount;
						professionalPartnerTotal += current.professionalPartnerCount;
						
						return accumulator;
					},
					{}
				);

				callback(null, {
					from: dates.from.toISOString(),
					to: dates.to.toISOString(),
					stats,
					total,
					partnerClinicsTotal,
					externalSystemsTotal,
					professionalPartnerTotal
				});
			});
		}
	], callback);
}

/**
 * Gets rendez-vous stats ready to use in a graph (grouped by period and clinics) for all clinics "under" the
 * specified place for the specified range.
 * @param {String} range Range of required data. Accepted values are 'week' and 'year'.
 * @param {String} placeId ID of Place at the root of the desired hierarchy. Will be passed to
 * `placeManager.getPlacesAndDependents`.
 * @param {Function} callback
 */
module.exports.getGraphStats = (range, placeId, i18n, callback) => {
	if (!validateRange(range, i18n, callback)) return;

	async.waterfall([
		(callback) => placeManager.getPlacesAndDependents(placeId, callback),
		(placeIds, callback) => {
			let dates = getRangeDates(range, i18n);
			let zoneOffset = moment().format('Z');

			/** Used to group rendez-vous by clinic and period. */
			let groupKey;
			/** Duration of a period (moment.duration instance). */
			let periodDuration;
			/** Format of period in payload (moment format string). */
			let periodFormat;

			switch (range) {
				case STATS_RANGE.WEEK:
					groupKey = {
						placeId: '$idClinic',
						period: {
							$dateToString: {
								date: '$rdvTime',
								format: '%Y-%m-%d',
								timezone: zoneOffset
							}
						}
					};
					periodDuration = moment.duration(1, 'day');
					periodFormat = 'YYYY-MM-DD';
					break;
				case STATS_RANGE.MONTH:
				case STATS_RANGE.LAST_MONTH:
					groupKey = {
						placeId: '$idClinic',
						period: {
							$dateToString: {
								date: '$rdvTime',
								format: '%G-%V',
								timezone: zoneOffset
							}
						}
					};
					periodDuration = moment.duration(1, 'week');
					periodFormat = 'GGGG-WW';
					break;
				case STATS_RANGE.YEAR:
					groupKey = {
						placeId: '$idClinic',
						period: {
							$dateToString: {
								date: '$rdvTime',
								format: '%Y-%m',
								timezone: zoneOffset
							}
						}
					};
					periodDuration = moment.duration(1, 'month');
					periodFormat = 'YYYY-MM';
					break;
			}

			Rdv.aggregate([
				{ $match: getRdvMatch(placeIds, dates.from, dates.to) },
				{
					$group: {
						_id: groupKey,
						count: { $sum: 1 }
					}
				},
				{
					$group: {
						_id: '$_id.period',
						counts: {
							$push: {
								placeId: '$_id.placeId',
								count: '$count'
							}
						}
					}
				}
			], (err, results) => {
				if (err) return callback(err);
				// Prepare a "complete stat" array with:
				// - an entry for every period in the range (even when there's no data).
				// - a count for every clinic of every period (even when there's no data).
				let total = 0;
				let max = 0;
				const completeStats = [];

				for (let d = dates.from.clone(); d.isBefore(dates.to); d.add(periodDuration)) {
					const period = d.format(periodFormat);
					const stat = { x: period };
					const result = results.find(r => r._id === period);

					if (result) {
						result.counts.forEach(c => {
							stat[c.placeId] = c.count
							total += c.count;
							if (c.count > max) {
								max = c.count;
							}
						});
					}

					placeIds.forEach(id => {
						if (!(id in stat)) {
							stat[id] = 0;
						}
					});
					completeStats.push(stat);
				}

				callback(null, {
					from: dates.from.toISOString(),
					to: dates.to.toISOString(),
					stats: completeStats,
					total,
					max
				});
			});
		}
	], callback);
}

/**
 * Gets the match criteria for rendez-vous to include in statistics.
 * @param {Array} placeIds IDs of place to include.
 * @param {Moment} from Start of range.
 * @param {Moment} to End of range.
 * @param {booolean} optional includeAll, if not filter idpatient with referrant (placeId).
 */
function getRdvMatch(placeIds, from, to, includeAll) {
	const match = {
		idClinic: { $in: placeIds },
		rdvTime: {
			$gte: from.toDate(),
			$lte: to.toDate()
		},
		rdvStatus: { $ne: rdvStatus.REMOVED },
		deleted: { $ne: true }
	};

	if (!includeAll) {
		match.idPlaceCreator = { $in: placeIds };
	}

	return match;
}

/**
 * Gets rendez-vous stats (total only) for all clinics for the specified range. Used for exposed stats, to have a current activity preview. These consider the time it was taken rather than the time of the RDV.
 * @param {String} Range of required data. Accepted values are 'currentDay' and 'currentWeek' and 'forever'.
 * @param {Object} i18n Localizer object.
 * @param {Function} callback
 */
module.exports.getStatsCurrentActivity = (range, i18n, callback) => {
	if (!validateTakenRange(range, i18n, callback)) return;

	const dates = getRangeDates(range, i18n);
	Rdv.countDocuments({
		timeTaken: {
			$gte: dates.from.toDate(),
			$lte: dates.to.toDate()
		},
		deleted: false
	}, callback);
}

//Utils

/**
 * Validates if `range` is a valid range expression. If it is, the function returns true and `errorCallback`
 * **IS NOT** invoked. If the specified range is invalid, the function returns false and invokes the `errorCallback`
 * with an appropriate error.
 * _NOTE_: It is important to stop processing if the function returns false and know that the callback has already
 * been invoked with the error.
 * 
 * @param {String} range Range expression to validate.
 * @param {Function} errorCallback Callback to invoke if the specified `range` is invalid. It will **ONLY** be called
 * in case of invalid range.
 * @returns True if `range` is valid, false otherwise.
 */
function validateRange(range, i18n, errorCallback) {
	if (Object.values(STATS_RANGE).includes(range)) return true;

	const error = new ReorientationError(
		errorCodes.InvalidStatsRange,
		`Invalid range value, "${range}". Supported values are "week", "month", "lastMonth", "year" or "forever".`,
		i18n.__('_DASHBAORD_INVALID_STATS_RANGE_ERROR').replace('%range', range),
		400
	);
	errorCallback(error);

	return false;
}

/** Validation function similar to "validateRange" but for current stats (used for exposed counts)
 * @param {String} range Range expression to validate.
 * @param {Function} errorCallback Callback to invoke if the specified `range` is invalid. It will **ONLY** be called
 * in case of invalid range.
 * @returns True if `range` is valid, false otherwise.
 * */
function validateTakenRange(range, i18n, errorCallback) {
	if (range === 'currentDay' || range === 'currentWeek' || range === 'forever') return true;

	errorCallback(new ReorientationError(
		errorCodes.InvalidStatsRange,
		`Invalid range value, "${range}". Supported values are "currentDay" or "currentWeek" or "forever".`,
		i18n.__('_ERR_STATS_INVALID_STATS_RANGE').replace('%range', range),
		400
	));

	return false;
}

/**
 * Builds an object with `from` and `to` properties containing _moment_ instances corresponding to the specified
 * range.
 * 
 * @param {String} range Range expression.
 * @returns An object with `from` and `to` properties containing _moment_ instances corresponding to the specified
 * `range`.
 * @throws If `range` is not one of valid statistics ranges.
 */
function getRangeDates(range, i18n) {
	switch (range) {
		// From beginning of the day to now
		case 'currentDay':
			return {
				from: moment().startOf('day'),
				to: moment()
			};
		// From last sunday, midnight to now
		case 'currentWeek':
			return {
				from: moment().startOf('week'),
				to: moment()
			};
		case STATS_RANGE.WEEK:
			return {
				from: moment().subtract(5, 'days').startOf('day'),
				to: moment().add(1, 'days').endOf('day')
			};
		case STATS_RANGE.MONTH:
			return {
				from: moment().startOf('month'),
				to: moment().endOf('month')
			};
		case STATS_RANGE.LAST_MONTH:
			return {
				from: moment().subtract(1, 'month').startOf('month'),
				to: moment().subtract(1, 'month').endOf('month')
			};
		case STATS_RANGE.YEAR:
			return {
				from: moment().subtract(1, 'year').startOf('month'),
				to: moment().endOf('month')
			};
		case STATS_RANGE.FOREVER:
			return {
				from: moment().startOf('day').month(5).date(15).year(2015),
				to: moment().add(1, 'days').endOf('day')
			};
		default:
			throw new ReorientationError(
				errorCodes.InvalidStatsRange,
				`Range value "${range}" does not exist . Potential supported values are "currentDay", "currentWeek", "week", "month", "lastMonth", "year" or "forever".`,
				i18n.__('_ERR_DASHBOARD_INVALID_STATS_RANGE').replace('%range', range),
				400
			);
	}
}
