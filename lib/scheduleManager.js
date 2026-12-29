const mongoose = require('mongoose');
const placeManager = require('../lib/placeManager');
const rdvManager = require('../lib/rdvManager');
const userManager = require('../lib/userManager');
const exclusionBlocManager = require('../lib/exclusionBlocManager');
const async = require('async');
const moment = require('moment-timezone');
const utilsDate = require('../lib/utilsDate');
const errorCodes = require('./errorCodes');
const ReorientationError = require('./ReorientationError');
const roleTypes = require('./roles').roleTypes;
const isPhoneRdvType = require('./rdvTypes').isPhoneRdvType;

/** The number of days that are considered when building a schedule. */
const ScheduleDayLength = 2;

/** The minimal time of day for a schedule (inclusive). */
const ScheduleStart = { hour: 7, minute: 0, second: 0, millisecond: 0 };

/** The maximal time of day for a schedule (inclusive). */
const ScheduleEnd = { hour: 21, minute: 0, second: 0, millisecond: 0 };

/** The length of time slots in a schedule. */
const ScheduleSlotDuration = moment.duration(30, 'minute');

/** Minimal time span between now and a new rendez-vous. It is forbidden to take a rendez-vous if it is closest to now than this delay. */
const MinimumRdvDelay = moment.duration(2, 'hour');

const reason = {
	PUNCTUALCLOSURE: 'punctualClosure',
	PUNCTUALOPENING: 'punctualOpening'
};


/**
 * computeEarliestAvailableFromPreviewDate
 * min DateTime for rdvs.
 * @param {pDate} pDate preview date.
 * @param {minRdvDelay} minRdvDelay minimum delay (moment duration as define in clinic params, (default is 2 hours).
 * @param {String} tzid Timezone.
 */
function _computeEarliestAvailableFromPreviewDate(pDate, minRdvDelay,tzid) {
	const isPreviewDateSameAsToday = moment.tz(pDate, tzid).startOf('day').isSame(moment.tz(tzid).startOf('day'));

	if (isPreviewDateSameAsToday) {
		return moment.tz(tzid).add(minRdvDelay).startOf('minute');
	} else {
		return moment.tz(pDate, tzid).startOf('day');
	}
}

/**
 * Get the schedule of a clinic for a day.
 *
 * @param {Object} clinic Clinic object.
 * @param {Moment} time Time for which we want the schedule.
 * @param {String} tzid Timezone.
 * @param {i18n} i18n Translation object.
 * @returns {Object} schedule object that matches time.
 */
function _getScheduleForTheDay(clinic, time, tzid, i18n) {
	const schedule = (clinic.schedules) ? clinic.schedules.find(s =>
		time.isBetween(moment.tz(s.dateFrom, tzid), moment.tz(s.dateTo, tzid), 'minutes', '[]')
	) : null;

	if (!schedule || schedule.length < 1) {
		throw new ReorientationError(
			errorCodes.MissingSchedule,
			`Missing schedule for clinic '${clinic.placeId}' for '${time.toDate()}'`,
			i18n.__('_ERR_PLACE_CONFIG_BASE_SCHEDULE_MISSING_SCHEDULE', clinic.placeId),
			404);
	}

	return schedule;
}
module.exports.getScheduleForTheDay = _getScheduleForTheDay;

/**
 * Check if date is within 48h of if there is a holiday for that date
 * @param {moment} date to check
 * @param {[date]} collection of holidays date of clinic
 * @param {I18n} i18n Localizer instance.
 * @return A holidayEvent or null.
 */
function _getHolidayEvents(date, holidays, i18n, tzid) {
	const hasHoliday = (holidays) ? holidays.find(function (element) {
		return date.isSame(element);
	}): false;

	if (utilsDate.checkIfDateNear48h(date, tzid)) {
		return {
			date: date.toDate(),
			cannotBeAHoliday: true,
			isAHoliday: hasHoliday,
			reason: i18n.__('_PLACEMANAGEMENT_PREVIEW_TABLE_BTN_CONVERT_TOOLTIP_NOT_POSSIBLE'),
		}
	} else if (hasHoliday) {
		return {
			date: date.toDate(),
			cannotBeAHoliday: true,
			isAHoliday: true,
			reason: i18n.__('_PLACEMANAGEMENT_PREVIEW_TABLE_BTN_CONVERT_TOOLTIP_ALREADY_CONVERTED'),
		}
	} else {
		return null;
	}
}

/**
 * Checks if the specified `clinic` is on statutory holiday on the specified `day`.
 *
 * @param {Object} clinic
 * @param {Moment} day
 * @returns {Boolean} True if the clinic has a holiday on the given day. False otherwise.
 */
function _isClinicOnHoliday(clinic, day) {
	if (Array.isArray(clinic.holidays)) {
		return clinic.holidays.some(holiday => day.isSame(holiday, 'day'));
	}

	return false;
}


/**
 * Compute various info for clinic hours based on schedule for that day.
 * @param {clinic} clinic
 * @param {schedule} clinic schedule that matches that day
 * @param {moment} time
 * @param {string} tzid
 * @param {String} dayName (optionnal)
 * @returns {Object} return an object of various hours info of clinic for that day.
 */
function _computeClinicHours(clinic, schedule, time, tzid, i18n, dayName) {
	dayName = dayName || utilsDate.ShortDayNames[time.day()];

	if (_isClinicOnHoliday(clinic, time)) {
		// If it is a statutory holiday for the clinic, uses sunday's schedule.
		dayName = 'holiday';
	}

	if (!schedule.hours || !schedule.hours[dayName]) {
		throw new ReorientationError(
			errorCodes.MissingSchedule,
			`Missing schedule for clinic '${clinic.placeId}'`,
			i18n.__('_ERR_PLACE_CONFIG_BASE_SCHEDULE_MISSING_SCHEDULE', clinic.placeId),
			404);
	}

	const dayStart = moment.tz(time, tzid).startOf('day');
	const nbTimeSlotOpen = _computeNbTimeSlotOpenForDay(dayName, schedule);
	const openAt = { hour: schedule.hours[dayName].open / 60, minute: schedule.hours[dayName].open % 60, second: 0, millisecond: 0 };
	const closeAt = { hour: schedule.hours[dayName].close / 60, minute: schedule.hours[dayName].close % 60, second: 0, millisecond: 0 };

	return {
		dayName: dayName,
		hours: schedule.hours[dayName],
		dayStart: dayStart,
		opensAt: moment.tz(dayStart, tzid).set(openAt),
		closesAt: moment.tz(dayStart, tzid).set(closeAt),
		nbTimeSlotOpenNormally: nbTimeSlotOpen,
		patientLimit: schedule.patientLimit ? schedule.patientLimit[dayName] : 999,
		unknownPatientLimit: schedule.unknownPatientLimit ? schedule.unknownPatientLimit[dayName] : 999
	}
}
module.exports.computeClinicHours = _computeClinicHours;

/**
 * Return max date of multiple collection
 * @param {date} date for opening hours
 * @param {Object} schedule
 * @param {String} dayShortName optional
 * @return Object.
 */
function _getHoursForDay(date, schedule, dayShortName) {
	const dayName = dayShortName || utilsDate.ShortDayNames[date.day()];
	//case of regular schedule
	let toReturn = { openAt: ScheduleStart, closeAt: ScheduleEnd };

	if (schedule.hours[dayName].open < 420) {
		toReturn.openAt = { hour: schedule.hours[dayName].open / 60, minute: schedule.hours[dayName].open % 60, second: 0, millisecond: 0 };
	}
	if (schedule.hours[dayName].close > 1260) {
		toReturn.closeAt = { hour: schedule.hours[dayName].close / 60, minute: schedule.hours[dayName].close % 60, second: 0, millisecond: 0 };
	}
	return toReturn;
}

/**
 * addtoRdvs if do not exist update otherwise
 * @param {Moment} time, moment
 * @param {Object} item to add
 * @param {Object[]} rdvs
 * @return Object.
 */
function _addToRdvs(time, item, rdvs) {
	let rdv = rdvs.find(x => x.time === time.toISOString());
	if (!rdv) {
		rdvs.push({
			time: time.toISOString(),
			timeSlots: [item]
		});
	} else {
		//add rdv at beginning of array, at the end otherwise
		if (item.patientId){
			rdv.timeSlots.unshift(item);
		} else {
			rdv.timeSlots.push(item);
		}
	}
}
module.exports.addToRdvs = _addToRdvs;

/**
 * Computes the number of opened slots for a day.
 *
 * @param {string} dayName (Short) Name of the day.
 * @param {object} schedule The schedule of the clinic.
 * @returns {number} The number of opened slots for the day.
 */
function _computeNbTimeSlotOpenForDay(dayName, schedule) {
	const open = schedule.hours[dayName].open;
	const close = schedule.hours[dayName].close;
	let sum = 0;

	if (!schedule.multipleSlots || !schedule.multipleSlots[dayName]) {
		const blockedHoursCounter = schedule.blockedHours[dayName]
			.filter(item => item >= open && item < close)
			.length;

		sum = Math.max(0, (close - open) / 30 - blockedHoursCounter);
	} else {
		const multipleSlotsForDay = schedule.multipleSlots[dayName];

		for (let i = open; i < close; i += 30) {
			// 1 Check if there is a multiple slots entry for this time.
			const tempMultiSlot = multipleSlotsForDay.find(m => m.time === i);
			if (tempMultiSlot) {
				// 1.1 If there is an entry, add the `base` and subtract the `closed` to the sum.
				sum += (tempMultiSlot.base - tempMultiSlot.closed);
			} else {
				// 1.2 if there is no entry, check if there is a blocked hour for that time.
				const isTimeBlocked = schedule.blockedHours[dayName].some(b => b === i);

				// 1.2.1 if there is no blocked hour, add 1 to the sum.
				sum += (isTimeBlocked ? 0 : 1);
			}
		}
	}

	return sum;
}

/**
 * Checks if a clinic is opened at some specified moment in time.
 * @param {clinic} clinic
 * @param {Object} clinicHours Various hours info for that day
 * @param {moment} time
 * @param {string} tzid
 * @returns {Object} indicating whether the clinic is opened at the specified time and an optional reson why.
 */
function _isClinicOpened(clinic, schedule, clinicHours, time, tzid) {

	//init default result
	let result = {
		isOpen: true
	}
	// TODO / NOTE: In this function, times in "minute of day" from the `clinic` object are translated
	// to moments before comparison with `time`. It may be more efficient to translate `time` in
	// "minute of day" as it would require less conversions.

	// Check `time` is within opening/closing hours for the clinic.
	if (_isOutsideOfBusinessHours(clinicHours, time)) {
		result.isOpen = false;

		return result;
	}

	// Checks against multipleSlots.
	if (schedule && schedule.multipleSlots && schedule.multipleSlots[clinicHours.dayName]) {
		let multipleSlots = schedule.multipleSlots[clinicHours.dayName];
		for (let i = 0; i < multipleSlots.length; i++) {
			var multipleSlotMoment = moment.tz(clinicHours.dayStart, tzid).set({ hour: multipleSlots[i].time / 60, minute: multipleSlots[i].time % 60, second: 0, millisecond: 0 });
			if (time.isSame(multipleSlotMoment)) {
				result.multipleSlots = multipleSlots[i];

				return result;
			}
		}
	}

	// Checks against punctual opening.
	if (clinic.punctualOpenings && clinic.punctualOpenings.length !== 0) {
		for (let i = 0; i < clinic.punctualOpenings.length; i++) {
			if (time.isSame(clinic.punctualOpenings[i])) {
				result.isOpen = true;
				result.reason = reason.PUNCTUALOPENING;

				return result;
			}
		}
	}

	// Checks against punctual closures.
	if (clinic.punctualClosures && clinic.punctualClosures.length !== 0) {
		for (let i = 0; i < clinic.punctualClosures.length; i++) {
			if (time.isSame(clinic.punctualClosures[i])) {
				result.isOpen = false;
				result.reason = reason.PUNCTUALCLOSURE;

				return result;
			}
		}
	}

	// Check `time` against blocked hours.
	if (schedule && schedule.blockedHours && schedule.blockedHours[clinicHours.dayName]) {
		let blockedHours = schedule.blockedHours[clinicHours.dayName];
		for (let i = 0; i < blockedHours.length; i++) {
			var blockedMoment = moment.tz(clinicHours.dayStart, tzid).set({ hour: blockedHours[i] / 60, minute: blockedHours[i] % 60, second: 0, millisecond: 0 });
			if (time.isSame(blockedMoment)) {
				result.isOpen = false;

				return result;
			}
		}
	}

	return result;
}
module.exports.isClinicOpened = _isClinicOpened;

/**
 * Checks if a timeslot is without business hours.
 * @param {ClinicHours} clinic hours object
 * @param {moment} time
 * @returns {Boolean} True if timeslot is outside of business hours.
 */
function _isOutsideOfBusinessHours(clinicHours, time) {
	return (time.isBefore(clinicHours.opensAt) || time.isSameOrAfter(clinicHours.closesAt));
}

/**
 * Checks if user has uwnership over appointment.

 * @param {ClinicHours} clinic hours object
 * @param {moment} time
 * @param {object} evt, an existing appointment
 * @returns {Boolean} True if timeslot is outside of business hours.
 */
function _hasOwnership(user, dependentUsers, evt){
	let ownership = false;

	switch (user.role) {
		case roleTypes.ADMIN:
			ownership = true;
			break;
		case roleTypes.GESTIONNAIREETABLISSEMENT:
		case roleTypes.GESTIONNAIREINSTALLATION:
			ownership = dependentUsers.some(u => u.email === evt.creatorId) || evt.creatorId === user.email;
			break;
		case roleTypes.INFTRIAGE:
		case roleTypes.INFSEARCH:
			ownership = user.email && evt.creatorId === user.email;
			break;
		default:
			break;
	}
	return ownership;
}

/**
 * Computes the number of events for the day.

 * @param {object} events Object containing the appointments of the clinic.
 * @param {array} events.rdvs List of appointments.
 * @param {Moment} startOfDay Time reprensenting the start of the day of the clinic.
 * @param {Moment} endtOfDay Time reprensenting the end of the day of the clinic.
 * @param {string} tzid Timezone.
 * @returns {number} Number of events between the start and the end of the day.
 */
function _computeNbrEventsForTheDay (events, startOfDay, endOfDay, tzid){
	return (events) ? events.rdvs.filter(evt => {
			const rdvTime = moment.tz(evt.rdvTime, tzid);
			return rdvTime.isBetween(startOfDay, endOfDay, 'minutes', '[]') && startOfDay.day() === rdvTime.day();
		}
	).length : 0;
}

/**
 * Computes whether the current timeslot is open and available, or not.
 *
 * @param {Moment} t Time of the current timeslot being computed.
 * @param {object} timeSlotStatus Status of the current timeslot based on schedule, punctual openings, puntual closures and holidays.
 * @param {object} timeSlotStatus.multipleSlots Information about the multiple slots (if any) for the current timeslot.
 * @param {boolean} timeSlotStatus.isOpen Whether the current timeslot is open or not.
 * @param {Moment} earliestAvailable The earliest available time of the day of the current timeslot.
 * @param {number} nbrEvts Number of appointments for the day of the current timeslot.
 * @param {string} tzid Timezone.
 * @returns {boolean} Whether the current timeslot is open and available.
 */
function _isTimeSlotOpenAndAvailable(t, timeSlotStatus, earliestAvailable, nbrEvts, tzid){
	const { multipleSlots, isOpen } = timeSlotStatus;
	return (
		multipleSlots || //case of multipleSlots, calculation is always needed
		t.isSameOrAfter(earliestAvailable) && //t: timeslot is after earliestAvailable(take in account min delay of clinic)
		(earliestAvailable.isSameOrAfter(moment.tz(tzid).startOf('day')) ||  t.isSameOrAfter(moment.tz(tzid), 'minute')) && //case of second day when schedule is today
		isOpen && //timeSlotStatus is open based on current schedule
		!nbrEvts //no events(appointments) for this timeslot
	)
}

/**
 * _computeItemStatus.
 * @param {object} params
 * @returns {string} item status.
 */
function _computeItemStatus(params) {
	const {nbrEventsForTheDay, patientLimit, ownPatientOnly, unknownPatientLimit, isTimeSlotOpened, isTimeSlotAvailableForClinic } =  params;
	if(!isTimeSlotAvailableForClinic) {
		return 'unavailable';
	} else if (nbrEventsForTheDay !== 0 && nbrEventsForTheDay >= patientLimit) {
		return 'locked';
	} else if (ownPatientOnly) {
		return (isTimeSlotOpened) ? 'softLocked' : 'closed';
	} else if (nbrEventsForTheDay >= unknownPatientLimit) {
		return (isTimeSlotOpened) ? 'softLocked' : 'closed';
	} else {
		return (isTimeSlotOpened) ? 'available' : 'closed';
	}
}

/**
 * _computeMultipleSlotsPunctuals.
 * @param {integer} index (multipleslot index, 0 to 2 or null)
 * @param {object} multipleSlotsCount
 * @param {object} timeSlotStatus object,
 * @param {object} reason object,
 */
function _computeMultipleSlotsPunctuals(index, multipleSlotsCounters, timeSlotStatus, reason ){
	//was it a closure or opening
	const { nbrOpenings, nbrInsertedOpenings, nbrTimeSlotsOpened, nbrClosures, nbrInsertedClosures } = multipleSlotsCounters;
	timeSlotStatus.reason = ''; //reset reason in case of multiSlots
	if (nbrOpenings && nbrOpenings > nbrInsertedOpenings && (index != null ? index < nbrTimeSlotsOpened : true)) {
		timeSlotStatus.reason = reason.PUNCTUALOPENING;
		multipleSlotsCounters.nbrInsertedOpenings++;
	} else if (nbrClosures && nbrClosures > nbrInsertedClosures && (index != null  ? index >= nbrTimeSlotsOpened : true)) {
		timeSlotStatus.reason = reason.PUNCTUALCLOSURE;
		multipleSlotsCounters.nbrInsertedClosures++;
	}
}

/**
 * Gets the schedule for a clinic. The schedule is composed of an array of objects same as one used by getScheduleBySector
 * in the specified clinic. Each object contains a `placeId` property and a `rdvs` array.
 * @param {array} clinicIds Collection of `placeId` of the desired clinics. Its expected to be clinics
 * @param {string} user Current user. Used to determine rendez-vous ownership.
 * @param {date} previewDate optional date of the schedule to load (otherwise default is current day)
 * @param {number} optional number of day to load (otherwise default to 2)
 * @param {i18n} i18n Localizer instance.
 * @param {string} tzid, timezone.
 * @param {string} selectedComplaintId The ID of the selected complaint.
 * @param {boolean} useSupportPandemicClinics.
 * @param {boolean} checkForTimeslotAvailability, for a clinic, stop after one available timeslot found .
 * @param {Function} callback
 */
function getScheduleByClinics(clinicIds, user, previewDate, nbrDays, i18n, tzid,selectedComplaintId,  useSupportPandemicClinics, checkForTimeslotAvailability, callback) {
	//prepare some variables from params
	if (!nbrDays) {
		nbrDays = ScheduleDayLength;
	}

	const requestDate = (!previewDate) ? moment.tz(tzid).startOf('day') : moment.tz(previewDate, tzid).startOf('day');
	//convert previewDate to moment() date
	previewDate = requestDate.clone();

	async.waterfall([
		//fetch clinics
		(callback) => {
			const interval = {
				dateFrom: requestDate.clone(),
				dateTo: requestDate.clone().add(nbrDays - 1, 'day').endOf('day')
			};
			placeManager.getPlacesByIdWithFilteredDateInterval(clinicIds, interval, true, useSupportPandemicClinics, callback);
		},
		(clinics, callback) => {
			clinics = clinicIds.map(placeId => clinics.find(clinic => clinic.placeId === placeId));

			callback(null, clinics);
		},
		//fetch and add exclusionBlocs
		(clinics, callback) => {
			//we need to add exclusionBlocs to the clinic if selectedComplaint is in the excludedPathologies of the clinic
			const now = moment.tz(tzid);
			exclusionBlocManager.getAllExclusionBlockDetails(i18n.getLocale(), false, (error, blocs) => {
				clinics.forEach(clinic => {
					if (clinic.excludedPathologies) {
						const blocIds = clinic.excludedPathologies.filter(
							item =>
								item.pathologyId == selectedComplaintId &&
								item.active &&
								moment.tz(item.effectiveDate, tzid).isBefore(now)
						).map(item => item.blocId);
						clinic.exclusionBlocs = blocs.filter(item => blocIds.includes(item.blocId));
					} else {
						clinic.exclusionBlocs = [];
					}
				});
				callback(error, clinics);
			});
		},
		//fetch events
		(clinics, callback) => {
			rdvManager.getRdvsByClinicIds(
				clinics.map(x => x.placeId),
				requestDate.clone(),
				requestDate.clone().add(nbrDays, 'day').startOf('day'),
				(err, events) => {
					callback(err, clinics, events);
				}
			)
		},
		//get user dependents
		(clinics, events, callback) => {
			userManager.getAllUsers(user, [roleTypes.GESTIONNAIRECLINIC, roleTypes.ADMIN, roleTypes.AGENTCLINIC], (err, users) => {
				callback(err, clinics, events, users);
			});
		},
		//build schedules
		(clinics, events, dependentUsers, callback) => {
			let result = [];
			let count = 0;
			try {
				async.whilst(
					() => count < clinics.length,
					(callback) => {
						//The earliest available moment (for clinic).

						const now = moment();
						const minRdvDelay = (clinics[count].automaticClosureDelay >= 0) ? moment.duration(clinics[count].automaticClosureDelay, 'minute') : MinimumRdvDelay;
						const earliestAvailable = _computeEarliestAvailableFromPreviewDate(previewDate.clone(), minRdvDelay, tzid);
						const isTimeSlotAvailableForClinic = (clinics[count].exclusionBlocs && clinics[count].exclusionBlocs.length == 0);
						const clinicEvents = events.find(e => e._id.clinicId === clinics[count].placeId);
						const rdvs = [];
						const holidayEvents = [];
						let clinicHours, clinicSchedule, nbrEventsForTheDay;
						let availableTimeSlotFound = false;
						let clinicTimeSlots = 1;

						//if we are only checking for available timeslots and we have a case of exclusionBlocs, no need to loop
						if (!(checkForTimeslotAvailability && !isTimeSlotAvailableForClinic)) {
							// For each day that we want to generate a schedule for (starting today).
							for (let i = 0; i < nbrDays; i++) {

								const startOfDay = previewDate.clone().add(i, 'day').startOf('day');
								const isToday = startOfDay.isSame(moment.tz(tzid),'day');

								//check if startOfDay is within 48h or if there is a holiday set for that day
								const holidayEvent = _getHolidayEvents(startOfDay, clinics[count].holidays, i18n, tzid);
								if (holidayEvent != null) {
									holidayEvents.push(holidayEvent);
								}

								// Step trough the day.
								clinicSchedule = _getScheduleForTheDay(clinics[count], startOfDay, tzid, i18n);
								clinicHours = _computeClinicHours(clinics[count], clinicSchedule, startOfDay, tzid, i18n, null);
								const openingHours = _getHoursForDay(startOfDay, clinicSchedule, clinicHours.dayName);
								const t = moment.tz(startOfDay, tzid).set(openingHours.openAt);
								const endOfDay = moment.tz(startOfDay, tzid).set(openingHours.closeAt);
								nbrEventsForTheDay = _computeNbrEventsForTheDay (clinicEvents, startOfDay, endOfDay, tzid);

								//Check (t) timeslot day compare to day1 (avoid doing midnight twice)
								while (t.isSameOrBefore(endOfDay) && startOfDay.day() === t.day()) {
									let evts = [];
									if (clinicEvents) {
										evts = clinicEvents.rdvs.filter(e => t.isSame(e.rdvTime));
									}

									const timeSlotStatus = _isClinicOpened(clinics[count], clinicSchedule, clinicHours, t, tzid);
									let n = 1;
									let multipleSlotsCounters = {
										nbrTimeSlotsOpened: 0,
										nbrOpenings: 0,
										nbrClosures: 0,
										nbrInsertedOpenings: 0,
										nbrInsertedClosures: 0
									}
									if (timeSlotStatus.multipleSlots) {
										n = timeSlotStatus.multipleSlots.base - evts.length;
										clinicTimeSlots = (clinicTimeSlots < timeSlotStatus.multipleSlots.base) ? timeSlotStatus.multipleSlots.base : clinicTimeSlots;
										multipleSlotsCounters.nbrOpenings = clinics[count].punctualOpenings.filter(item => t.isSame(item)).length;
										multipleSlotsCounters.nbrClosures = clinics[count].punctualClosures.filter(item => t.isSame(item)).length;
										multipleSlotsCounters.nbrTimeSlotsOpened = timeSlotStatus.multipleSlots.base - timeSlotStatus.multipleSlots.closed - evts.length + multipleSlotsCounters.nbrOpenings - multipleSlotsCounters.nbrClosures;
									}
									// There are no existing rendez-vous at this time, check if `t` is not too close from
									// now and if the clinic will be opened at that time.
									// also only add if earliestAvailable is current date or more
									// compute a number of attributes needed for various date calculation
									if (_isTimeSlotOpenAndAvailable(t, timeSlotStatus, earliestAvailable, evts.length, tzid)) {
										// loop throught multipleSlots ( 1 single, > 1 multipleSlots)
										for (let i = 0; i < n; i++) {
											let isTimeSlotOpened = (isToday) ? t.isSameOrAfter(moment.tz(tzid).add(minRdvDelay), 'minute') : true;
											let item = {};

											// compute item status based on various params
											const params = { nbrEventsForTheDay,
												patientLimit: clinicHours.patientLimit,
												ownPatientOnly: clinics[count].ownPatientOnly,
												unknownPatientLimit: clinicHours.unknownPatientLimit,
												isTimeSlotOpened,
												isTimeSlotAvailableForClinic
											};
											let itemStatus = _computeItemStatus(params);

											// special case of phone appointment (green timeslot only)
											if(isPhoneRdvType(clinics[count].appointmentType) && (itemStatus ==='available'|| itemStatus ==='softLocked')){
												item['isPhoneAppointment'] = true;
											}

											//is multipleSlots reached
											if (timeSlotStatus.multipleSlots) {
												if (!t.isSameOrAfter(earliestAvailable) || !t.isSameOrAfter(now)) {
													itemStatus = 'closed';
												} else if ( i >= multipleSlotsCounters.nbrTimeSlotsOpened) { //in the future
													itemStatus = isTimeSlotAvailableForClinic ? 'closed' : 'unavailable';
												}
												//reset and compute reason in case of multipleSlots
												timeSlotStatus.reason = ''; //reset reason in case of multiSlots
												_computeMultipleSlotsPunctuals(i, multipleSlotsCounters, timeSlotStatus, reason);
											}

											item = { status: itemStatus };
											if (timeSlotStatus.reason) {
												item[timeSlotStatus.reason] = true;
											}
											if (isPhoneRdvType(clinics[count].appointmentType)) {
												item['isPhoneAppointment'] = true;
											}

											availableTimeSlotFound = (item.status === 'available') || (item.status === 'softLocked');
											_addToRdvs(t, item, rdvs);

											// FOR LOOP: checkForTimeslotAvailability, we only want to check if one timeslot has status available
											if (checkForTimeslotAvailability && availableTimeSlotFound) {
												break;
											}
										}
									} else if (!_isOutsideOfBusinessHours(clinicHours, t) && !evts.length) {
										// Add closed timeslot if within business hours
										let item = {
											status: 'closed'
										};
										if (timeSlotStatus.reason) {
											item[timeSlotStatus.reason] = true
										}
										_addToRdvs(t, item, rdvs);
									}

									evts.forEach(evt => {
										// There is already a rendez-vous at this time, insert it in the schedule.
										let ownership = _hasOwnership(user, dependentUsers, evt);
										let item = {
											status: evt.rdvStatus,
											patientId: evt.patientId,
											ownership: ownership,
											isPhoneAppointment: isPhoneRdvType(clinics[count].appointmentType)
										};

										//reset and compute reason in case of multipleSlots
										if (timeSlotStatus.multipleSlots) {
											timeSlotStatus.reason = '';
											_computeMultipleSlotsPunctuals(null, multipleSlotsCounters, timeSlotStatus, reason);
										}

										if (timeSlotStatus.reason) {
											item[timeSlotStatus.reason] = true;
										}
										_addToRdvs(t, item, rdvs);
									});

									t.add(ScheduleSlotDuration);
									// WHILE LOOP: checkForTimeslotAvailability, we only want to check if one timeslot has status available
									if (checkForTimeslotAvailability && availableTimeSlotFound) {
										break;
									}
								}
								// FOR LOOP: checkForTimeslotAvailability, we only want to check if one timeslot has status available
								if (checkForTimeslotAvailability && availableTimeSlotFound) {
									break;
								}
							}
						}

						const patientLimit = clinicHours ? clinicHours.patientLimit : 999;
						const isPatientLimitReached = (nbrEventsForTheDay !== 0 && nbrEventsForTheDay >= patientLimit);

						if (checkForTimeslotAvailability) {
							result.push({
								placeId: clinics[count].placeId,
								hasAvailableTimeSlots: availableTimeSlotFound,
								isComplaintExcluded: !!clinics[count].exclusionBlocs.length,
								ownPatientOnly: clinics[count].ownPatientOnly
							});
						} else {
							result.push({
								placeId: clinics[count].placeId,
								holidayEvents: holidayEvents,
								rdvs: rdvs,
								exclusionBlocs: clinics[count].exclusionBlocs,
								hasPhoneAppointment: isPhoneRdvType(clinics[count].appointmentType),
								nbPunctualOpenings: clinics[count].punctualOpenings ? clinics[count].punctualOpenings.length : 0,
								nbPunctualClosures: clinics[count].punctualClosures ? clinics[count].punctualClosures.length : 0,
								nbTimeSlotOpenNormally: clinicHours ? clinicHours.nbTimeSlotOpenNormally : 0,
								isCurrentActiveSchedule: (clinicSchedule) ? moment.tz(tzid).startOf('day').isBetween(clinicSchedule.dateFrom, clinicSchedule.dateTo) : false,
								patientLimit: clinicHours ? clinicHours.patientLimit : 999,
								unknownPatientLimit: clinicHours ? clinicHours.unknownPatientLimit : 999,
								isPatientLimitReach: isPatientLimitReached,
								clinicTimeSlots: clinicTimeSlots
							});
						}
						async.setImmediate(() =>
							callback(null, count++)
						);
					},
					(err) => callback(err, result)
				);
			} catch (e) {
				return callback(e, null);
			}
		}
	], callback);
}
module.exports.getScheduleByClinics = getScheduleByClinics;
