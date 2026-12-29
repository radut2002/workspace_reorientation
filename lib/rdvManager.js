const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const placeManager = require('../lib/placeManager');
const logger = require('../lib/logger');
const async = require('async');
const moment = require('moment-timezone');
const dateFormat = require('../lib/utilsDate').dateFormat;
const utilsDate = require('../lib/utilsDate');
const errorCodes = require('./errorCodes');
const ReorientationError = require('./ReorientationError');
const supportedLocales = require('./supportedLocales');
const roleTypes = require('./roles').roleTypes;
const RDV_TYPES = require('./rdvTypes').RDV_TYPES;
//common function used by rdvManager and scheduleManager
const { addToRdvs, computeClinicHours, getScheduleForTheDay, isClinicOpened } = require('../lib/scheduleManager');

//Enums Taken, arrived, seen, cancelled, removed, returned, left
const RDV_STATUSES = {
	TAKEN: 'taken',
	ARRIVED: 'arrived',
	SEEN: 'seen',
	CANCELED: 'cancelled',
	REMOVED: 'removed',
	RETURNED: 'returned',
	LEFT: 'left'
};
module.exports.RDV_STATUSES = RDV_STATUSES;

const reason = {
	PUNCTUALCLOSURE: 'punctualClosure',
	PUNCTUALOPENING: 'punctualOpening'
};

/**
 * Checks if there is rdvs for a specific clinic at a specific datetime
 * @param {Clinic} clinicId
 * @param {datetime} rdvTime.
 * @param {string} tzid.
 * @param {Number} nbrAppointmentAllowed, number of appointment allowed.
 * @param {Function} callback
 */
function isAppointmentLimitReachForClinicIdAndRdvTime(clinicId, rdvTime, tzid, nbrAppointmentAllowed, callback) {
	let toCheck = [];
	//event if we only manage one date
	if (rdvTime instanceof Array) {
		rdvTime.forEach(function (dateTime) {
			toCheck.push(moment.tz(dateTime, tzid).toDate());
		});
	} else {
		toCheck.push(moment.tz(rdvTime, tzid).toDate());
	}

	Rdv.find({
		idClinic: clinicId,
		rdvTime: { $in: toCheck },
		deleted: false
	},
		{
			_id: 1
		},
		{},
		(err, rdv) => {
			if (err) {
				callback(err);
			} else {
				callback(null, (rdv.length >= nbrAppointmentAllowed));
			}
		});
}
module.exports.isAppointmentLimitReachForClinicIdAndRdvTime = isAppointmentLimitReachForClinicIdAndRdvTime;


/**
 * Checks if there is rdvs for a specific clinic at a specific datetime
 * @param {Clinic} clinicId
 * @param {datetime} rdvTime.
 * @param {string} tzid.

 * @param {Function} callback
 */
function appointmentCountForClinicIdAndRdvTime(clinicId, rdvTime, tzid, callback) {
	let toCheck = [];
	//event if we only manage one date
	if (rdvTime instanceof Array) {
		rdvTime.forEach(function (dateTime) {
			toCheck.push(moment.tz(dateTime, tzid).toDate());
		});
	} else {
		toCheck.push(moment.tz(rdvTime, tzid).toDate());
	}

	Rdv.find({
		idClinic: clinicId,
		rdvTime: { $in: toCheck },
		deleted: false
	},
		{
			_id: 1
		},
		{},
		(err, rdv) => {
			if (err) {
				callback(err);
			} else {
				callback(null, rdv.length);
			}
		});
}
module.exports.appointmentCountForClinicIdAndRdvTime = appointmentCountForClinicIdAndRdvTime;

/**
 * Checks if there is a rdv for a specific clinic at a specific datetime, or any datetime[] supplied
 * @param {Clinic} clinicId
 * @param {datetime or datetime[]} rdvTime.
 * @param {string} tzid.
 * @param {Function} callback
 */
function doesExistByClinicIdAndRdvTime(clinicId, rdvTime, tzid, callback) {
	let toCheck = [];
	if (rdvTime instanceof Array) {
		rdvTime.forEach((dateTime) => {
			toCheck.push(moment.tz(dateTime, tzid).toDate());
		});
	} else {
		toCheck.push(moment.tz(rdvTime, tzid).toDate());
	}

	Rdv.findOne({
		idClinic: clinicId,
		rdvTime: { $in: toCheck },
		deleted: false
	},
		{
			_id: 1
		},
		{},
		(err, rdv) => {

			callback(err, rdv != null);
		});
}
module.exports.doesExistByClinicIdAndRdvTime = doesExistByClinicIdAndRdvTime;

/**
 * Adds a RDV to the DB.
 * @param {Rdv} newRdv The new RDV that needs to be added
 * @param {string} tzid, timezone
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback
 */
function addRdv(newRdv, tzid, i18n, callback) {
	async.waterfall([
		(callback) => {
			let patientId = -1, count = -1;

			async.whilst(
				() => count != 0,
				//si le count est != 0, true, donc on fait le while
				(callback) => {
					patientId = Math.floor((Math.random() * 99999000) + 999); // [1 000, 99 999 999]
					checkPatientId(patientId, (err, num) => {
						if (!err) {
							count = num;
						}
						callback(err);
					});

					function checkPatientId(patientIdToSearch, callback) {
						count = -1;
						Rdv.find({ idPatient: patientIdToSearch }, (err, events) => {
							if (err) {
								logger.error("[RDV] Could not search and validate availability for new idPatient: " + err);
								callback(err, null)
							}
							count = events.length;
							callback(null, count);
						});
					}
				},
				(err) => {	//quand le while est terminé
					callback(err, patientId);
				}
			)
		},
		(patientId, callback) => {
			placeManager.getNbrAppointmentsAllowed(newRdv.idClinic, newRdv.rdvTime, tzid, (err, nbrAppointmentsAllowed) => {
				if (err) {
					callback(err);
				} else {
					callback(null, patientId, nbrAppointmentsAllowed);
				}
			});
		},
		(patientId, nbrAppointmentsAllowed, callback) => {
			//check Dispo timeslots for Clinic
			const timeTaken = moment.tz(newRdv.rdvTime, tzid).toDate();

			placeManager.isTimeSlotBlocked(newRdv.idClinic, timeTaken, tzid, nbrAppointmentsAllowed, (err, result) => {
				if (err) {
					logger.error("[RDV] Could not search and validate time slot for new rdv: " + err);
					callback(err, null)
				} else {
					if (!result.isTimeSlotBlocked) {
						callback(null, patientId, result.availableTimeSlots);
					} else {
						callback(new ReorientationError(
							errorCodes.TimeSlotUnavailable,
							'Could not create appointment, time slot unavailable.',
							i18n.__('_ERR_TIMESLOT_UNAVAILABLE'),
							409
						));
					}
				}
			});
		},
		(patientId, availableTimeSlots, callback) => {
			//checkPathologyExclusion
			const now = moment.tz(tzid);

			if (newRdv.idClinic) {
				placeManager.getPlaceById(newRdv.idClinic, { excludedPathologies: 1, _id: 0 }, i18n, (error, clinic) => {
					if (error) {
						logger.error("[RDV] Could not create rdv: " + error);
						callback(error)
					}
					else {
						const blocIds = clinic.excludedPathologies.filter(item => item.pathologyId === newRdv.rdvComplaintId && moment.tz(item.effectiveDate, tzid).isBefore(now)).map(item => item.blocId).map(item => item.blocId);

						if (blocIds.length) {
							callback(new ReorientationError(
								errorCodes.PathologyIsExcluded,
								'Could not create rdv, pathology is excluded for this clinic.',
								i18n.__('_ERR_PATHOLOGY_EXCLUDED'),
								409
							));
						} else {
							callback(null, patientId, availableTimeSlots);
						}
					}
				});
			} else {
				callback(null, patientId, availableTimeSlots);
			}
		},
		(patientId, availableTimeSlots, callback) => {
			//checkDispoRdv
			if (newRdv.idClinic) {
				const timeTaken = moment.tz(newRdv.rdvTime, tzid).toDate();

				Rdv.find({ idClinic: newRdv.idClinic, rdvTime: timeTaken, deleted: false }, (err, events) => {
					if (err) {
						logger.error("[RDV] Could not search and validate availability for new rdv: " + err);
						callback(err, null)
					} else {
						const count = events.length;
						if (count < availableTimeSlots) {
							callback(null, patientId, availableTimeSlots);
						} else {
							callback(new ReorientationError(
								errorCodes.AlreadyTaken,
								'Could not create appointment, appointment already taken.',
								i18n.__('_ERR_APPOINTMENT_ALREADY_TAKEN'),
								409
							));
						}
					}
				});
			} else {
				callback(null, patientId, availableTimeSlots);
			}
		},
		(patientId, availableTimeSlots, callback) => {
			//fetchEvents
			if (newRdv.idClinic) {
				const rdvTime = moment.tz(newRdv.rdvTime, tzid);
				const startOfDay = moment(rdvTime).startOf('day');
				const endOfDay = moment(rdvTime).endOf('day');

				getRdvsByClinicIds(
					[newRdv.idClinic],
					startOfDay,
					endOfDay,
					(err, events) => {
						if (err) {
							logger.error("[RDV] Could not create rdv: " + err);
							callback(err);
						} else {
							const nbrAppointments = (events.length) ? events.find(e => e._id.clinicId === newRdv.idClinic).rdvs.length : 0;
							callback(null, patientId, availableTimeSlots, nbrAppointments);
						}
					}
				);
			} else {
				callback(null, patientId, availableTimeSlots, 0);
			}
		},
		(patientId, availableTimeSlots, nbrAppointmentsForTheDay, callback) => {
			//checkIfPatientLimitReach
			const rdvTime = moment.tz(newRdv.rdvTime, tzid);

			if (newRdv.idClinic) {
				placeManager.getPlaceById(newRdv.idClinic, { schedules: 1, holidays: 1, _id: 0 }, i18n, (error, clinic) => {
					if (error) {
						logger.error("[RDV] Could not create rdv: " + error);
						callback(error, null)
					} else {
						let clinicSchedule;
						let clinicHours;

						try {
							clinicSchedule = getScheduleForTheDay(clinic, rdvTime, tzid, i18n);
							clinicHours = computeClinicHours(clinic, clinicSchedule, rdvTime, tzid, i18n, null);
						} catch (err) {
							return callback(err);
						}

						if (nbrAppointmentsForTheDay !== 0 && clinicHours.patientLimit !== 0 && nbrAppointmentsForTheDay >= clinicHours.patientLimit) {
							logger.error("[RDV] Could not create rdv: Patient limit reach for clinic with id" + newRdv.idClinic);
							callback(new ReorientationError(
								errorCodes.PatientLimitReach,
								'Patient limit reach for clinic with id ' + newRdv.idClinic,
								i18n.__('_ERR_PATIENT_LIMIT_REACH'),
								409
							));
						} else {
							callback(null, patientId, availableTimeSlots);
						}
					}
				});
			} else {
				callback(null, patientId, availableTimeSlots);
			}
		},
		(patientId, availableTimeSlots, callback) => {
			//add Rdv
			const now = moment.tz(tzid);
			const rawTimeTaken = newRdv.rdvTime;

			new Rdv({
				idPatient: patientId,
				idClinic: newRdv.idClinic,
				idCreator: newRdv.idCreator,
				idPlaceCreator: newRdv.idPlaceCreator,
				idUsersEvents: { arrived: "", seen: "", cancelled: "", removed: "" },
				timeTaken: now.toDate(),
				timeEvents: { arrived: "", seen: "", cancelled: "", removed: "" },
				rdvTime: moment.tz(rawTimeTaken, tzid).toDate(),    //L'heure et la date du rendez-vous pour le patient
				rdvStatus: "taken",  //Statut du rdv: Taken, arrived, seen, cancelled, removed
				rdvComplaint: newRdv.rdvComplaint,
				rdvComplaintId: newRdv.rdvComplaintId,
				appointmentType: newRdv.appointmentType,
				active: false,    //Si le rdv est actif ou pas...
				ipTaken: "Not available",
				deleted: false,
				suspectedCovid: newRdv.rdvSuspectedCovid,
				doctor: newRdv.doctor,
				hasExternalAppointmentDateTime: newRdv.hasExternalAppointmentDateTime
			}).save((err, savedAppointment) => {
				if (!err) {
					callback(null, savedAppointment, availableTimeSlots);
				} else {
					if (err.code === 11000) {
						logger.error('[RDV] Could not take rdv, rdvAlreadyTaken error: ' + err);
						callback(new ReorientationError(
							errorCodes.AlreadyTaken,
							'Could not create appointment, appointment already taken.',
							i18n.__('_ERR_APPOINTMENT_ALREADY_TAKEN'),
							409
						));
					} else {
						logger.error('[RDV] Could not take rdv, unknown error: ' + err);
						callback(err);
					}
				}
			});
		},
		(appointment, availableTimeSlots, callback) => {
			//checkForDuplicate
			if (newRdv.idClinic) {
				//check for duplicate
				Rdv.find({
					idClinic: appointment.idClinic,
					rdvTime: appointment.rdvTime,
					deleted: false
				}, (err, appointments) => {
					if (err) {
						logger.error("[RDV] Could not search and validate availability for new rdv: " + err);
						callback(err, null)
					} else {
						//Check if the newly created appointment does not have a conflict for that timeslot (count should equal 1)
						if (appointments.length <= availableTimeSlots) {
							callback(null, appointment);
						}
						else {
							//there is a duplicate, delete the newly created appointment and raise error appointment already taken
							Rdv.deleteOne({ idPatient: appointment.idPatient }, (err, result) => {
								if (err) {
									logger.error("[RDV] Could not delete duplicate appointment for new rdv: " + err);
									callback(err);
								} else {
									logger.info("[RDV] Duplicate creation of appointement for same time slot, remove appointement and raise error: " + err);
									callback(new ReorientationError(
										errorCodes.AlreadyTaken,
										'Could not create appointment, appointment already taken.',
										i18n.__('_ERR_APPOINTMENT_ALREADY_TAKEN'),
										409
									));
								}
							});
						}
					}
				});
			} else {
				callback(null, appointment);
			}
		}
	], callback);
}
module.exports.addRdv = addRdv;

/**
 * Gets information on a single appointment.
 *
 * @param {String} idPatient Appointment reference number.
 * @param {Object} i18n Translator object.
 * @param {Function} callback Callback's function.
 */
function getInfoOneRdv(idPatient, i18n, callback) {
	Rdv.aggregate([
		{
			$match: {
				idPatient: idPatient,
				deleted: false
			}
		}, {
			$lookup: {
				from: 'complaints',
				localField: 'rdvComplaintId',
				foreignField: 'complaintId',
				as: 'complaints'
			}
		}, {
			$lookup: {
				from: 'places',
				localField: 'idPlaceCreator',
				foreignField: 'placeId',
				as: 'placeCreator'
			}
		},
		{
			$unwind: {
				path: '$placeCreator',
				preserveNullAndEmptyArrays: true
			}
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
		}
	], (err, rdvs) => {
		if (err || rdvs == null || rdvs.length === 0) {
			return callback(err || new ReorientationError(
				errorCodes.NoSuchRendezVous,
				`Can't find an appointment with specified ID, "${idPatient}".`,
				null,
				404
			));
		}

		const rdv = rdvs[0];
		let names = {};

		if (rdv.complaints && rdv.complaints.length !== 0) {
			let complaint = rdv.complaints[0];
			supportedLocales.forEach(locale => {
				if (complaint.language[locale.code.toLowerCase()]) {
					names[locale.code.toLowerCase()] = complaint.language[locale.code.toLowerCase()].name;
				}
			});
		} else {
			supportedLocales.forEach(locale => {
				names[locale.code.toLowerCase()] = rdv.rdvComplaint;
			});
		}

		// Appointment type falls back to 'REGULAR' if non found.
		if (!rdv.appointmentType) {
			rdv.appointmentType = RDV_TYPES.REGULAR;
		}

		const rdvInfo = {
			idPatient: rdv.idPatient,
			idClinic: rdv.idClinic,
			idPlaceCreator: rdv.idPlaceCreator,
			rdvTime: rdv.rdvTime,
			rdvComplaint: rdv.rdvComplaint,
			rdvComplaintId: rdv.rdvComplaintId,
			rdvStatus: rdv.rdvStatus,
			rdvType: rdv.appointmentType,
			suspectedCovid: rdv.suspectedCovid,
			complaintNames: names,
			doctor: rdv.doctor,
			hasExternalAppointmentDateTime: rdv.hasExternalAppointmentDateTime,
			placeCreatorDescription: rdv.placeCreator ? rdv.placeCreator.description : i18n.__('_COMMON_UNDETERMINED'),
			personalizedSpecification: rdv.placeClinic ? rdv.placeClinic.personalizedSpecification : null
		};

		callback(null, rdvInfo);
	});
}
module.exports.getInfoOneRdv = getInfoOneRdv;

/**
 * Gets all details from a rendez-vous identified by its `idPatient`. "All details" include information on the users
 * who performed all interactions with the rendez-vous.
 * @param {String} idPatient Rendez-vous (patient) ID.
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback
 */
function getDetailsOneRdv(idPatient, i18n, callback) {
	Rdv.aggregate([
		{
			$match: { idPatient: idPatient },
		},
		{
			$lookup: {
				from: "places",
				localField: "idClinic",
				foreignField: "placeId",
				as: "clinicDetails",
			},
		},
		{
			$lookup: {
				from: "places",
				localField: "idPlaceCreator",
				foreignField: "placeId",
				as: "hospitalDetails",
			},
		},
		{
			$unwind: {
				path: "$clinicDetails",
				preserveNullAndEmptyArrays: true,
			},
		},
		{
			$unwind: {
				path: "$hospitalDetails",
				preserveNullAndEmptyArrays: true,
			},
		},
		{
			$lookup: {
				from: "complaints",
				localField: "rdvComplaintId",
				foreignField: "complaintId",
				as: "complaints",
			},
		},
		{
			$addFields: {
				"timeEvents.taken": "$timeTaken",
				"idUsersEvents.taken": "$idCreator",
			},
		},
		{
			$addFields: {
				timeEventsArray: { $objectToArray: "$timeEvents" },
				userEventsArray: { $objectToArray: "$idUsersEvents" },
			},
		},
		{
			$unwind: "$timeEventsArray",
		},
		{
			$unwind: "$userEventsArray",
		},
		{
			$lookup: {
				from: "users",
				localField: "userEventsArray.v",
				foreignField: "email",
				as: "userEvents",
			},
		},
		{
			$unwind: "$userEvents",
		},
		{
			$addFields: {
				userEventDetails: {
					k: "$userEventsArray.k",
					v: {
						user: {
							lastName: "$userEvents.nom",
							firstName: "$userEvents.prenom",
						},
					},
				},
				timeEventDetails: {
					k: "$timeEventsArray.k",
					v: { time: "$timeEventsArray.v" },
				},
			},
		},
		{
			$group: {
				_id: null,
				idPatient: { $first: "$idPatient" },
				idClinic: { $first: "$idClinic" },
				descriptionPlaceCreator: { $first: "$hospitalDetails.description" },
				placeDetailsName: { $first: "$clinicDetails.name" },
				placeDetailsDescription: { $first: "$clinicDetails.description" },
				rdvType: { $first: "$appointmentType" },
				rdvTime: { $first: "$rdvTime" },
				rdvComplaint: { $first: "$rdvComplaint" },
				complaints: { $first: "$complaints" },
				rdvStatus: { $first: "$rdvStatus" },
				userInteractions: { $push: "$userEventDetails" },
				timeEvents: { $push: "$timeEventDetails" },
				suspectedCovid: { $first: "$suspectedCovid" },
				doctorName: { $first: "$doctor.name" },
				hasExternalAppointmentDateTime: {
					$first: "$hasExternalAppointmentDateTime",
				},
			},
		},
		{
			$project: {
				_id: 0,
				idPatient: 1,
				descriptionPlaceCreator: 1,
				rdvType: 1,
				rdvTime: 1,
				rdvComplaint: 1,
				complaint: { $arrayElemAt: ["$complaints", 0] },
				rdvStatus: 1,
				idClinic: "$idClinic",
				"placeDetails.name": "$placeDetailsName",
				"placeDetails.description": "$placeDetailsDescription",
				interactionUsers: { $arrayToObject: "$userInteractions" },
				interactionEvents: { $arrayToObject: "$timeEvents" },
				suspectedCovid: 1,
				doctorName: 1,
				hasExternalAppointmentDateTime: 1,
			},
		},
	]).exec((err, rdvs) => {
		if (err) {
			return callback(
				err ||
				new ReorientationError(
					errorCodes.NoSuchRendezVous,
					'Rendez-vous having idPatient "' + idPatient + '" was not found',
					i18n.__("_ERR_RENDEZ_VOUS_NOT_FOUND", idPatient),
					404
				)
			);
		} else if (!rdvs || rdvs.length === 0) {
			return callback(null, null);
		}

		const rdv = rdvs[0];
		// Merge times and users
		Object.keys(rdv.interactionEvents || {}).forEach((status) => {
			const timeInteraction = rdv.interactionEvents[status];
			if (rdv.interactionUsers && rdv.interactionUsers[status]) {
				rdv.interactionEvents[status] = Object.assign(timeInteraction, {
					user: rdv.interactionUsers[status].user,
				});
			}
		});
		delete rdv.interactionUsers;

		// Provide a localized complaint name.
		const locale = i18n.getLocale();
		if (rdv.complaint && rdv.complaint.language[locale]) {
			rdv.localizedComplaint = rdv.complaint.language[locale].name;
		} else {
			rdv.localizedComplaint = rdv.rdvComplaint;
		}

		// Provide a localized status
		rdv.localizedStatus = i18n.__(getStatusTranslationKey(rdv.rdvStatus));

		callback(null, rdv);
	});
}
module.exports.getDetailsOneRdv = getDetailsOneRdv;

/**
 * Gives the according reverted status of an appointment.
 *
 * @param {String} rdvStatus Status of the appointment (must be a value from the `RDV_STATUSES` enum).
 * @return Reverted status of the appointment.
 */
function getRevertRdvStatus(rdvStatus) {
	switch (rdvStatus) {
		case RDV_STATUSES.ARRIVED:
		case RDV_STATUSES.CANCELED:
		case RDV_STATUSES.REMOVED:
			return RDV_STATUSES.TAKEN;
		case RDV_STATUSES.SEEN:
		case RDV_STATUSES.LEFT:
			return RDV_STATUSES.ARRIVED;
		case RDV_STATUSES.RETURNED:
			return RDV_STATUSES.SEEN;
		default:
			return null;
	}
}
module.exports.getRevertRdvStatus = getRevertRdvStatus;


/**
 * For a given status, it returns it's localized name.
 *
 * @param {String} status Status for which we want it's localized name (must be part of the RDV_STATUSES enum).
 * @return Localized name of the status
 */
function getLocalizedStatusName(status) {
	switch (status) {
		case RDV_STATUSES.ARRIVED:
			return '_COMMON_RV_STATUS_ARRIVED';
		case RDV_STATUSES.CANCELED:
			return '_COMMON_RV_STATUS_CANCELLED';
		case RDV_STATUSES.LEFT:
			return '_COMMON_RV_STATUS_LEFT';
		case RDV_STATUSES.REMOVED:
			return '_COMMON_RV_STATUS_REMOVED';
		case RDV_STATUSES.RETURNED:
			return '_COMMON_RV_STATUS_RETURNED';
		case RDV_STATUSES.SEEN:
			return '_COMMON_RV_STATUS_SEEN';
		case RDV_STATUSES.TAKEN:
			return '_COMMON_RV_STATUS_TAKEN';
	}
}
module.exports.getLocalizedStatusName = getLocalizedStatusName;

/**
 * Reverts an appointment's status.
 *
 * @param {String} idPatient Appointment's reference number.
 * @param {Object} i18n Translation object.
 * @param {Function} callback Callback's function.
 */
function revertRdvStatus(idPatient, i18n, callback) {
	async.waterfall([
		(callback) => {	// Retrieving the rdv.
			getInfoOneRdv(idPatient, i18n, (err, rdv) => {
				callback(err, rdv);
			});
		},
		(rdv, callback) => { // Compute the revert status.
			const revertedStatus = getRevertRdvStatus(rdv.rdvStatus);

			if (!revertedStatus) {
				callback(
					new ReorientationError(
						errorCodes.BadRequest,
						'Invalid request. The following field is invalid: rdvStatus',
						i18n.__n(
							'_ERR_INVALID_REQUEST_FIELDS',
							1,
							i18n.__('_CONFIRMRDV_ERROR_LBL_RDV_STATUS')
						),
						400
					)
				);
			} else {
				callback(null, rdv.rdvStatus, revertedStatus);
			}
		},
		(currentStatus, revertedStatus, callback) => {	// Update with new reverted status and remove timestamp.
			const setStage = {};
			setStage[`idUsersEvents.${currentStatus}`] = null;
			setStage[`timeEvents.${currentStatus}`] = null;
			setStage['rdvStatus'] = revertedStatus;

			Rdv.updateOne(
				{ idPatient: idPatient },
				{
					$set: {
						...setStage
					}
				}, (err, result) => {
					callback(err, currentStatus, revertedStatus);
				}
			);
		}
	], (err, oldStatus, revertedStatus) => {		// Done
		if (err) {
			callback(err);
		} else {
			callback(
				null,
				i18n.__(getLocalizedStatusName(oldStatus)),
				i18n.__(getLocalizedStatusName(revertedStatus))
			);
		}
	});
}
module.exports.revertRdvStatus = revertRdvStatus;

/**
 * Changes the status of a RDV.
 * @param {String} idPatient Rdv's reference number
 * @param {String} newStatus New rdv status
 * @param {String} idUser User's id (req.session.user.email)
 * @param {String} tzid Timezone
 * @param {Function} callback Callback's function
 */
function changeStatusRDV(idPatient, newStatus, idUser, tzid, i18n, callback) {
	Rdv.findOne({ idPatient: idPatient, deleted: false }, (err, foundRdv) => {
		if (err) {
			callback(err, null);
		} else if (!foundRdv) {
			callback(new ReorientationError(
				errorCodes.NoSuchRendezVous,
				`Can't find an appointment with specified ID, "${idPatient}".`,
				null,
				404
			));
		} else {
			const now = moment.tz(tzid);
			let setStage = {};

			switch (newStatus) {
				case RDV_STATUSES.ARRIVED:
					setStage = {
						'idUsersEvents.arrived': idUser,
						'timeEvents.arrived': now.toDate(),
						rdvStatus: RDV_STATUSES.ARRIVED,
						active: true
					};
					break;
				case RDV_STATUSES.SEEN:
					setStage = {
						'idUsersEvents.seen': idUser,
						'timeEvents.seen': now.toDate(),
						rdvStatus: RDV_STATUSES.SEEN,
						active: true
					}
					break;
				case RDV_STATUSES.CANCELED:
					setStage = {
						'idUsersEvents.cancelled': idUser,
						'timeEvents.cancelled': now.toDate(),
						rdvStatus: RDV_STATUSES.CANCELED,
						active: true
					};
					break;
				case RDV_STATUSES.REMOVED:
					setStage = {
						'idUsersEvents.removed': idUser,
						'timeEvents.removed': now.toDate(),
						rdvStatus: RDV_STATUSES.REMOVED,
						active: true
					};
					break;
				case RDV_STATUSES.RETURNED:
					setStage = {
						'idUsersEvents.returned': idUser,
						'timeEvents.returned': now.toDate(),
						rdvStatus: RDV_STATUSES.RETURNED,
						active: true
					};
					break;
				case RDV_STATUSES.LEFT:
					setStage = {
						'idUsersEvents.left': idUser,
						'timeEvents.left': now.toDate(),
						rdvStatus: RDV_STATUSES.LEFT,
						active: true
					};
					break;
				default:
					return callback(
						new ReorientationError(
							errorCodes.InvalidParameter,
							`Can\'t change status to '${newStatus}'`,
							i18n.__('_ERR_CHANGE_STATUS_INVALID'),
							400
						)
					);
			}

			Rdv.updateOne({ idPatient: idPatient }, { $set: setStage }, (err, result) => {
				callback(err, result);
			});
		}
	});
}
module.exports.changeStatusRDV = changeStatusRDV;

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//////////////// Get infos for tables ///////////////////
/**
 * Gets the arrays of rendez-vous for the specified clinics occuring between `minTime` and
 * `maxTime`.
 * @param {string[]} clinicIds Clinic ids.
 * @param {moment} minTime Required
 * @param {moment} maxTime Required
 * @param {Function} callback
 */
function getRdvsByClinicIds(clinicIds, minTime, maxTime, callback) {
	if (clinicIds == null || minTime == null || maxTime == null) {
		callback(new Error('All parameters are mandatory'));
	} else {
		Rdv.aggregate([
			{
				$match: {
					rdvTime: {
						$gte: minTime.toDate(),
						$lt: maxTime.toDate()
					},
					idClinic: { $in: clinicIds },
					deleted: false
				}
			},
			{
				$sort: {
					"idClinic": 1,
					"rdvTime": 1,
					"idPatient": 1
				}
			},
			{
				$group: {
					_id: { clinicId: "$idClinic" },
					rdvs: {
						$push: {
							patientId: "$idPatient",
							clinicId: "$idClinic",
							creatorId: "$idCreator",
							rdvTime: "$rdvTime",
							rdvStatus: "$rdvStatus"
						}
					}
				}
			},
			{ $sort: { 'id.clinicId': 1 } }
		], callback);
	}
}
module.exports.getRdvsByClinicIds = getRdvsByClinicIds;

/** The length of time slots in a schedule. */
const ScheduleSlotDuration = moment.duration(30, 'minute');

/**
 * Delete a rendez-vous.
 * @param {Object} changedStatus info
 * @param {Function} callback
 */
function deleteRdv(changedStatus, callback) {
	Rdv.updateOne(
		{
			idPatient: changedStatus.idPatient
		},
		{
			$set: {
				'idUsersEvents.removed': changedStatus.idUser,
				'timeEvents.removed': moment.tz(changedStatus.tzid).toISOString(),
				rdvStatus: changedStatus.status,
				deleted: true
			}
		}, callback
	);
}

module.exports.deleteRdv = deleteRdv;

/**
 * Gets the collection of rendez-vous occuring between `minTime` and `maxTime` for the specified clinic and
 * formatted (dates and statuses) to display to the user.
 *
 * @param {String} clinicId Requested clinic ID.
 * @param {Moment} minTime Required
 * @param {Moment} maxTime Required
 * @param {String} userRole Current user's role.
 * @param {Object} i18n Localizer instance.
 * @param {String} tzid Timezone.
 * @param {Function} callback Callback function.
 */
module.exports.getByRdvsByClinicIdForDateInterval = (clinicId, minTime, maxTime, userRole, i18n, tzid, callback) => {
	if (clinicId == null || minTime == null || maxTime == null) {
		callback(new Error('All parameters are mandatory'));
	} else {
		let groupStagePushParams = {
			id: '$idPatient',
			time: '$rdvTime',
			timeTaken: '$timeTaken',
			status: '$rdvStatus',
			suspectedCovid: '$suspectedCovid',
			complaintName: '$rdvComplaint',
			complaintDoc: { $arrayElemAt: ['$complaints', 0] },
			referringInstallation: { $ifNull: ['$referringInstallationDetails.description', i18n.__('_COMMON_UNDETERMINED')] }
		};

		if (userRole !== roleTypes.GESTIONNAIRECLINIC) {
			const referrer = {
				referrerFirstName: '$userDetails.prenom',
				referrerLastName: '$userDetails.nom'
			};

			groupStagePushParams = {
				...groupStagePushParams,
				...referrer
			};
		}

		Rdv.aggregate([
			{
				$match: {
					rdvTime: {
						$gte: minTime.toDate(),
						$lte: maxTime.toDate()
					},
					idClinic: { $eq: clinicId },
					deleted: false
				}
			},
			{
				$sort: { 'rdvTime': 1 }
			},
			{
				$lookup: {
					from: 'complaints',
					localField: 'rdvComplaintId',
					foreignField: 'complaintId',
					as: 'complaints'
				}
			},
			{
				$lookup: {
					from: 'places',
					localField: 'idClinic',
					foreignField: 'placeId',
					as: 'placeDetails'
				}
			},
			{
				$unwind: "$placeDetails"
			},
			{
				$lookup: {
					from: 'users',
					localField: 'idCreator',
					foreignField: 'email',
					as: 'userDetails'
				}
			},
			{
				$unwind: "$userDetails"
			},
			{
				$lookup: {
					from: 'places',
					localField: 'idPlaceCreator',
					foreignField: 'placeId',
					as: 'referringInstallationDetails'
				}
			},
			{
				$unwind: {
					path: '$referringInstallationDetails',
					preserveNullAndEmptyArrays: true
				}
			},
			{
				$group: {
					_id: '$idClinic',
					clinicDescription: { $first: '$placeDetails.description' },
					reportDate: { $first: '$rdvTime' },
					rdvs: {
						$push: groupStagePushParams
					}
				}
			}
		]).exec((err, result) => {
			if (err) {
				callback(err);
			} else {
				const locale = i18n.getLocale().slice(0, 2);
				const specificLocale = i18n.getLocale();
				const format = dateFormat[locale].longDateFormatWithTime;
				const formatReport = dateFormat[locale].longDateFormat;

				// Format dates and statuses according to the requested language param.
				result.forEach((item) => {
					item.reportDate = moment.tz(item.reportDate, tzid).locale(locale).format(formatReport);
					item.rdvs.forEach((rdv) => {
						if (rdv.complaintDoc && rdv.complaintDoc.language[specificLocale]) {
							rdv.complaint = rdv.complaintDoc.language[specificLocale].name;
						} else {
							rdv.complaint = rdv.complaintName;
						}

						rdv.time = moment.tz(rdv.time, tzid).locale(locale).format('HH:mm');
						rdv.status = i18n.__(getStatusTranslationKey(rdv.status));
						rdv.timeTaken = moment.tz(rdv.timeTaken, tzid).locale(locale).format(format);
					});
				});

				callback(err, result);
			}
		});
	}
}


/**
 * Gets the collection of timeslot of a clinic on a particular day (holiday schedule also available).
 * @param {String} clinicId Requested clinic ID.
 * @param {String} scheduleId Requested schedule ID.
 * @param {String} tzid, timezone
 * @param {Object} i18n Localizer instance.
 * @param {Function} callback
 */
function getConfiguredScheduleForClinic(clinicId, scheduleId, tzid, i18n, callback) {
	async.waterfall([
		function fetchClinic(callback) {
			const select = { placeId: 1, schedules: 1, _id: 0 };
			placeManager.getPlaceById(clinicId, select, i18n, (err, result) => {
				if (err)
					callback(err, null);
				else if (!result.schedules.length || !result.schedules.filter(schedule => schedule._id.toString() === scheduleId).length) {

					callback(new ReorientationError(
						errorCodes.MissingSchedule,
						'Can not find a schedule for specified date interval for place with a `placeId` of "' + clinicId + '".',
						i18n.__('_ERR_PLACE_CONFIG_BASE_SCHEDULE_MISSING_SCHEDULE', clinicId),
						404));
				}
				else {
					//have punctuals and holidays set to empty collections (not needed but required for computeClinicHours and isClinicOpened)
					//it is important to have those three set to empty since we are computing the base schedule (without amendments)
					result.punctualOpenings = [];
					result.punctualClosures = [];
					result.holidays = [];
					callback(null, result);
				}
			});
		},
		function buildSchedule(clinic, callback) {
			let result = [];
			//Only need the schedules we were ask for
			clinic.schedules = clinic.schedules.filter(schedule => schedule._id.toString() === scheduleId);

			const soonestEffDate = moment.tz(clinic.schedules[0].dateFrom, tzid).startOf('day');
			// get first 'sun' of next week(ShortDayNames stats on a 'sun')
			// date itself does not matter
			// loop throught every date including Holiday
			utilsDate.ShortDayNames.concat(['holiday']).forEach(dayShortName => {
				let schedule = [{
					placeId: clinic.placeId,
					rdvs: []
				}];
				let nbrTimeSlots = 1;
				const startOfDay = moment.tz(tzid).startOf('day');
				const clinicHours = computeClinicHours(clinic, clinic.schedules[0], startOfDay, tzid, i18n, dayShortName);
				const t = clinicHours.opensAt.clone();
				const endOfDay = clinicHours.closesAt;

				while (t.isBefore(endOfDay)) {
					const timeSlotStatus = isClinicOpened(clinic, clinic.schedules[0], clinicHours, t, tzid);

					nbrTimeSlots = 1;

					if (timeSlotStatus.multipleSlots) {
						nbrTimeSlots = (nbrTimeSlots < timeSlotStatus.multipleSlots.base) ? timeSlotStatus.multipleSlots.base : 1;
					}

					for (let i = 0; i < nbrTimeSlots; i++) {	//loop on timeslot (multislots as well)
						let item = {};

						if (timeSlotStatus.multipleSlots) {
							item = {
								status: ((timeSlotStatus.multipleSlots.base - timeSlotStatus.multipleSlots.closed) > i) ? 'available' : 'closed'
							};
						} else {
							item = {
								status: timeSlotStatus.isOpen ? 'available' : 'closed'
							};
						}

						addToRdvs(t, item, schedule[0].rdvs);
					}

					t.add(ScheduleSlotDuration);
				}

				const tempResult = {
					dayShortName: dayShortName,
					opensAt: clinicHours.opensAt,
					closesAt: clinicHours.closesAt,
					openSlotAgreementAmount: clinic.schedules[0].openSlotAgreementAmount[dayShortName],
					hours: clinic.schedules[0].hours[dayShortName],
					blockedHours: clinic.schedules[0].blockedHours[dayShortName],
					soonestPossibleEffectiveDate: soonestEffDate,
					patientLimit: clinicHours.patientLimit,
					unknownPatientLimit: clinicHours.unknownPatientLimit,
					multipleSlots: (clinic.schedules[0].multipleSlots) ? clinic.schedules[0].multipleSlots[dayShortName] : [],
					schedule: schedule,
				};

				result.push(tempResult);
			});
			callback(null, result);
		}
	], callback);
}
module.exports.getConfiguredScheduleForClinic = getConfiguredScheduleForClinic;

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Gets the translation key for the specified status.
 * @param {string} status Rendez-vous status code.
 * @return The translation key for the specified status.
 */
function getStatusTranslationKey(status) {
	return '_COMMON_RV_STATUS_' + status.toUpperCase();
}

