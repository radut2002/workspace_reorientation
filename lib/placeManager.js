require('../lib/db');
require('../lib/models/sector');
require('../lib/models/place');
const async = require('async');
const mongoose = require('mongoose');
const Place = mongoose.model('Place');
const Rdv = mongoose.model('Rdv');
const Sector = mongoose.model('Sector');
const rdvManager = require('../lib/rdvManager');
const moment = require('moment-timezone');
const placeTypes = require('../lib/placeTypes');
const errorCodes = require('./errorCodes');
const ReorientationError = require('./ReorientationError');
const utilsDate = require('../lib/utilsDate');
const _ = require('underscore');
const rdvTypes = require('./rdvTypes');
const AMENDMENTS = require('./utils').AMENDMENTS;
const utils = require('./utils');
const utilsSearch = require('../lib/utilsSearch');

/**
 * Gets all the establishments.
 * @param {String} userRequesterLocation Requested place ID
 * @param {Boolean} includeInactive Whether to include inactive places or not.
 * @param {Function} callback Callback's function
 */
function getAllPlaces (userRequesterLocation, includeInactive, callback) {
	async.waterfall([
		function getPlacesHierarchie(callback) {
			getPlacesAndDependents(userRequesterLocation, callback);
		},
		function getPlaces(placesToSearch, callback) {
			const query = includeInactive ? Place.find({placeId: {$in: placesToSearch}}) : Place.find({
					placeId: {$in: placesToSearch},
					active: true
				});
			query.select({
				_id: 0,
				placeId: 1,
				name: 1,
				description: 1,
				placeType: 1,
				address: 1,
				active: 1,
				ownPatientOnly: 1,
				sisterClinicType: 1,
				supportPandemic:1,
				automaticClosureDelay:1,
				'plannedHours.hours': 1,
				'plannedHours.blockedHours': 1,
				'plannedHours.modificationApplied': 1
			});
			query.exec((err, places) => {
				if (err) return callback(err);
				places.forEach((place) => {
					if (place.plannedHours) {
						place.plannedHours = place.plannedHours.filter((plannedHours) => !plannedHours.modificationApplied);
					}
				});
				callback(null, places);
			});
		}
	], callback);
}
module.exports.getAllPlaces = getAllPlaces;

/**
 * Gets an active place document identified by its `placeId`.
 *
 * Calls back with an error if the place can not be found (or if it is not active).
 *
 * @param {String} placeId
 * @param {Object} select  Fields to select.
 * @param {Object} i18n  Internationalization object.
 * @param {Function} callback Callback function.
 */
function getPlaceById(placeId, select, i18n, callback) {
	const query = Place.findOne({ placeId: placeId });
	let selectKeys = null;

	if (select) {
		query.select(select);
		selectKeys = Object.keys(select);
	}

	query.lean().exec(function (err, result) {
		if (err) return callback(err);

		if (result) {
			if (selectKeys && selectKeys.includes('appointmentType') && !result.appointmentType || !selectKeys && !result.appointmentType) {
				result.appointmentType = rdvTypes.RDV_TYPES.REGULAR;

				return callback(null, result);
			}

			callback(null, result);
		} else {
			callback(new ReorientationError(
				errorCodes.NoSuchPlace,
				`Can not find a place of ID '${placeId}'.`,
				i18n.__('_ERR_PLACE_NOT_FOUND').replace('%s', placeId),
				404
			));
		}
	});
}
module.exports.getPlaceById = getPlaceById;

/**
 * Gets an array of places identified by their `placeId`s, punctual Closures, punctual Openings and Holidays are filtered with interval condition.
 * @param {Array<String>} placeIds
 * @param {Object} interval interval (dateFrom: moment, dateTo: moment)
 * @param {Boolean} checkForMissingSchedule for missing schedule
 * @param {Boolean} useSupportPandemicClinics, only clinics that support pandemic
 * @param {Function} callback
 */
function getPlacesByIdWithFilteredDateInterval(placeIds, interval, checkForMissingSchedule, useSupportPandemicClinics, callback) {
	const matchCondition = useSupportPandemicClinics ?
		{placeId: { $in: placeIds }, supportPandemic: true, active: true} :
		{placeId: { $in: placeIds }, active: true};
	let filterCondition = {};
	let filterSchedulesCondition = {};
	if (interval && interval.dateFrom && interval.dateTo && interval.dateFrom.isValid() && interval.dateTo.isValid()){
		filterCondition = {
			$and: [
				{ $gte: [ '$$item',  interval.dateFrom.toDate() ] },
				{ $lte: [ '$$item',  interval.dateTo.toDate() ] }
		]};
		filterSchedulesCondition = {
			$and: [
				{ $lte: [ '$$item.dateFrom',  interval.dateTo.toDate() ] },
				{ $lte: [ interval.dateFrom.toDate() , '$$item.dateTo' ] }
			]
		};
	}

	Place.aggregate([
		{
			$match: matchCondition
		},
		{
			$sort: { placeId: 1 }
		},
		{
			$project: {
				'_id': 0,
				'placeId': 1,
				'name': 1,
				'description': 1,
				'placeType': 1,
				'active': 1,
				'schedules': {
				 	$filter: {
				 		input: '$schedules',
				 		as: 'item',
				 		cond: filterSchedulesCondition
				 	}
				},
				'excludedPathologies': 1,
				'registrable': 1,
				'logoImage': 1,
				'address': 1,
				'phone': 1,
				'sendEmail': 1,
				'ownPatientOnly': 1,
				'sisterClinicType': 1,
				'automaticClosureDelay': 1,
				'appointmentType': 1,
				'punctualClosures': {
					$filter: {
						input: "$punctualClosures",
						as: "item",
						cond: filterCondition
					}
				},
				'holidays': {
					$filter: {
						input: "$holidays",
						as: "item",
						cond: filterCondition
					}
				},
				'punctualOpenings': {
					$filter: {
						input: "$punctualOpenings",
						as: "item",
						cond: filterCondition
					}
				}
			}
		}
	]).exec(function (err, places) {
		if (err) {
			callback(err, null);
		} else {
			//If the place have null holidays or punctuals, set it to empty col to avoid crashing later
			places.forEach(p => {
				if (!p.punctualOpenings) { p.punctualOpenings = [];}
				if (!p.punctualClosures) { p.punctualClosures = [];}
				if (!p.holidays) { p.holidays = [];}
			});

			if (checkForMissingSchedule) {
				let isMissingSchedule = false;
				for (let i = 0; i < places.length; i++) {
					if(!places[i].schedules || places[i].schedules.length === 0) {
						isMissingSchedule = true;
						break;
					} else {
						const arrDateRange = utilsDate.getRangeOfDates(interval.dateFrom, interval.dateTo, 'days' );
						let isCoveredBySchedule = function (value) {
							return _.some(places[i].schedules, schedule => {
								return value.isBetween(moment(schedule.dateFrom), moment(schedule.dateTo), 'minutes', '[]');
							});
						};
						isMissingSchedule = !_.every(arrDateRange, isCoveredBySchedule);
						if (isMissingSchedule) break;
					}
				}

				if (isMissingSchedule) {
					const clinicNames = places.map(place => place.name);

					callback(new ReorientationError(
						errorCodes.MissingSchedule,
						`Can not find a schedule for specified date interval for place with a \`placeId\` of "${placeIds.join(", ")}".`,
						`Impossible de trouver un horaire pour l'intervalle de date demandée pour la/les clinique(s) « ${clinicNames.join(", ")} ».`,
						404));
				} else {
					callback(null, places);
				}
			} else {
				callback(null, places);
			}
		}
	});
}
module.exports.getPlacesByIdWithFilteredDateInterval = getPlacesByIdWithFilteredDateInterval;

/**
 * Gets an array of places identified by their `placeId`s.
 * @param {String} search search term for name|description
 * @param {String[]} placesIds List of place IDs
 * @param {Object} [select] Fields to select
 * @param {Object} [sort] Sort On Fields.
 * @param {Function} callback
 */
function getPlacesWithSearch (search, placeIds, select, sort, callback) {
	const LIMIT = 5;
	async.waterfall([
		(callback)=> {
			let query = Place.find({
				placeId: {$in: placeIds},
				active: true
			});

			//see models/place.js for definition of «byNameOrDescription»
			if (search) {
				query.byNameOrDescription(search);
			}

			if (select) {
				query.select(select);
			}

			if (sort) {
				query.sort(sort);
			}

			//in case of search, limit to 5 items at a time
			if (search){
				query.limit(LIMIT);
			}

			query.lean().exec(callback);
		},
		(places, callback) => {
			if (places.length) {
				callback(null, places);
			} else if (!places.length && search) {
				let query = Place.find({
					placeId: {$in: placeIds},
					active: true
				});

				if (select) {
					query.select(select);
				}

				if (sort) {
					query.sort(sort);
				}

				query.lean().exec((error, places) => {
					if (error) {
						callback(error)
					} else {
						//filter results for best candidates (sort on first field in case of score equality)
						utilsSearch.filterForCandidates(search, places,['description','name'], LIMIT, callback);
					}
				});
			} else {
				callback(null, places);
			}
		},
	], callback);
}
module.exports.getPlacesWithSearch = getPlacesWithSearch;

/**
 * Gets an array of places identified by their `placeId`s.
 * @param {String[]} placesIds List of place IDs
 * @param {Object} [select] Fields to select
 * @param {Object} [sort] Sort On Fields.
 * @param {Function} callback
 */
function getPlacesById (placeIds, select, sort, callback) {
	let query = Place.find({
		placeId: {$in: placeIds},
		active: true
	});

	if (select) {
		query.select(select);
	}

	if (sort) {
		query.sort(sort);
	}

	query.lean().exec(callback);
}
module.exports.getPlacesById = getPlacesById;

/**
 * Gets an array of clinics First item is clinic that match placeID others are sisterClinics
 * @param {String} placeId
 * @param {Function} callback
 */
function getClinicByIdWithSisterClinics (placeId, callback) {
	Place.aggregate([
		{
			$match: {
				placeId: {$eq: placeId},
				active: {$eq: true}
			}
		},
		{
			$sort: {
				placeId: 1
			}
		},
		{
			$graphLookup: {
				from: "places",
				startWith: "$sisterClinics",
				connectFromField: "sisterClinics",
				connectToField: "placeId",
				maxDepth: 1,
				as: "placesHierarchy",
				restrictSearchWithMatch: {active: {$eq: true}}
			}
		},
		{
			$project: {
				"_id": 0,
				"placeId": 1,
				"sisterClinics": 1,
				"description": 1,
				"name": 1,
				"placeType": 1,
				"supportPandemic": 1,
				"home": 1,
				"personalizedSpecification": 1,
				"placesHierarchy.placeId": 1,
				"placesHierarchy.sisterClinics": 1,
				"placesHierarchy.description": 1,
				"placesHierarchy.name": 1,
				"placesHierarchy.placeType": 1,
				"placesHierarchy.sisterClinicType": 1,
				"placesHierarchy.supportPandemic": 1,
				"placesHierarchy.home": 1
			}
		}
	]).exec(function (err, places) {
		if (err) {
			callback(err, null);
		} else {
			if (!places.length){
				callback(new ReorientationError(
					errorCodes.NoSuchPlace,
					'Can not find a place with a `placeId` of "' + placeId + '".',
					'Impossible de trouver une clinique ayant comme identifiant le "' + placeId + '".',
					404));
			} else if (places[0].placeType !== placeTypes.clinic) {
				callback(new ReorientationError(
					errorCodes.WrongPlaceType,
					'Place with `placeId` of "' + placeId + '" is not a clinic.',
					'Le lieu ayant comme identifiant le "' + placeId + '" n\'est pas une clinique.',
					400));
			} else {
				//extract placeId from places
				var results = [];

				places.forEach(function (place) {
					results.push(place);
					place.placesHierarchy.sort( (a, b) => a.placeId - b.placeId );
					place.placesHierarchy.forEach(function (sister) {
						delete sister.sisterClinics;
						results.push(sister);
					});
					delete place.placesHierarchy;
					delete place.sisterClinics;
				});
				callback(null, results);
			}
		}
	});
}
module.exports.getClinicByIdWithSisterClinics = getClinicByIdWithSisterClinics;

/**
 * Gets an array of the clinincs in the sector identified by its `sectorId`. Results are sorted to honour the order
 * in which they are defined in the sector's `clinicIds` property.
 * @param {Number} sectorId
 * @param {Object} date interval (dateFrom: moment, dateTo: moment) to filter clinic data (puncutal closures and
 * holidays).
 * @param {Boolean} useSupportPandemicClinics, only clinics that support pandemic
 * @param {Function} callback
 */
function getChildren (sectorId, interval, useSupportPandemicClinics, callback) {
	async.waterfall([
		function getChildrenPlaceIds(callback) {
			Sector.findOne(
				{ sectorId: sectorId},
				{ clinicIds: 1, _id: 0 },
				(err, sector) => {
					if (err) return callback(err);

					if (sector) {
						callback(null, sector);
					} else {
						callback(new ReorientationError(
							errorCodes.NoSuchSector,
							`Sector having ID "${ sectorId }" could not be found`
						));
					}
				});
		},
		(sector, callback) => {
			getPlacesByIdWithFilteredDateInterval(sector.clinicIds, interval, true, useSupportPandemicClinics, function (err, places) {
				// Sort based on sector.clinicIds order
				if (err) {
					callback(err);
				} else {
					places.sort((a, b) => sector.clinicIds.indexOf(a.placeId) - sector.clinicIds.indexOf(b.placeId));
					callback(null, places);
				}
			});
		}
	], callback);
}
module.exports.getChildren = getChildren;

/**
 * Gets all sectors from the system, including their related clinics. Sector documents are localized to the locale
 * specified by `i18n` and contains a `clinics` property with related clinic documents.
 *
 * Sectors without clinics are filtered out.
 *
 * @param {I18n} i18n Localizer instance.
 * @param {Boolean} activeOnly Get active clinics only, otherwise all clinics.
 * @param {Function} callback Callback
 */
function getAllSectorsWithClinics(i18n, activeOnly, callback) {

	let matchCriteria = (activeOnly) ? { active: true } : {};

	Sector.aggregate([
		{
			$sort: { sectorId: 1 }
		},
		{
			$graphLookup: {
				from: 'places',
				startWith: '$clinicIds',
				connectFromField: 'childPlaces',
				connectToField: 'placeId',
				maxDepth: 1,
				as: 'clinics',
				restrictSearchWithMatch: matchCriteria
			}
		},
		{
			$project: {
				sectorId: 1,
				supportPandemic: 1,
				language: 1,
				clinicIds: 1,
				'clinics.placeId': 1,
				'clinics.name': 1,
				'clinics.description': 1,
				'clinics.placeType': 1,
				'clinics.address': 1,
				'clinics.phone': 1,
				'clinics.ownPatientOnly': 1,
				'clinics.sisterClinicType': 1,
				'clinics.supportPandemic': 1,
				'clinics.appointmentType': 1,
				'clinics.personalizedSpecification': 1,
				'clinics.home': 1
			}
		}
	], (err, sectors) => {
		if (err) return callback(err);

		let locale = i18n.getLocale();
		let result = [];

		// Filter out sectors without clinics, translate sectors and ensure clinics order.
		sectors.forEach(sector => {
			//cleanup sector.clinicIds for active clinic only
			if (activeOnly) {
				sector.clinicIds = sector.clinicIds.filter(id => sector.clinics.find(clinic => clinic.placeId === id));
			}

			let clinics = sector.clinics;
			if (clinics != null && clinics.length !== 0) {
				let localizedSector = _localizeSector(sector, locale);
				localizedSector.clinics = clinics.sort(
					(a, b) => sector.clinicIds.indexOf(a.placeId) - sector.clinicIds.indexOf(b.placeId)
				);
				result.push(localizedSector);
			}
		});

		callback(null, result);
	});
}
module.exports.getAllSectorsWithClinics = getAllSectorsWithClinics;

/**
 * Gets the sectors that are related to the place identified by `userPlaceId` including all related clinics. Sector
 * documents are localized to the locale specified by `i18n` and contains a `clinics` property with related clinic
 * documents.
 *
 * Calls back with an error if `userPlaceId` is not a valid place ID or if it is inactive.
 *
 * Sectors without clinics are filtered out.
 *
 * @param {String} userPlaceId Work place ID the of the user. An institution (CIUSSS) or a hospital.
 * @param {I18n} i18n Localizer instance.
 * @param {Boolean} activeOnly Get active clinics only, otherwise all clinics.
 * @param {Function} callback Callback
 */
function getSectorsWithClinics(userPlaceId, i18n, activeOnly, callback) {

	const matchCriteria = (activeOnly) ? { active: true } : {};

	async.waterfall([

		function fetchUserPlace(callback) {

			getPlaceById(
				userPlaceId,
				{
					placeId: 1,
					placeType: 1,
					childPlaces: 1,
					sectorIds: 1,
					supportPandemic: 1,
					home: 1
				},
				i18n,
				callback
			);

		}, function collectSectorIds(userPlace, callback) {

			// If the user's place is a hospital, we can use the content of the `sectorIds` property directly, but if it
			// is an institution (CIUSSS), we need to fetch its child hospitals to aggregate the sector ids.

			if (userPlace.placeType === placeTypes.hospital) {

				callback(null, userPlace.sectorIds);

			} else {

				Place.aggregate([
					{
						$match: {
							placeId:
								{
									$in: userPlace.childPlaces
								}
						}
					},
					{
						$project: {
							placeId: 1,
							sectorIds: 1
						}
					}
				], (err, hospitals) => {
					if (err) return callback(err);

					// Aggregate unique sector IDs.
					let sectorIds = [];
					hospitals.forEach(hospital => {
						hospital.sectorIds.forEach(sectorId => {
							if (sectorIds.indexOf(sectorId) === -1) {
								sectorIds.push(sectorId);
							}
						});
					});

					callback(null, sectorIds);
				});

			}

		}, function fetchSectors(sectorIds, callback) {
			Sector.aggregate([
				{
					$match: { sectorId: { $in: sectorIds } }
				},
				{
					$graphLookup: {
						from: 'places',
						startWith: '$clinicIds',
						connectFromField: 'childPlaces',
						connectToField: 'placeId',
						maxDepth: 1,
						as: 'clinics',
						restrictSearchWithMatch: matchCriteria
					}
				},
				{
					$project: {
						sectorId: 1,
						supportPandemic: 1,
						language: 1,
						clinicIds: 1,
						'clinics.placeId': 1,
						'clinics.name': 1,
						'clinics.description': 1,
						'clinics.placeType': 1,
						'clinics.address': 1,
						'clinics.phone': 1,
						'clinics.ownPatientOnly': 1,
						'clinics.personalizedSpecification': 1,
						'clinics.sisterClinicType': 1,
						'clinics.supportPandemic': 1,
						'clinics.appointmentType': 1,
						'clinics.home': 1
					}
				}
			], (err, sectors) => {
				if (err) return callback(err);

				let locale = i18n.getLocale();
				let result = [];

				// Ensure sectors are returned in the same order they appear in `sectorIds`.
				sectors.sort(
					(a, b) => sectorIds.indexOf(a.sectorId) - sectorIds.indexOf(b.sectorId)
				);

				// Filter out sectors without clinics, translate sectors and ensure clinics order.
				sectors.forEach(sector => {
					//cleanup sector.clinicIds for active clinic only
					if (activeOnly) {
						sector.clinicIds = sector.clinicIds.filter(id => sector.clinics.find(clinic => clinic.placeId === id));
					}

					let clinics = sector.clinics;
					if (clinics != null && clinics.length !== 0) {
						let localizedSector = _localizeSector(sector, locale);
						localizedSector.clinics = clinics.sort(
							(a, b) => sector.clinicIds.indexOf(a.placeId) - sector.clinicIds.indexOf(b.placeId)
						);
						result.push(localizedSector);
					}
				});

				callback(null, result);
			});

		}

	], callback);
}
module.exports.getSectorsWithClinics = getSectorsWithClinics;

/**
 * Gets the installations that are related to the place identified by `userPlaceId`
 * Use sectors for lookup
 * Calls back with an error if `userPlaceId` is not a valid place ID or if it is inactive.
 *
 * @param {String} userPlaceId Work place ID the of the user. Must be a clinic.
 * @param {Function} callback Callback
 */
function getInstallationsForClinicFromSectors(userPlaceId, callback){

	Place.aggregate([
		{
			$match: { placeType: {$eq: placeTypes.hospital} }
		},
		{
			$unwind: "$sectorIds"
		},
		{
			$lookup: {
				from: "sectors",
				localField: "sectorIds",
				foreignField: "sectorId",
				as: "sectors",

			}
		},
		{
			$match:{
				"sectors.clinicIds": { $in: [userPlaceId] }
			}
		},
		{
			$group: {
				_id : "$placeId",
				placeId : { $first: '$placeId' },
				name : { $first: '$name' }
			}
		},
		{
			$sort: {
				placeId: 1
			}
		},
		{
			$project: {
				_id: 0,
				placeId: 1,
				name: 1
			}
		}
	], callback);
}
module.exports.getInstallationsForClinicFromSectors = getInstallationsForClinicFromSectors;

/**
 * Gets all the places which have their `registrable` property set to true (sorted by description).
 * @param {Function} callback
 */
function getRegistrablePlaces(callback) {
	Place.find({registrable: true}).select({'_id' : 0,  'placeId' : 1, 'name' : 1, 'description' : 1, 'placeType' : 1, 'region': 1}).sort([['description', 1]]).exec(callback);
}
module.exports.getRegistrablePlaces = getRegistrablePlaces;

/**
 * Verifies if a place is registrable or not.
 * @param {String} placeId
 * @param {Function} callback
 */
function isPlaceRegistrable (placeId, callback) {
	Place.findOne({placeId: placeId}, {'registrable': 1, 'active': 1}, function (err, place) {
		if (err) {
			callback(err);
		} else {
			callback(null, place.registrable);
		}
	});
}
module.exports.isPlaceRegistrable = isPlaceRegistrable;

/**
 * Gets all places matching the specified place types (sorted by name).
 *
 * @param {Array} placesType Place types to include in the results.
 * @param {Object} select Fields to select.
 * @param {Object} sort Sort On Fields.
 * @param {Function} callback Callback function.
 */
module.exports.getPlacesByTypes = (placesType, select, sort, callback) => {
	const query = Place.find({
		placeType: { $in: placesType },
		active: true
	});

	if (select) {
		query.select(select);
	}

	if (sort) {
		query.sort(sort);
	}

	query.lean().exec(callback);
}

/**
 * Gets all places matching the specified match criteria (sorted by sort criteria).
 * @param {Object} [match] match object for query.
 * @param {Object} [select] Fields to select.
 * @param {Object} [sort] Sort On Fields.
 */
function getPlaces(match, select, sort, callback) {
	let query = (match) ? Place.find(match) : Place.find({});

	if (select) {
		query.select(select);
	}

	if (sort) {
		query.sort(sort);
	}

	query.lean().exec(callback);
}
module.exports.getPlaces = getPlaces;

/**
 * Gets if place is active in the system.
 * @param {string} placeId Place id to look for.
 * @return {Boolean} true if place found is active, false if not.
 */
module.exports.isPlaceActive = (placeId, callback) => {
	//If it's an admin, we assume the virtual place is active
	if (placeId === '00') {
		return callback(null, true);
	}

	Place.findOne({
		placeId: placeId,
		active: { $eq: true }
	}, (err, placeFound) => {
		if (err) {
			callback(err, null);
		} else {
			callback(null, !!placeFound);
		}
	});
}

/**
 * Gets if clinic supports pandemic cases.
 * @param {string} placeId Place id to look for.
 * @return {Boolean} true if place accepts pandemic, false if not.
 */
 module.exports.isPlacePandemic = (placeId, callback) => {
	Place.findOne({
		placeId: placeId,
		supportPandemic: { $eq: true }
	}, (err, placeFound) => {
		if (err) {
			callback(err, null);
		} else {
			callback(null, !!placeFound);
		}
	});
}

//region Gestion des cliniques


/**
 * Modifies holidays and punctual Closures of an clinic.
 * @param {string} idClinic
 * @param {Object} modifiedDates {holidays: Array, punctualClosures: Array}
 * @param {string} tzid, timezone.
 * @param {Function} callback
 */
function updatePlaceHolidays (idClinic, modifiedDates, tzid, callback) {

	let holidaysToAdd = [];
    let punctualsToAdd = [];

    if (modifiedDates.holidays) {
        for (let i = 0; i < modifiedDates.holidays.length; i++) {
            if (modifiedDates.holidays[i] != "" && modifiedDates.holidays[i] != undefined) {
                holidaysToAdd[i] = moment.tz(modifiedDates.holidays[i], tzid).toDate();
            }
        }
    }

    if (modifiedDates.punctualClosures) {
        for (let i = 0; i < modifiedDates.punctualClosures.length; i++) {
            if (modifiedDates.punctualClosures[i] != "" && modifiedDates.punctualClosures[i] != undefined) {
                punctualsToAdd[i] = moment.tz(modifiedDates.punctualClosures[i], tzid).toDate();
            }
        }
    }
	//Allow one and only one holiday date in collection, but allow multiple punctualClosures timeslots(multiSlot)
	Place.updateOne(
		{placeId: idClinic},
		{
			$addToSet: {
				holidays: {
					$each: holidaysToAdd
				}
			},
			$push: {
				punctualClosures: {
					$each: punctualsToAdd
				}
			}
		},
		{},
		function (err, result) {
			if (err) {
				callback(err, null);
			} else {
				callback(null, result.nModified === 1);
			}
		}
	);
}
module.exports.updatePlaceHolidays = updatePlaceHolidays;

/**
 * Closes all the opened slots of a specified day of a clinic.
 * @param {String} idClinic Clinic's ID.
 * @param {Array} timeSlotsToClose [DateTime] of the timeslots we have to close.
 * @param {Array} punctualOpeningsToRemove [DateTime] of the punctualOpenings we have to remove.
 * @param {Object} i18n Localized messages object.
 * @param {Function} callback Callback's function.
 */
function _closeAllDay (idClinic, timeSlotsToClose, punctualOpeningsToRemove, timezone, i18n, callback) {
	async.waterfall([
		(callback) => {
			//validate timeslotsToclose in case of rdv taken
			rdvManager.doesExistByClinicIdAndRdvTime(idClinic, timeSlotsToClose, timezone, (err, result) => {
				if (result) {
					callback(new ReorientationError(
						errorCodes.AlreadyTaken,
						`One of the time slot has already an appoinment taken for the clinic with a 'placeId' of '${idClinic}'.`,
						i18n.__('_ERR_TIMESLOT_ALREADY_TAKEN', idClinic),
						409
					));
				} else {
					callback(err, timeSlotsToClose, punctualOpeningsToRemove);
				}
			});
		},
		(timeSlotsToClose, punctualOpeningsToRemove, callback) => {
			let count = 0;

			async.whilst(
				() => count < punctualOpeningsToRemove.length,
				(callback) => removePlacePunctualOpening(idClinic, moment.tz(punctualOpeningsToRemove[count], timezone).toDate(), (err, result) => { count++; callback(err, result); }),
				(err) => callback(err, timeSlotsToClose, punctualOpeningsToRemove)
			);
		},
		(timeSlotsToClose, punctualOpeningsToRemove, callback) => updatePlaceHolidays(idClinic, { punctualClosures: timeSlotsToClose }, timezone, (err, res) => {
			err ? callback(err) : callback(null, timeSlotsToClose, punctualOpeningsToRemove);
		})
	], callback);
}
module.exports.closeAllDay = _closeAllDay;

/**
 * Removes an holiday from de DB.
 *
 * @param {String} idClinic Clinic's id
 * @param {String} dateToRemove Date of the holiday which has to be removed
 * @param {Response} res Express response object
 * @param {Function} callback Callback's function
 */
module.exports.removePlaceHoliday = (idClinic, dateToRemove, res, callback) => {
	Place.updateOne(
		{ placeId: idClinic },
		{
			$pull: {
				holidays: dateToRemove
			}
		}, (err, result) => {
			if (err) {
				callback(err, null);
			} else {
				//TODO add code to manage a holiday that is already deleted
				callback(null, result);
			}
		}
	);
}

/**
 * Removes a punctual closure for a clinic (two steps update since $pull on one item is currently not possible
 *
 * @param {String} idClinic Clinic's id
 * @param {String} dateToRemove Date of the holiday which has to be removed
 * @param {Function} callback Callback's function
 */
module.exports.removePlacePunctual = (idClinic, dateToRemove, callback) => {
	async.waterfall([
		(callback) => {
			Place.updateOne(
				{
					placeId: idClinic,
					punctualClosures: dateToRemove
				},
				{
					$unset: {
						"punctualClosures.$" : ''
					}
				},
				{},
				callback
			)
		},
		(result, callback) => {
			Place.updateOne(
				{
					placeId:idClinic
				},
				{
					$pull: {
						punctualClosures: null
					}
				},
				{},
				callback
			)
		}
	], callback);
}


/**
 * Gets blocked time slots (holidays, punctual closures and punctual openings) between two dates in a clinic's
 * schedule.
 *
 * Calls back with an object that contains three sorted arrays of dates: `holidays`, `punctualClosures` and `punctualOpenings`.
 *
 * @param {String} clinicId Requested clinic ID.
 * @param {Object} dates Requested date interval. An object with `dateFrom` and `dateTo` properties.
 * @param {String} tzid User's timezone.
 * @param {Function} callback Function callback.
 */
module.exports.getBlockedSchedules = (clinicId, dates, tzid, callback) => {
	const getDateFrom = () =>  (dates.dateFrom) ? moment.tz(dates.dateFrom, tzid).startOf('day'): moment.tz(['2015'], tzid).startOf('year');
	const getDateTo = () => (dates.dateTo) ? moment.tz(dates.dateTo, tzid).endOf('day') : moment.tz(tzid).endOf('year').add(10,'year');
	const interval = {
		dateFrom: getDateFrom(),
		dateTo: getDateTo()
	};

	getPlacesByIdWithFilteredDateInterval([clinicId], interval, false, false, (error, places) => {
		if (error) {
			callback(error, null);
		} else {
			function compareMoments(a, b) { return a - b; }

			const blockedSchedules = {
				holidays: places[0].holidays ? places[0].holidays.sort(compareMoments) : [],
				punctualClosures: places[0].punctualClosures ? places[0].punctualClosures.sort(compareMoments) : [],
				punctualOpenings: places[0].punctualOpenings ? places[0].punctualOpenings.sort(compareMoments) : []
			}

			callback(null, blockedSchedules);
		}
	});
};

/**
 * Verifies if some dates are blocked by some punctual closures.
 * @param {String} idClinic Clinic's id
 * @param {String[]} dateTimeToCheck List of dates to be verified
 * @param {string} tzid, timezone
 * @param {number} nbrAppointmentsAllowed, nbr of appointment allowed for that timeslot
 * @param {Function} callback Callback's function
 */
function isTimeSlotBlocked (idClinic, dateTimeToCheck,  tzid, nbrAppointmentsAllowed, callback) {
	_hasDatesBlocked(AMENDMENTS.CLOSURE, idClinic, dateTimeToCheck, tzid, nbrAppointmentsAllowed, callback);
}
module.exports.isTimeSlotBlocked = isTimeSlotBlocked;

/**
 * Verifies if some dates are unblocked by some punctual openings.
 * @param {String} idClinic Clinic's id
 * @param {String[]} dateTimeToCheck List of dates to be verified
 * @param {string} tzid, timezone
 * @param {Number} nbrAppointmentsAllowed, nbr of appointment for that timeslot.
 * @param {Function} callback Callback's function
 */
function isTimeSlotUnblocked (idClinic, dateTimeToCheck,  tzid,nbrAppointmentsAllowed, callback) {
	_hasDatesBlocked(AMENDMENTS.OPENING, idClinic, dateTimeToCheck, tzid, nbrAppointmentsAllowed, callback);
}
module.exports.isTimeSlotUnblocked = isTimeSlotUnblocked;

/**
 * Verifies if clinic has already a holiday for a specific clinic at a specific datetime, or any datetime[] supplied.
 * @param {String} idClinic
 * @param {DateTime, Datetime[]} dateTimeToCheck, Datetime or DateTime[] of dateTime To Check
 * @param {string} tzid, timezone
 * @param {Function} callback
 */
function doesClinicHasAlreadyAHoliday (idClinic, dateTimeToCheck, tzid, callback) {
	_hasDatesBlocked(AMENDMENTS.HOLIDAY, idClinic, dateTimeToCheck, tzid, null, callback);
}
module.exports.doesClinicHasAlreadyAHoliday = doesClinicHasAlreadyAHoliday;

/**
 * Verifies if some dates are blocked/unblocked by some punctual closures/openings or holidays.
 * Generic function for `isTimeSlotBlocked` and `isTimeSlotUnblocked`.
 * @param {Amendment} searchingBlockedSlot Indicates wether it's a search for blocked slots, unblocked slots or holidays
 * @param {String} idClinic Clinic's id
 * @param {String[]} dateTimeToCheck List of dates to be verified
 * @param {string} tzid, timezone
 * @param {number} nbrAppointmentsAllowed, optional nbr of appointment allowed for that timeslot
 * @param {Function} callback Callback's function
 */
function _hasDatesBlocked (amendment, idClinic, dateTimeToCheck, tzid, nbrAppointmentsAllowed, callback) {
	let toCheck = [];

	if (dateTimeToCheck instanceof Array) {
		dateTimeToCheck.forEach(function (dateTime) {
			toCheck.push(moment.tz(dateTime, tzid).toDate());
		});
	} else {
		toCheck.push(moment.tz(dateTimeToCheck, tzid).toDate());
	}

	const matchCondition = { 'placeId': idClinic };
	const filterCondition = { $in: [ "$$item", toCheck] };

	Place.aggregate([
		{
			'$match': matchCondition
		},
		{
			'$project': {
				'punctualClosures': {
					$filter: {
						input: "$punctualClosures",
						as: "item",
						cond: filterCondition
					}
				},
				'holidays': {
					$filter: {
						input: "$holidays",
						as: "item",
						cond: filterCondition
					}
				},
				'punctualOpenings': {
					$filter: {
						input: "$punctualOpenings",
						as: "item",
						cond: filterCondition
					}
				}
			}
		}
	]).exec((err, places) => {
		if (err) {
			callback(err, null);
		} else {
			let placeResult;
			if (places && places.length){
				switch(amendment) {
					case AMENDMENTS.HOLIDAY:
						placeResult = (places[0].holidays ? places[0].holidays.length > 0 : false);
						break;
					case AMENDMENTS.CLOSURE:
					case AMENDMENTS.OPENING:
						const availableTimeSlots = nbrAppointmentsAllowed + (places[0].punctualOpenings ? places[0].punctualOpenings.length : 0) - (places[0].punctualClosures ? places[0].punctualClosures.length : 0);
						placeResult = {
							isTimeSlotBlocked: (availableTimeSlots < 0),
							availableTimeSlots: availableTimeSlots
						};
						break;
				}

				callback(null, placeResult);
			} else {
				callback(null, false);
			}
		}
	});
}

/**
 * Add a punctualOpening for a place.
 * @param {String} idClinic
 * @param {DateTime} dateToAdd, Datetime To Add
 * @param {Function} callback
 */
function addPlacePunctualOpening (idClinic, dateToAdd, callback) {
	Place.updateOne(
		{ placeId: idClinic },
		{
			$push: {
				punctualOpenings: dateToAdd
			}
		}, callback );
}
module.exports.addPlacePunctualOpening = addPlacePunctualOpening;

/**
 * Removes a punctualOpening for a place.
 *
 * @param {String} idClinic	Clinic's ID.
 * @param {DateTime} dateToRemove Datetime to remove.
 * @param {Function} callback Callback's function.
 */
function removePlacePunctualOpening (idClinic, dateToRemove, callback) {
	async.waterfall([
		(callback) => {
			Place.updateOne(
				{
					placeId: idClinic,
					punctualOpenings: dateToRemove
				},
				{
					$unset: {
						"punctualOpenings.$" : ''
					}
				},
				{},
				callback
			)
		},
		(result, callback) => {
			Place.updateOne(
				{
					placeId:idClinic
				},
				{
					$pull: {
						punctualOpenings: null
					}
				},
				{},
				callback
			)
		}
	], callback);
}
module.exports.removePlacePunctualOpening = removePlacePunctualOpening;

/**
 * Removes the given punctual closures, punctual openings and holiday for a clinic.
 * @param {String} idClinic Clinic's ID on which to reset the schedule
 * @param {Object} documentsToRemove Object that contains 3 fields : { punctualOpenings: [String], punctualClosures: [String], holidays: [String] }
 * @param {Function} callback
 */
function resetSchedule (idClinic, documentsToRemove, callback) {
	Place.updateOne(
		{ placeId: idClinic },
		{
			$pull: {
				punctualOpenings: { $in: documentsToRemove.punctualOpenings },
				punctualClosures: { $in: documentsToRemove.punctualClosures },
				holidays: { $in: documentsToRemove.holidays }
			}
		}, callback);
}
module.exports.resetSchedule = resetSchedule;

//endregion

//region Utils public functions

/**
 * Gets all the place IDs of the place having the specified `placeId` and all its dependant places (children).
 * @param {String} placeId Place ID at the root of the desired hierarchy.
 * @param {Function} callback
 */
function getPlacesAndDependents(placeId, callback) {
	//case of admin return all places ids
	if (placeId === "00") {
		Place.find({}).select({ placeId: 1, sisterClinics: 1, _id: 0 }).exec((err, places) => {
			if (err) {
				callback(err, null);
			} else {
				//extract placeId from places
				let results = [];
				places.forEach((place) => {
					results.push(place.placeId);
					results = results.concat(place.sisterClinics);
				});
				callback(null, results);
			}
		});
	} else {
		Place.aggregate([
			{
				$match: {
					placeId: { $eq: placeId }
				}
			},
			{
				$graphLookup: {
					from: "places",
					startWith: "$childPlaces",
					connectFromField: "childPlaces",
					connectToField: "placeId",
					maxDepth: 1,
					as: "placesHierarchy"
				}
			},
			{
				$project: {
					"_id": 0,
					"placeId": 1,
					"sisterClinics": 1,
					"placesHierarchy.placeId": 1,
					"placesHierarchy.sisterClinics": 1
				}
			}
		]).exec((err, places) => {
			if (err) {
				callback(err, null);
			} else {
				// Extract placeId from places and place.placesHierarchy
				let results = [];

				places.forEach((place) => {
					results.push(place.placeId);

					if (place.sisterClinics && place.sisterClinics.length) {
						results = results.concat(place.sisterClinics);
					}
					place.placesHierarchy.forEach((dependent) => {
						results.push(dependent.placeId);

						if (dependent.sisterClinics && dependent.sisterClinics.length) {
							results = results.concat(dependent.sisterClinics);
						}
					});
				});

				callback(null, results);
			}
		});
	}
}
module.exports.getPlacesAndDependents = getPlacesAndDependents;

/**
 * Checks if a place having the specified `placeId` exists.
 * @param {String} placeId
 * @param {Function} callback
 */
function doesPlaceExist (placeId, callback) {
	Place.findOne({
		placeId: placeId
	}, {
		_id: 1
	}, (err, place) => {
		callback(err, place != null);
	});
}
module.exports.doesPlaceExist = doesPlaceExist;

/**
 * Gets the root place (ciusss) of a place.
 * @param {String} placeId
 * @param {Function} callback
 */
function getRootPlaceId (placeId, callback) {
	Place.aggregate([
		{
			$match: {
				placeId: {$eq: placeId}
			}
		},
		{
			$graphLookup: {
				from: "places",
				startWith: "$parentPlaces",
				connectFromField: "parentPlaces",
				connectToField: "placeId",
				maxDepth: 2,
				as: "placesHierarchy"
			}
		},
		{
			$project: {
				_id: 0,
				placeId: 1,
				'placesHierarchy.placeId': 1,
				'placesHierarchy.parentPlaces': 1
			}
		}
	]).exec((err, places) => {
		if (err) {
			callback(err);
		} else {
			let rootId = placeId;
			// Check placesHierarchy until we find an item with no parents.
			places.forEach((place) => {
				place.placesHierarchy.forEach((parent) => {
					if (parent.parentPlaces.length === 0) {
						rootId = parent.placeId;
					}
				});
			});
			callback(null, rootId);
		}
	});
}
module.exports.getRootPlaceId = getRootPlaceId;

/**
 * Save planned hours of a clinic.
 * @param {String} idClinic
 * @param {Object} plannedHours
 * @param {Function} callback
*/
function savePlannedHours(idClinic, plannedHours, callback){
	async.waterfall([
		//try to update first
		function updatePlannedHours(callback) {
			Place.findOneAndUpdate(
				{ placeId: idClinic, "plannedHours.modificationApplied": false },
				{
					$set: {
						"plannedHours": plannedHours
					}
				}, callback);
		},
		function insertPlannedHours(result, callback) {
			//update did not work, so insert instead
			if (result == null) {
				Place.findOneAndUpdate(
					{ placeId: idClinic },
					{
						$addToSet: {
							"plannedHours": plannedHours
						}
					}, callback);
			} else {
				callback(null, result);
			}
		}
	], callback);
 }
module.exports.savePlannedHours = savePlannedHours;

/**
 * Apply planned hours of a clinic.
 * @param {String} idClinic
 * @param {String} userApproved (which user approved the schedule)
 * @param {date} effectiveDate (the date which the approved schedule will start (tzid of the user approving)
 * @param {String} tzid (user institution time zone)
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback
 */
function applyPlannedHours(idClinic, userApproved, effectiveDate, tzid, i18n, callback){
	async.waterfall([
		//get plannedHours and schedule
		function getPlannedHoursAndSchedule(callback) {
			Place.findOne(
				{
					placeId: idClinic,
				},
				{
					plannedHours: 1,
					schedules: 1,
					_id: 0
				}).exec((err, place) => {
				if (err) {
					callback(err);
				} else {
					if (place && place.plannedHours && place.schedules) {
						const filteredPlannedHours = place.plannedHours.filter((element) => !element.modificationApplied);
						const filteredSchedules = place.schedules.filter((element) => moment(element.dateFrom).isBefore(moment(effectiveDate)) && moment(element.dateTo).isAfter(moment(effectiveDate)));

						// Raise error if missing info
						if (filteredPlannedHours.length && filteredSchedules.length === 1) {
							callback(null, filteredPlannedHours[0], filteredSchedules[0]);
						} else if (filteredSchedules.length === 0 && filteredPlannedHours.length === 0) {
							callback(new ReorientationError(
								errorCodes.MissingPlannedHoursOrSchedule,
								`Clinic having ID "${ idClinic }" has no plannedHours or schedule defined`,
								i18n.__('_ERR_MISSING_PLANNED_HOURS_OR_SCHEDULE', idClinic),
								404
							));
						} else if (filteredPlannedHours.length === 0) {
							callback(new ReorientationError(
								errorCodes.MissingPlannedHours,
								`Clinic having ID "${ idClinic }" has no plannedHours defined`,
								i18n.__('_ERR_MISSING_PLANNED_HOURS', idClinic),
								404
							));
						} else if (filteredSchedules.length === 0 || filteredSchedules.length > 1) {
							callback(new ReorientationError(
								errorCodes.ConflictWithSchedules,
								`Clinic having ID "${ idClinic }" has conflict with former schedules for new schedule set at "${ effectiveDate }"`,
								i18n.__('_ERR_PLANNED_HOURS_CONFLICT_WITH_SCHEDULE', idClinic, effectiveDate),
								409
							));
						}
					} else {
						callback(new ReorientationError(
							errorCodes.MissingPlannedHoursOrSchedule,
							`Clinic having ID "${ idClinic }" has no plannedHours or schedule defined`,
							i18n.__('_ERR_MISSING_PLANNED_HOURS_OR_SCHEDULE', idClinic),
							404
						));
					}
				}
			})
		},
		// Update plannedHours (set modificationApplied to true, to prevent multiple access )
		function updatePlannedHours(plannedHours, schedule, callback) {
			Place.findOneAndUpdate(
				{
					placeId: idClinic,
					"plannedHours._id": plannedHours._id
				},
				{
					$set: {
						"plannedHours.$.effectiveDate": moment.tz(effectiveDate, tzid).startOf('day').toDate(),
						"plannedHours.$.modificationApplied": true
					}
				},{
					new: true
				}).exec((err, result) => {
					if (err){
						callback(err);
					} else {
						callback(null, result.plannedHours[0], schedule);
					}
			});
		},
		// Update current schedule dateTo.
		function updateLatestSchedule(plannedHours, schedule, callback) {
			// Set dateTo of current schedule.
			const effectiveDate = moment.tz(plannedHours.effectiveDate, tzid);
			const dateTo = effectiveDate.subtract(1, 'day').endOf('day').toDate();
			// Since there is only one schedule that match update is good
			// we need to find the schedule previous to current schedule.
			Place.findOneAndUpdate(
				{
					placeId: idClinic,
					'schedules._id': schedule._id
				},
				{
					$set: {
						"schedules.$.dateTo": dateTo
					}
				},
				{
					new: true
				}).exec((err, result) => {
					if (err){
						callback(err);
					} else {
						const updatedPreviousSchedule = result.schedules.find(sche => sche._id.equals(schedule._id));

						callback(null, plannedHours, updatedPreviousSchedule);
					}
			});
		},
		// Insert plannedHours in Schedule
		function insertPlannedHours(plannedHours, previousSchedule, callback) {
			const newSchedule = {
				_id: new mongoose.Types.ObjectId(),
				hours: plannedHours.hours,
				blockedHours: plannedHours.blockedHours,
				multipleSlots: plannedHours.multipleSlots,
				openSlotAgreementAmount: plannedHours.openSlotAgreementAmount,
				patientLimit: plannedHours.patientLimit,
				unknownPatientLimit: plannedHours.unknownPatientLimit,
				dateFrom: plannedHours.effectiveDate,
				dateTo: moment.tz(tzid).year(9998).endOf("year").toDate(),
				approvalAt: moment().toDate(),
				approvedBy: userApproved,
				modifiedAt:  plannedHours.modifiedAt,
				modifiedBy:  plannedHours.modifiedBy
			};

			Place.findOneAndUpdate(
				{ placeId: idClinic },
				{ $addToSet: { "schedules": newSchedule } },
				(err, result) => callback(err, plannedHours, newSchedule, previousSchedule));
		},
		// Update plannedHours (set modificationApplied to true)
		function removePlannedHours(plannedHours, newSchedule, previousSchedule, callback) {
			Place.findOneAndUpdate(
				{ placeId: idClinic, },
				{ $set: { "plannedHours": [] } },
				(err, result) => callback(err, plannedHours, newSchedule, previousSchedule));
		}
	],
	(err, plannedHours, newSchedule, previousSchedule) => {
		if (err) {
			callback(err);
		} else {
			callback(
				null, {
					plannedHours: plannedHours,
					newSchedule: newSchedule,
					previousSchedule: previousSchedule
				}
			);
		}
	});
}
module.exports.applyPlannedHours = applyPlannedHours;

/**
 * Gets the Exclusion Blocks with their pathologies of a clinic.
 * @param {String} placeId
 * @param {String} locale
 * @param {Function} callback
 */
function getExclusionBlocksByPlaceID (clinicId, locale, callback) {
	Place.aggregate([
		{
			$match: {
				placeId: {$eq: clinicId}
			}
		},
		{
			$unwind:'$excludedPathologies'
		},
		{
			$lookup: {
				from: 'exclusion_blocs',
				localField: 'excludedPathologies.blocId',
				foreignField: 'blocId',
				as: 'exclusionBlocsDetails'
			}
		},
		{
			$unwind:'$exclusionBlocsDetails'
		},
		{
			$lookup: {
				from: 'complaints',
				localField: 'excludedPathologies.pathologyId',
				foreignField: 'complaintId',
				as: 'complaintDetails'
			}
		},
		{
			$unwind:'$complaintDetails'
		},
		{
			$group: {
				_id: {placeId: '$placeId', blocId: '$exclusionBlocsDetails.blocId'},
				placeId: { '$first': '$placeId' },
				blocId: { '$first': '$exclusionBlocsDetails.blocId' },
				name: {'$first': '$exclusionBlocsDetails.language.' + locale + '.name'},
				neededRessources: { '$first': '$exclusionBlocsDetails.language.' + locale + '.neededRessources' },
				complaints: {
					$push: {
						complaintId: '$complaintDetails.complaintId',
						name:  '$complaintDetails.language.' + locale + '.name',
						active: '$excludedPathologies.active'
					}
				}
			}
		},
		{
			$sort: { placeId:1, blocId: 1 }
		},
		{
			$project: {
				_id: 0
			}
		}]).exec(callback);
}
module.exports.getExclusionBlocksByPlaceID = getExclusionBlocksByPlaceID;

/**
 * Adds given exclusion blocs to the given clinic.
 * @param {string} clinicId The clinic's ID for which we want to add exclusion blocs
 * @param {Array<String>} exclusionBlocs Exclusion block IDs
 * @param {Function} callback
 */
function addExclusionBlocs(clinicId, exclusionBlocs, callback) {
	async.waterfall([
		//get exclusionBlocs for clinic already in collection
		function getExclusionBlocsForClinic(callback) {
			Place.findOne(
				{
					placeId: clinicId
				},
				{
					_id: 0,
					placeId: 1,
					excludedPathologies: 1
				}, callback )
		},
		function filterExclusionBlocsForClinic(clinic, callback) {
			//return diff beetween existing and new
			let exclusionBlocsToAdd;
			if (clinic.excludedPathologies && clinic.excludedPathologies.length) {
				exclusionBlocsToAdd = exclusionBlocs.filter(item => {
					return clinic.excludedPathologies.some(existing => {
						return !(item.blocId === existing.blocId && item.pathologyId === existing.pathologyId);
					})
				});
			} else {
				exclusionBlocsToAdd = exclusionBlocs;
			}
			callback(null, exclusionBlocsToAdd);
		},
		function addNewExclusionBlocsToClinic(exclusionBlocsToAdd, callback) {
			Place.updateOne(
				{
					placeId: clinicId
				},
				{
					$addToSet: {
						excludedPathologies: {
							$each: exclusionBlocsToAdd
						}
					}
				}, callback);
		}
	], callback);
}
module.exports.addExclusionBlocs = addExclusionBlocs;

/**
 * Removes given exclusion blocs from the given clinic.
 * @param {string} clinicId The clinic's ID for which we want to add exclusion blocs
 * @param {Array<string>} blocIds Exclusion blocks ID
 * @param {Function} callback
 */
function removeExclusionBlocs (clinicId, blocIds, callback){
	Place.updateOne(
		{
			placeId: clinicId
		},
		{
			$pull: {
				excludedPathologies: { blocId: { $in: blocIds } }
			}
		}, callback);
}
module.exports.removeExclusionBlocs = removeExclusionBlocs;
//endregion

//region Fonctions utilitaires

function _localizeSector(sector, locale) {
	let localized = Object.assign(
		{
			sectorId: sector.sectorId,
			supportPandemic:  sector.supportPandemic,
			clinicIds: sector.clinicIds || []
		},
		// It is important to check for the type of `language` because it is a Map (as per the document schema
		// definition), but if it has gone through an aggregation pipeline, it could have been transformed in a plain
		// Object.
		sector.language instanceof Map ? sector.language.get(locale.slice(0,2)) : sector.language[locale.slice(0,2)]
	);

	return localized;
}

//endregion

/**
 * Updates fields with values for the place.
 *
 * @param {String} placeId ID of the place that will be updated.
 * @param {Dictionnary} updates Contains the fields/values that will be updated.
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback Callback function.
 */
function updateBasicInfos(placeId, updates,i18n, callback) {
	Place.updateOne(
		{
			placeId: placeId,
		},
		{
			$set: updates
		}, (err, result) => {
			if(err) {
				//customize error in case of duplicated key (case placeId and name)
				if (err.code === 11000 && err.keyPattern.hasOwnProperty('name')){
					callback(new ReorientationError(
						errorCodes.DuplicatedKey,
						`There is already a document with the unique value '${updates.name}' for the field "name".`,
						i18n.__('_ERR_PLACE_DUPLICATED_KEY', updates.name),
						409
					));
				} else {
					callback(err);
				}
			} else {
				callback(null, result);
			}
		});
}
module.exports.updateBasicInfos = updateBasicInfos;

/**
 * Deletes a clinic's schedule. It also changes the last-before schedule's dateTo to infinite time.
 *
 * @param {String} placeId The clinic's ID.
 * @param {String} scheduleId The schedule's ID that has to be deleted.
 * @param {String} tzid Related timezone.
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback Callback's function.
 */
function deleteSchedule(placeId, scheduleId, tzid, i18n, callback) {
	async.waterfall([
		// Retrieving the place for which we'll make the schedules changes.
		(callback) => getPlaceById(placeId, null, i18n, (err, place) => callback(err, place)),
		(place, callback) => {
			if (place.plannedHours && place.plannedHours.length > 0) {
				const cantDeleteScheduleError = new ReorientationError(
					errorCodes.AvailablePlannedHours,
					`Can't delete the schedule. There is at least one pending plannedHours available for clinic #${place.placeId}.`,
					i18n.__('_ERR_SCHEDULE_UNABLE_TO_DELETE_PLANNED_HOURS_PENDING', placeId),
					409
				);
				callback(cantDeleteScheduleError);
			} else {
				callback(null, place);
			}
		},
		(place, callback) => {
			// Retrieve the dateFrom of the schedule we will remove.
			const scheduleToDelete = place.schedules.find(schedule => schedule._id.toString() === scheduleId);

			if (!scheduleToDelete) {
				const error = new ReorientationError(
					errorCodes.MissingSchedule,
					`"No schedule with ID "${ scheduleId }" exists for clinic having ID ${placeId}`,
					i18n.__('_ERR_SCHEDULE_DOES_NOT_EXIST', scheduleId, placeId),
					404
				);
				callback(error);
			} else if (moment.tz(scheduleToDelete.dateFrom, tzid).isSameOrBefore(moment().add(1, 'day').startOf('day') )) {		//If schedule already available
				const error = new ReorientationError(
					errorCodes.UnableToDelete,
					`Cannot delete already available schedule with ID "${ scheduleId }" for clinic having ID "${ placeId }"`,
					i18n.__('_ERR_SCHEDULE_UNABLE_TO_DELETE', scheduleId, placeId),
					400
				);
				callback(error);
			} else {
				const dateFromModified = moment.tz(scheduleToDelete.dateFrom, tzid).subtract(1, 'day').endOf('day');

				// Changing the dateTo of the last before schedule to "infinite".
				let modifiedSchedule = null;
				place.schedules = place.schedules.map(schedule => {
					if (moment.tz(schedule.dateTo, tzid).diff(dateFromModified, 'day') === 0) {
						schedule.dateTo = moment.tz(tzid).year(9998).endOf('year').toDate();
						modifiedSchedule = schedule;
					}

					return schedule
				});

				// Remove the desired schedule.
				place.schedules = place.schedules.filter(schedule => schedule._id.toString() !== scheduleId);

				callback(null, place.schedules, scheduleToDelete, modifiedSchedule);
			}
		},
		(schedules, deletedSchedule, modifiedSchedule, callback) => {	// Update the place with the new schedules.
			Place.updateOne({
				placeId: placeId
			}, {
				schedules: schedules
			}, (err, updateRes) => callback(err, updateRes, deletedSchedule, modifiedSchedule));
		}
	], (err, result, deletedSchedule, modifiedSchedule) => {
		if (err) {
			callback(err);
		} else {
			callback(null, result, deletedSchedule, modifiedSchedule);
		}
	});
}
module.exports.deleteSchedule = deleteSchedule;

/**
 * Deletes a clinic's planned hours.
 *
 * @param {String} placeId The clinic's ID.
 * @param {String} plannedHoursId The planned hours' ID that has to be deleted.
 * @param {Object} i18n Internationalization object.
 * @param {Function} callback Callback's function.
 */
function deletePlannedHours(placeId, plannedHoursId, i18n, callback) {
	async.waterfall([
		// Retrieving the place for which we'll make the planned hours changes.
		(callback) => getPlaceById(placeId, null, i18n, (err, place) => callback(err, place)),
		(place, callback) => {
			const plannedHoursToDelete = place.plannedHours.find(plannedHours => plannedHours._id.toString() === plannedHoursId);

			if (!plannedHoursToDelete) {	// No plannedHours found.
				const error = new ReorientationError(
					errorCodes.MissingPlannedHours,
					`Clinic having ID "${ placeId }" has no plannedHours defined`,
					null,
					404
				);
				callback(error);
			} else {
				// Remove the desired plannedHours from the list.
				place.plannedHours = place.plannedHours.filter(plannedHours => plannedHours._id.toString() !== plannedHoursId);

				callback(null, place.plannedHours, plannedHoursToDelete);
			}
		},
		(newPlannedHours, plannedHoursToDelete, callback) => {
			Place.updateOne({
				placeId: placeId
			}, {
				plannedHours: newPlannedHours
			}, (err, result) => callback(err, result, plannedHoursToDelete))
		}
	], (err, updateResult, deletedPlannedHours) => {
		if (err) {
			callback(err);
		} else {
			callback(null, updateResult, deletedPlannedHours);
		}
	})
}
module.exports.deletePlannedHours = deletePlannedHours;

/**
 * Gets the pending places.
 * @param {String} userRequesterLocation, Requested place ID
 * @param {Object} select fields to return
 * @param {Function} callback Callback function.
 */
module.exports.getPendingPlaces = (userRequesterLocation, select, callback) => {
	async.waterfall([
		(callback) => {
			getPlacesAndDependents(userRequesterLocation, callback);
		}, (placesToSearch, callback) => {
			const query = Place.find({
				placeId: { $in: placesToSearch },
				pending: true
			});

			if (select) {
				query.select(select);
			}

			query.lean().exec(callback);
		}
	], callback);
}

/**
 * Gets a pending place by ID.
 *
 * @param {String} placeId ID of the requested pending place.
 * @param {Function} callback Callback function.
 * @param {Object} i18n Localizer instance.
 * @returns A pending place object (Place schema).
 */
const getPendingPlaceById = (placeId, i18n, callback) => {
	Place.findOne({ placeId: placeId, pending: true }, (err, pendingPlace) => {
		if (err) {
			callback(err);
		} else if (!pendingPlace) {
			callback( new ReorientationError(
				errorCodes.NoSuchPlace,
				`Can not find a pending place with an ID of '${placeId}'.`,
				i18n.__('_ERR_PLACE_NOT_FOUND').replace('%s', placeId),
				404
			));
		} else {
			callback(null, pendingPlace);
		}
	});
}
module.exports.getPendingPlaceById = getPendingPlaceById;

/**
 * Deletes a pending place by ID.
 *
 * @param {String} placeId ID of the place to delete.
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback Callback function.
 */
module.exports.deletePendingPlaceById = (placeId, i18n,  callback) => {
	Place.deleteOne({ placeId: placeId, pending: true }, (err, result) => {
		if (err) {
			callback(err);
		} else if (result.deletedCount === 0) {
			callback(new ReorientationError(
				errorCodes.NoSuchPlace,
				`Can not find a pending place with an ID of '${placeId}'.`,
				i18n.__('_ERR_PLACE_NOT_FOUND').replace('%s', placeId),
				404
			));
		} else {
			callback(null, result);
		}
	});
}

/**
 * Gets the children places of a place by ID.
 *
 * @param {String} placeId A place's ID.
 * @param {Function} callback Callback's function.
 */
module.exports.getChildrenPlaces = (placeId, callback) => {
	Place.aggregate([
		{
			$match: {
				placeId: { $eq: placeId }
			}
		},
		{
			$graphLookup: {
				from: "places",
				startWith: "$childPlaces",
				connectFromField: "childPlaces",
				connectToField: "placeId",
				maxDepth: 0,
				as: "placesHierarchy"
			}
		},
		{
			$project: {
				"_id": 0,
				"placesHierarchy.placeId": 1,
				"placesHierarchy.name": 1,
				"placesHierarchy.description": 1
			}
		}
	]).exec((err, places) => {
		if (err) {
			callback(err, null);
		} else {
			if (places.length) {
				callback(null, places[0].placesHierarchy.sort((a, b) => utils.compareString(a, b, 'description')));
			} else {
				callback(null, []);
			}
		}
	});
}


/**
 * getNextPlaceId (get latest placeId by convertion of placeId to an integer).
 * @param {Function} callback Callback's function.
 */
function getNextPlaceId(callback){
	Place.aggregate([
		{
			$project: {
				_id: 0,
				placeId: 1
			}
		},
		{
			$addFields: {
				convertedPlaceId: { $toInt: "$placeId" }
			}
		},
		{
			$sort: {
				convertedPlaceId:-1,
			}
		},
		{
			$limit: 1
		}
	]).exec((err, places) => {
		if (err) {
			callback(err);
		} else {
			callback(null, (parseInt(places.length ? places[0].convertedPlaceId + 1 : "1") ).toString());
		}
	});
}
module.exports.getNextPlaceId = getNextPlaceId;

/**
 * Adds a place to the DB.
 *
 * @param {Object} payload The fields and values of the new place.
 * @param {Object} i18n Localized labels object.
 * @param {String} tzid Related timezone.
 * @param {Function} callback Callback function.
 */
function addPlace(payload, i18n, tzid, callback){
	const place = new Place({
		name: payload.name,
		description: payload.description,
		placeId: payload.placeId,
		address: payload.address,
		formattedAddress: payload.formattedAddress,
		phone: payload.phone,
		ownPatientOnly: payload.ownPatientOnly,
		parentPlaces: payload.parentPlaces,
		supportPandemic: payload.supportPandemic,
		appointmentType: payload.appointmentType,
		automaticClosureDelay: payload.automaticClosureDelay,
		creationStatuses: payload.creationStatuses,
		personalizedSpecification: payload.personalizedSpecification,
		placeType: "clinic",
		pending: true,
		registrable: false,
		active: false,
		schedules: [utils.getDefaultSchedule(tzid)],
		plannedHours: [],
		holidays: [],
		punctualClosures: [],
		punctualOpenings: [],
		excludedPathologies: [],
		childPlaces: [],
		sectorIds: [],
		sisterClinics: [],
		region: payload.region
	});

	place.save((err, place) => {
		if(err) {
			//customize error in case of duplicated key (case placeId and name)
			if (err.code === 11000 && err.keyPattern.hasOwnProperty('name')){
				callback(new ReorientationError(
					errorCodes.DuplicatedKey,
					`There is already a document with the unique value '${payload.name}' for the field "name".`,
					i18n.__('_ERR_PLACE_DUPLICATED_KEY', payload.name),
					409
				));
			} else if (err.code === 11000 && err.keyPattern.hasOwnProperty('placeId')){
				callback(new ReorientationError(
					errorCodes.DuplicatedKey,
					`There is already a document with the unique value '${payload.placeId}' for the field "placeId".`,
					i18n.__('_ERR_PLACE_DUPLICATED_KEY', payload.placeId),
					409
				));
			} else {
				callback(err);
			}
		} else {
			callback(null, place);
		}
	});
}
module.exports.addPlace = addPlace;

/**
 * add children to parents.
 * @param {Array} childrenIds array of child place Id.
 * @param {Array} parentIds array of parent place Id.
 * @param {Function} callback Callback's function.
 */
function addChildrenToParents(childrenIds, parentIds, callback) {
	Place.updateMany(
		{
			placeId: {$in: parentIds}
		},
		{
			$addToSet: {
				childPlaces: {
					$each: childrenIds
				}
			}
		}, callback
	)
}
module.exports.addChildrenToParents = addChildrenToParents;

/**
 * remove children from parents.
 * @param {Array} childrenIds, array of child place Id.
 * @param {Array} parentIds, array of parent place Id.
 * @param {Function} callback, Callback's function.
 */
function removeChildrenFromParents(childrenIds, parentIds, callback) {
	Place.updateMany(
		{
			placeId: { $in: parentIds }
		},
		{
			$pull: {
				childPlaces: {
					$in: childrenIds
				}
			}
		}, callback)
}
module.exports.removeChildrenFromParents = removeChildrenFromParents;

/**
 * Add a sectorIds for a place.
 * @param {String} placeId
 * @param {Integer[]} sectorIds, array of integer(or in case of an integer converted to array)
 * @param {Function} callback
 */
function addSectorIds(placeId, sectorIds, callback) {
	// Support single or multiple sectorIds.
	let sectorIdsToAdd = (sectorIds instanceof Array) ? sectorIds : [sectorIds];
	// Ensuring the sectorIds are Int.
	sectorIdsToAdd = sectorIdsToAdd.map(sectorId => parseInt(sectorId));

	Place.findOneAndUpdate(
		{ placeId: placeId },
		{
			$addToSet: {
				sectorIds: {
					$each: sectorIdsToAdd
				}
			}
		},
		{
			new: true
		}, callback);
}
module.exports.addSectorIds = addSectorIds;

/**
 * Checks whether hospitals have enabled the use of external systems or not.
 * @param {Array} hospitalIds
 * @param {Function} callback
 */
function usesExternalSystems(hospitalIds, callback) {
	Place.find(
		{
			placeId: { $in: hospitalIds }
		}, (err, places) => {
			if (err) {
				callback(err);
			} else {


				callback(null, places.some(place => place.useExternalSystems));
			}
		});
}
module.exports.usesExternalSystems = usesExternalSystems

/**
 * hasDoctorRedirection
 * @param {[String]} hospitalIds, id of the place.
 * @param {Function} callback, Callback's function.
 */
function hasDoctorRedirection(hospitalIds, callback) {
	Place.find(
		{
			placeId: { $in: hospitalIds },
		}, (err, places) => {
			if (err) {
				callback(err);
			} else {
				callback(null, places.some(place => place.useExternalSystems && place.doctorRedirection));
			}
		});
}
module.exports.hasDoctorRedirection = hasDoctorRedirection;


/**
 * getNbrAppointmentsAllowed, get nbr for time specified, return nbr of appointment
 * @param {String} clinicId, id of the place.
 * @param {date} timeTaken, datetime of timeslot to check.
 * @param {String} tzid Related timezone.
 * @param {Function} callback Callback function.
 */
function getNbrAppointmentsAllowed(clinicId, timeTaken, tzid, callback){
	const appointmentDateTime = moment.tz(timeTaken, tzid);
	const hour = moment.duration(appointmentDateTime.format('HH:mm')).asMinutes();

	async.waterfall([
		(callback) => {
			//check if we are on a holiday
			doesClinicHasAlreadyAHoliday(clinicId,  moment.tz(timeTaken, tzid).startOf('day'), tzid, callback);
		},
		(isAHoliday, callback) => {
			const dayName = (!isAHoliday) ? utilsDate.ShortDayNames[appointmentDateTime.day()] : 'holiday';

			Place.findOne({ placeId: clinicId }, {'schedules': 1},{},(err, place) => {
				if (err){
					callback(err, null);
				} else {
					let nbrAppointementsAllowed = 0;
					//check if we have a mutipleSlot confid for that day at that hour, if yes set nbrAppointementsAllowed
					if (place && place.schedules) {
						const filteredSchedules = place.schedules.find((item) => moment.tz(item.dateFrom,tzid).isBefore(appointmentDateTime) && moment.tz(item.dateTo, tzid).isAfter(appointmentDateTime));
						if (filteredSchedules && filteredSchedules.multipleSlots && filteredSchedules.multipleSlots[dayName]){
							const multipleSlotInfo = filteredSchedules.multipleSlots[dayName].find((item) => item.time === hour);
							if (multipleSlotInfo){
								nbrAppointementsAllowed = multipleSlotInfo.base - multipleSlotInfo.closed;
							} else {
								if (hour >= filteredSchedules.hours[dayName].open && hour < filteredSchedules.hours[dayName].close ){
									nbrAppointementsAllowed = (filteredSchedules.blockedHours[dayName].some((item) => item === hour)) ? 0 : 1;
								}
							}
						}
					}
					callback(null, nbrAppointementsAllowed);
				}
			});
		}
	], callback);

}
module.exports.getNbrAppointmentsAllowed = getNbrAppointmentsAllowed;

/**
 * setExcludedComplaintStatus, get nbr for time specified, return nbr of appointment
 * @param {String} clinicId, id of the place.
 * @param {date} timeTaken, datetime of timeslot to check.
 * @param {String} tzid Related timezone.
 * @param {Function} callback Callback function.
 */
function setExcludedComplaintActiveStatus(clinicId, blockId, complaintId, active, callback){
	Place.findOneAndUpdate(
		{
			placeId: clinicId,
			'excludedPathologies.blocId': blockId,
			'excludedPathologies.pathologyId': complaintId
		},
		{
			$set: {
				"excludedPathologies.$.active": active
			}
		},
		{
			new: true
		}, callback);
}
module.exports.setExcludedComplaintActiveStatus = setExcludedComplaintActiveStatus;
