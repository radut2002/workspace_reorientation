'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const logger = require('../../../../lib/logger');
const i18n = require('../../../translationHelper').i18n;
const tzid = "America/New_York";
var moment = require('moment-timezone');
moment.tz.setDefault(tzid);

// System under test
const Rdv = require('mongoose').model('Rdv');
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../lib/rdvManager').addRdv;

describe('lib/rdvManager.js .addRdv()', () => {
	let error, resultingError, resultingPlaces;
	let newRdv, savedRdv;
	let rdvTime, schedules;
	let timeBlockedResult, nbrApointmentsAllowed;

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallRdvFindProperly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldNotCallRdvDeleteOne();

		itShouldNotEndInError();

		itShouldResultCorrectly();

		itShouldNotCallLoggerLog();
	});

	describe('usually, with nbrApointmentsAllowed set to higher than 1', () => {
		before(done => {
			stubDependencies();
			//timeslots accept 2 appointments
			nbrApointmentsAllowed = 2;
			timeBlockedResult = {isTimeSlotBlocked: false, availableTimeSlots: nbrApointmentsAllowed};
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			placeManager.isTimeSlotBlocked.callsFake((idClinic, time, tzid, nbrApointmentsAllowed, callback) => callback(null, timeBlockedResult));
			//there is already one appointment taken for this timeslot
			Rdv.find.onCall(1).callsFake((match, callback) => callback(null, [{}]));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallRdvFindProperly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldNotCallRdvDeleteOne();

		itShouldNotEndInError();

		itShouldResultCorrectly();

		itShouldNotCallLoggerLog();
	});

	describe('usually, with placeId set to null', () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));

			newRdv.idClinic = null;
			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldNotCallPlaceManagerGetPlaceById();

		itShouldNotCallRdvAggregate();

		itShouldCallRdvSaveCorrectly();

		itShouldNotCallRdvDeleteOne();

		itShouldNotEndInError();

		itShouldResultCorrectly();

		itShouldNotCallLoggerLog();
	});

	describe(`when first 'Rdv.find' returns an error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some Rdv.find error');

			Rdv.find.onCall(0).callsFake((match, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldNotCallPlaceManagerGetNbrAppointmentsAllowed();

		itShouldNotCallPlaceManagerIsTimeSlotBlocked();

		itShouldNotCallPlaceManagerGetPlaceById();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'placeManager.getNbrAppointmentsAllowed' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some placeManager.getNbrAppointmentsAllowed error');
			placeManager.getNbrAppointmentsAllowed.callsFake((idClinic, time, tzid, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);

		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldNotCallPlaceManagerIsTimeSlotBlocked();

		itShouldNotCallPlaceManagerGetPlaceById();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldNotReturnResult();

	});

	describe(`when 'placeManager.isTimeSlotBlocked' returns an error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some placeManager.isTimeSlotBlocked error');

			placeManager.isTimeSlotBlocked.callsFake((idClinic, time, tzid, nbrApointmentsAllowed, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldNotCallPlaceManagerGetPlaceById();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'placeManager.isTimeSlotBlocked' returns a blocked slot`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('Could not create appointment, time slot unavailable.');  // Expected error.
			error.code = 'timeSlotUnavailable';
			timeBlockedResult.isTimeSlotBlocked = true;

			placeManager.isTimeSlotBlocked.callsFake((idClinic, time, tzid, nbrApointmentsAllowed, callback) => callback(null, timeBlockedResult));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldNotCallPlaceManagerGetPlaceById();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();
		itShouldMatchErrorCode();

		itShouldNotReturnResult();

		itShouldNotCallLoggerLog();
	});

	describe(`when 'placeManager.getPlaceById', on first call, returns a error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some placeManager.getPlaceById error');

			placeManager.getPlaceById.callsFake((idClinic, match, i18n, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldNotCallPlaceManagerGetPlaceByIdTwice();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();
		itShouldMatchErrorCode();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'placeManager.getPlaceById', on first call, is called with an excluded pathology`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('Could not create rdv, pathology is excluded for this clinic.'); // Expected error
			error.code = 'pathologyIsExcluded';
			const clinicRes = {
				excludedPathologies: [
					{
						pathologyId: newRdv.rdvComplaintId,
						effectiveDate: moment.tz(tzid).subtract(2, 'day'),
						blocId: '02'
					}
				]
			};

			placeManager.getPlaceById.callsFake((idClinic, match, i18n, callback) => callback(null, clinicRes));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldNotCallPlaceManagerGetPlaceByIdTwice();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();
		itShouldMatchErrorCode();

		itShouldNotCallLoggerLog();
	});

	describe(`when second 'Rdv.find' returns an error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some Rdv.find error');

			Rdv.find.onCall(1).callsFake((match, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldNotCallPlaceManagerGetPlaceByIdTwice();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when second 'Rdv.find' returns an event`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('Could not create appointment, appointment already taken.'); // Expected error.
			error.code = 'alreadyTaken';

			Rdv.find.onCall(1).callsFake((match, callback) => callback(null, [{}]));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldNotCallPlaceManagerGetPlaceByIdTwice();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();
		itShouldMatchErrorCode();

		itShouldNotReturnResult();

		itShouldNotCallLoggerLog();
	});

	describe(`when second 'Rdv.find' returns multiple events`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('Could not create appointment, appointment already taken.'); // Expected error.
			error.code = 'alreadyTaken';

			Rdv.find.onCall(1).callsFake((match, callback) => callback(null, [{}, {}]));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldNotCallPlaceManagerGetPlaceByIdTwice();

		itShouldNotCallRdvAggregate();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();
		itShouldMatchErrorCode();

		itShouldNotReturnResult();

		itShouldNotCallLoggerLog();
	});

	describe(`when 'Rdv.save' returns an error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some Rdv.save error');

			Rdv.prototype.save.callsFake(callback => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'Rdv.aggregate' returns an error`, () => {
		before(done => {
			stubDependencies();
			error = new Error('some Rdv.aggregate error');

			Rdv.aggregate.callsFake((aggregations, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldNotCallPlaceManagerGetPlaceByIdTwice();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'placeManager.getPlaceById', on second call, returns a error`, () => {
		before(done => {
			stubDependencies();
			error = new Error('some placeManager.getPlaceById error');
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldMatchErrorCode();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'placeManager.getPlaceById', on second call, returns a 'patientLimitReach' error`, () => {
		before(done => {
			stubDependencies();
			schedules[0].patientLimit = {
				sun: 2,
				sat: 2,
				fri: 2,
				thu: 2,
				wed: 2,
				tue: 2,
				mon: 2,
				holiday: 2
			} ;
			let events = [{
				_id: {
					clinicId: newRdv.idClinic
				},
				rdvs:[{},{},{}]
			}];

			Rdv.aggregate.callsFake((aggregations, callback) => callback(null, events));
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			// Expected error.
			error = new Error("Patient limit reach for clinic with id 03");
			error.code = 'patientLimitReach';


			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldNotCallRdvSave();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldMatchErrorCode();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when 'Rdv.save' returns an error with code 11000`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			// Expected error message
			error = new Error('Could not create appointment, appointment already taken.');

			error.code = 11000;

			Rdv.prototype.save.callsFake(callback => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallFirstSecondRdvFindCorrectlyOnly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();
		itShouldMatchNewErrorCode('alreadyTaken');

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when third 'Rdv.find' returns an error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some Rdv.find error');

			Rdv.find.onCall(2).callsFake((match, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallRdvFindProperly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldNotCallRdvDeleteOne();

		itShouldResultInAnError();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	describe(`when third 'Rdv.find' returns multiple rdv (duplicate situation)`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('Could not create appointment, appointment already taken.');   // Expected error.
			error.code = 'alreadyTaken';

			Rdv.find.onCall(2).callsFake((match, callback) => callback(null, [savedRdv, savedRdv]));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallRdvFindProperly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldCallRdvDeleteOneCorrectly();

		itShouldResultInAnError();
		itShouldMatchErrorCode();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithInfoLevel();
	});

	describe(`when third 'Rdv.deleteOne' returns an error`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((idClinic, match, i18n, callback) => callback(null, { schedules: schedules }));
			error = new Error('some Rdv.deleteOne error');

			Rdv.find.onCall(2).callsFake((match, callback) => callback(null, [savedRdv, savedRdv]));
			Rdv.deleteOne.callsFake((match, callback) => callback(error, null));

			sut(
				newRdv,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		itShouldCallRdvFindProperly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly();

		itShouldCallRdvAggregateCorrectly();

		itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly();

		itShouldCallRdvSaveCorrectly();

		itShouldCallRdvDeleteOneCorrectly();

		itShouldResultInAnError();

		itShouldNotReturnResult();

		_itShouldCallLoggerLogWithErrorLevel();
	});

	function stubDependencies() {
		nbrApointmentsAllowed = 1;
		timeBlockedResult = {isTimeSlotBlocked: false, availableTimeSlots: nbrApointmentsAllowed};
		rdvTime = moment({year:2020, month: 0, day: 25, hours: 16, minutes:0});
		schedules = [{
			hours: {
				sun: {
					open: 360,
					close: 360
				},
				sat: {
					open: 540,
					close: 1020
				},
				fri: {
					open: 420,
					close: 1140
				},
				thu: {
					open: 420,
					close: 1140
				},
				wed: {
					open: 420,
					close: 1140
				},
				tue: {
					open: 420,
					close: 1140
				},
				mon: {
					open: 420,
					close: 1140
				},
				holiday: {
					open: 360,
					close: 360
				}
			},
			blockedHours: {
				sun: [],
				sat: [],
				fri: [],
				thu: [],
				wed: [],
				tue: [],
				mon: [],
				holiday: []
			},
			patientLimit: {
				sun: 0,
				sat: 0,
				fri: 0,
				thu: 0,
				wed: 0,
				tue: 0,
				mon: 0,
				holiday: 0
			},
			dateFrom: rdvTime.startOf('day').toDate(),
			dateTo: rdvTime.endOf('day').toDate()
		}];

		newRdv = {
			rdvTime: rdvTime.toDate(),
			idClinic: '03',
			rdvComplaintId: '503',
			idCreator: 'admin@logibec.com',
			idPlaceCreator: '0',
			rdvComplaint: 'Lombalgie',
		};

		savedRdv = {
			idPatient: '67976400',
			idClinic: '03',
			idCreator: 'admin@logibec.com',
			idPlaceCreator: '00',
			idUsersEvents: { arrived: '', seen: '', cancelled: '', removed: '' },
			timeTaken: '2020-01-24T18:47:53.023Z',
			timeEvents: { arrived: null, seen: null, cancelled: null, removed: null },
			rdvTime: rdvTime.toDate(),
			rdvStatus: 'taken',
			rdvComplaint: 'Lombalgie',
			rdvComplaintId: 503,
			active: false,
		};

		// Stubs
		loggerHelper.stub();
		sinon.stub(Rdv, 'find');
		Rdv.find.onCall(0).callsFake((match, callback) => callback(null, [])); // checkPatientId
		sinon.stub(placeManager,'getNbrAppointmentsAllowed').callsFake((idClinic, time, tzid, callback) => callback(null, nbrApointmentsAllowed));
		sinon.stub(placeManager, 'isTimeSlotBlocked').callsFake((idClinic, time, tzid, nbrAppointmentsAllowed, callback) => callback(null,timeBlockedResult));
		sinon.stub(placeManager, 'getPlaceById').callsFake((idClinic, match, i18n, callback) => callback(null, { excludedPathologies: [] }));
		Rdv.find.onCall(1).callsFake((match, callback) => callback(null, [])); // checkDispoRdv
		sinon.stub(Rdv.prototype, 'save').callsFake(callback => callback(null, savedRdv)); // should return the new saved rdv
		Rdv.find.onCall(2).callsFake((match, callback) => callback(null, [savedRdv])); // checkForDuplicate
		sinon.stub(Rdv, 'deleteOne').callsFake((obj, callback) => callback(null));
		sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, []));
	}

	function restoreAllStubs() {
		loggerHelper.restore();
		Rdv.find.restore();
		placeManager.getNbrAppointmentsAllowed.restore();
		placeManager.isTimeSlotBlocked.restore();
		placeManager.getPlaceById.restore();
		Rdv.deleteOne.restore();
		Rdv.aggregate.restore();
		Rdv.prototype.save.restore();
	}

	// `Rdv.find`

	function itShouldCallFirstRdvFindCorrectlyOnly() {
		it(`should call 'Rdv.find' 1 time`, () => {
			expect(Rdv.find).to.have.been.calledOnce;
		});

		_itShouldCallRdvFindWithTwoArgsOnCall(0);
		_itShouldCallRdvFindWithPropertiesOnCall(['idPatient'], 0);
		_itShouldCallRdvFindWithValidIdPatientOnFirstCall();
		_itShouldCallRdvFindWithCallbackOnCall(0);
	}

	function itShouldCallFirstSecondRdvFindCorrectlyOnly() {
		it(`should call 'Rdv.find' 2 time`, () => {
			expect(Rdv.find).to.have.been.calledTwice;
		});

		_itShouldCallRdvFindWithTwoArgsOnCall(0);
		_itShouldCallRdvFindWithTwoArgsOnCall(1);

		_itShouldCallRdvFindWithPropertiesOnCall(['idPatient'], 0);
		_itShouldCallRdvFindWithPropertiesOnCall(['idClinic', 'rdvTime', 'deleted'], 1);

		_itShouldCallRdvFindWithValidIdPatientOnFirstCall();

		_itShouldCallRdvFindWithCallbackOnCall(0);
		_itShouldCallRdvFindWithCallbackOnCall(1);
	}

	function itShouldCallRdvFindProperly() {
		it(`should call 'Rdv.find' 3 times`, () => {
			expect(Rdv.find).to.have.been.calledThrice;
		});

		_itShouldCallRdvFindWithTwoArgsOnCall(0);
		_itShouldCallRdvFindWithTwoArgsOnCall(1);
		_itShouldCallRdvFindWithTwoArgsOnCall(2);

		_itShouldCallRdvFindWithPropertiesOnCall(['idPatient'], 0);
		_itShouldCallRdvFindWithPropertiesOnCall(['idClinic', 'rdvTime', 'deleted'], 1);
		_itShouldCallRdvFindWithPropertiesOnCall(['idClinic', 'rdvTime', 'deleted'], 2);

		_itShouldCallRdvFindWithValidIdPatientOnFirstCall();

		_itShouldCallRdvFindWithCallbackOnCall(0);
		_itShouldCallRdvFindWithCallbackOnCall(1);
		_itShouldCallRdvFindWithCallbackOnCall(2);
	}

	function _itShouldCallRdvFindWithTwoArgsOnCall(callNb) {
		it(`should call 'Rdv.find' with 2 args on call #${callNb}`, () => {
			expect(Rdv.find.getCall(callNb).args).to.have.lengthOf(2);
		});
	}

	function _itShouldCallRdvFindWithPropertiesOnCall(properties, callNb) {
		properties.forEach(prop => {
			it(`should call 'Rdv.find' with property '${prop}' on call #${callNb}`, () => {
				expect(Rdv.find.getCall(callNb).args[0]).to.haveOwnProperty(prop);
			});
		});
	}

	function _itShouldCallRdvFindWithValidIdPatientOnFirstCall() {
		describe(`for 'Rdv.find' 's first call`, () => {
			it(`should have a 'idPatient' over 999`, () => {
				expect(Number(Rdv.find.getCall(0).args[0].idPatient)).to.be.greaterThan(999);
			});

			it(`should have a 'idPatient' under 100 000 000`, () => {
				expect(Number(Rdv.find.getCall(0).args[0].idPatient)).to.be.lessThan(100000000);
			});
		});
	}

	function _itShouldCallRdvFindWithCallbackOnCall(callNb) {
		it(`should call 'Rdv.find' with a callback on call #${callNb}`, () => {
			expect(Rdv.find.getCall(callNb).args[1]).to.be.a('Function');
		});
	}


	// `placeManager.getNbrAppointmentsAllowed`

	function itShouldNotCallPlaceManagerGetNbrAppointmentsAllowed() {
		it(`should not call 'placeManager.getNbrAppointmentsAllowed'`, () => {
			expect(placeManager.getNbrAppointmentsAllowed).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetNbrAppointmentsAllowedCorrectly() {
		_itShouldCallPlaceManagerGetNbrAppointmentsAllowedOnce();
		_itShouldCallPlaceManagerGetNbrAppointmentsAllowedWith4Params();
		_itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithIdClinic();
		_itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithRdvTime();
		_itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithTzid();
		_itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithCallback();
	}

	function _itShouldCallPlaceManagerGetNbrAppointmentsAllowedOnce() {
		it(`should call 'placeManager.getNbrAppointmentsAllowed' once`, () => {
			expect(placeManager.getNbrAppointmentsAllowed).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerGetNbrAppointmentsAllowedWith4Params() {
		it(`should call 'placeManager.getNbrAppointmentsAllowed' with 4 params`, () => {
			expect(placeManager.getNbrAppointmentsAllowed.getCall(0).args).to.have.lengthOf(4);
		});
	}

	function _itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithIdClinic() {
		it(`should call 'placeManager.getNbrAppointmentsAllowed' with the new rdv's idClinic`, () => {
			expect(placeManager.getNbrAppointmentsAllowed.getCall(0).args[0]).to.deep.equal(newRdv.idClinic);
		});
	}

	function _itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithRdvTime() {
		it(`should call 'placeManager.getNbrAppointmentsAllowed' with the new rdv's time`, () => {
			expect(placeManager.getNbrAppointmentsAllowed.getCall(0).args[1]).to.deep.equal(moment.tz(newRdv.rdvTime, tzid).toDate());
		});
	}

	function _itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithTzid() {
		it(`should call 'placeManager.getNbrAppointmentsAllowed' with the right TZID`, () => {
			expect(placeManager.getNbrAppointmentsAllowed.getCall(0).args[2]).to.deep.equal(tzid);
		});
	}

	function _itShouldCallPlaceManagerGetNbrAppointmentsAllowedWithCallback() {
		it(`should call 'placeManager.getNbrAppointmentsAllowed' with a callback`, () => {
			expect(placeManager.getNbrAppointmentsAllowed.getCall(0).args[3]).to.be.a('Function');
		});
	}

	// `placeManager.isTimeSlotBlocked`

	function itShouldCallPlaceManagerIsTimeSlotBlockedCorrectly() {
		_itShouldCallPlaceManagerIsTimeSlotBlockedOnce();
		_itShouldCallPlaceManagerIsTimeSlotBlockedWith5Params();
		_itShouldCallPlaceManagerIsTimeSlotBlockedWithIdClinic();
		_itShouldCallPlaceManagerIsTimeSlotBlockedWithRdvTime();
		_itShouldCallPlaceManagerIsTimeSlotBlockedWithTzid();
		_itShouldCallPlaceManagerIsTimeSlotBlockedWithCallback();
	}

	function itShouldNotCallPlaceManagerIsTimeSlotBlocked() {
		it(`should not call 'placeManager.isTimeSlotBlocked'`, () => {
			expect(placeManager.isTimeSlotBlocked).to.have.not.been.called;
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedOnce() {
		it(`should call 'placeManager.isTimeSlotBlocked' once`, () => {
			expect(placeManager.isTimeSlotBlocked).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedWith5Params() {
		it(`should call 'placeManager.isTimeSlotBlocked' with 5 params`, () => {
			expect(placeManager.isTimeSlotBlocked.getCall(0).args).to.have.lengthOf(5);
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedWithIdClinic() {
		it(`should call 'placeManager.isTimeSlotBlocked' with the new rdv's idClinic`, () => {
			expect(placeManager.isTimeSlotBlocked.getCall(0).args[0]).to.deep.equal(newRdv.idClinic);
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedWithRdvTime() {
		it(`should call 'placeManager.isTimeSlotBlocked' with the new rdv's time`, () => {
			expect(placeManager.isTimeSlotBlocked.getCall(0).args[1]).to.deep.equal(moment.tz(newRdv.rdvTime, tzid).toDate());
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedWithTzid() {
		it(`should call 'placeManager.isTimeSlotBlocked' with the right TZID`, () => {
			expect(placeManager.isTimeSlotBlocked.getCall(0).args[2]).to.deep.equal(tzid);
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedWithNbrAppointementAllowed() {
		it(`should call 'placeManager.isTimeSlotBlocked' with the right nbrAppointementAllowed`, () => {
			expect(placeManager.isTimeSlotBlocked.getCall(0).args[3]).to.equal(nbrApointmentsAllowed);
		});
	}

	function _itShouldCallPlaceManagerIsTimeSlotBlockedWithCallback() {
		it(`should call 'placeManager.isTimeSlotBlocked' with a callback`, () => {
			expect(placeManager.isTimeSlotBlocked.getCall(0).args[4]).to.be.a('Function');
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdOnFirstCallCorrectly() {
		_itShouldCallPlaceManagerGetPlaceByIdWith3Params(0);
		_itShouldCallPlaceManagerGetPlaceByIdWithIdClinic(0);
		_itShouldCallPlaceManagerGetPlaceByIdWithMatch(0,'excludedPathologies');
		_itShouldCallPlaceManagerGetPlaceByIdWithCallback(0);
	}

	function itShouldCallPlaceManagerGetPlaceByIdOnSecondCallCorrectly() {
		_itShouldCallPlaceManagerGetPlaceByIdTwice();
		_itShouldCallPlaceManagerGetPlaceByIdWith3Params(1);
		_itShouldCallPlaceManagerGetPlaceByIdWithIdClinic(1);
		_itShouldCallPlaceManagerGetPlaceByIdWithMatch(1,'schedules');
		_itShouldCallPlaceManagerGetPlaceByIdWithCallback(1);
	}

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it(`should not call 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById).to.have.not.been.called;
		});
	}

	function itShouldNotCallPlaceManagerGetPlaceByIdTwice() {
		it(`should not call 'placeManager.getPlaceById' Twice`, () => {
			expect(placeManager.getPlaceById).to.have.not.been.calledTwice;
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdTwice() {
		it(`should call 'placeManager.getPlaceById' Twice`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledTwice;
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdWith3Params(callNb) {
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(callNb).args).to.have.lengthOf(4);
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdWithIdClinic(callNb) {
		it(`should call 'placeManager.getPlaceById' with the new rdv's clinic id`, () => {
			expect(placeManager.getPlaceById.getCall(callNb).args[0]).to.deep.equal(newRdv.idClinic);
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdWithMatch(callNb, property) {
		it(`should call 'placeManager.getPlaceById' with match object`, () => {
			expect(placeManager.getPlaceById.getCall(callNb).args[1]).to.haveOwnProperty(property);
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdWithCallback(callNb) {
		it(`should call 'placeManager.getPlaceById' with a callback`, () => {
			expect(placeManager.getPlaceById.getCall(callNb).args[3]).to.be.a('Function');
		});
	}


	// `Rdv.save`

	function itShouldCallRdvSaveCorrectly() {
		_itShouldCallRdvSaveOnce();
		_itShouldCallRdvSaveWithOneParam();
		_itShouldCallRdvSaveWithCallback();
	}

	function itShouldNotCallRdvSave() {
		it(`should not call 'Rdv.save'`, () => {
			expect(Rdv.prototype.save).to.have.not.been.called;
		});
	}

	function _itShouldCallRdvSaveOnce() {
		it(`should call 'Rdv.save' once`, () => {
			expect(Rdv.prototype.save).to.have.been.calledOnce;
		});
	}

	function _itShouldCallRdvSaveWithOneParam() {
		it(`should call 'Rdv.save' with one param`, () => {
			expect(Rdv.prototype.save.getCall(0).args).to.have.lengthOf(1);
		});
	}

	function _itShouldCallRdvSaveWithCallback() {
		it(`should call 'Rdv.save' with a callback`, () => {
			expect(Rdv.prototype.save.getCall(0).args[0]).to.be.a('Function');
		});
	}

	// `Rdv.aggregate`
	function itShouldCallRdvAggregateCorrectly() {
		_itShouldCallRdvAggregateOnce();
		_itShouldCallRdvAggregateWith2Params();
		_itShouldCallRdvAggregateWithCallback();
	}

	function _itShouldCallRdvAggregateOnce() {
		it(`should call 'Rdv.aggregate' once`, () => {
			expect(Rdv.aggregate).to.have.been.calledOnce;
		});
	}
	function _itShouldCallRdvAggregateWith2Params(){
		it(`should call 'Rdv.aggregate' with 2 params`, () => {
			expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(2);
		});
	};

	function _itShouldCallRdvAggregateWithCallback() {
		it(`should call 'Rdv.aggregate' with a callback`, () => {
			expect(Rdv.aggregate.getCall(0).args[1]).to.be.a('Function');
		});
	}

	function itShouldNotCallRdvAggregate() {
		it(`should not call 'Rdv.aggregate'`, () => {
			expect(Rdv.aggregate).to.have.not.been.called;
		});
	}
	// `Rdv.deleteOne`

	function itShouldCallRdvDeleteOneCorrectly() {
		_itShouldCallRdvDeleteOnce();
		_itShouldCallRdvDeleteWith2Params();
		_itShouldCallRdvDeleteWithIdPatientProp();
		_itShouldCallRdvDeleteOneWithValidIdPatient();
		_itShouldCallRdvDeleteWithCallback();
	}

	function _itShouldCallRdvDeleteOnce() {
		it(`should call 'Rdv.deleteOne' once`, () => {
			expect(Rdv.deleteOne).to.have.been.calledOnce;
		});
	}

	function _itShouldCallRdvDeleteWith2Params() {
		it(`should call 'Rdv.deleteOne' with 2 params`, () => {
			expect(Rdv.deleteOne.getCall(0).args).to.have.lengthOf(2);
		});
	}

	function _itShouldCallRdvDeleteWithIdPatientProp() {
		it(`should call 'Rdv.deleteOne' with 'idPatient' property`, () => {
			expect(Rdv.deleteOne.getCall(0).args[0]).to.haveOwnProperty('idPatient');
		});
	}

	function _itShouldCallRdvDeleteOneWithValidIdPatient() {
		describe(`when 'Rdv.deleteOne' is called`, () => {
			it(`should have a 'idPatient' over 999`, () => {
				expect(Number(Rdv.deleteOne.getCall(0).args[0].idPatient)).to.be.greaterThan(999);
			});

			it(`should have a 'idPatient' under 100 000 000`, () => {
				expect(Number(Rdv.deleteOne.getCall(0).args[0].idPatient)).to.be.lessThan(100000000);
			});
		});
	}

	function _itShouldCallRdvDeleteWithCallback() {
		it(`should call 'Rdv.deleteOne' with a callback`, () => {
			expect(Rdv.deleteOne.getCall(0).args[1]).to.be.a('Function');
		});
	}

	function itShouldNotCallRdvDeleteOne() {
		it(`should not call 'Rdv.deleteOne'`, () => {
			expect(Rdv.deleteOne).to.have.not.been.called;
		});
	}


	// `resultingError`

	function itShouldResultInAnError() {
		_itShouldReturnAnError();
		_itShouldMatchErrorMessage();
	}

	function _itShouldReturnAnError() {
		it(`should return an error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function _itShouldMatchErrorMessage() {
		it(`should match error`, () => {
			expect(resultingError.message).to.equal(error.message)
		});
	}

	function itShouldMatchErrorCode() {
		it(`should match error`, () => {
			expect(resultingError.code).to.equal(error.code)
		});
	}

	function itShouldMatchNewErrorCode(newErrorCode) {
		it(`should match error`, () => {
			expect(resultingError.code).to.equal(newErrorCode)
		});
	}

	function itShouldNotEndInError() {
		it(`should not result in error`, () => {
			expect(resultingError).to.be.null;
		});
	}


	// `resultingResult`

	function itShouldNotReturnResult() {
		it(`should not return a result`, () => {
			expect(resultingPlaces).to.not.exist;
		});
	}

	function itShouldResultCorrectly() {
		_itShouldEndInDefinedResult();
		_itShouldResultWithSavedRdv();
	}

	function _itShouldEndInDefinedResult() {
		it(`should result in a defined result`, () => {
			expect(resultingPlaces).to.exist;
		});
	}

	function _itShouldResultWithSavedRdv() {
		it(`should result with the saved RDV`, () => {
			expect(resultingPlaces).to.equal(savedRdv)
		})
	}


	// `logger.log`

	function itShouldNotCallLoggerLog() {
		it(`should not call 'logger.log'`, () => {
			expect(logger.log).to.have.not.been.called;
		});
	}

	function _itShouldCallLoggerLogWithErrorLevel() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithErrorLevel();
		_itShouldCallLoggerLogWithRdvPrefix();
		_itShouldCallLoggerLogWithErrorMessage();
	}

	function _itShouldCallLoggerLogWithInfoLevel() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithInfoLevel();
		_itShouldCallLoggerLogWithRdvPrefix();
		_itShouldCallLoggerLogWithErrorMessage();
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithErrorLevel() {
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithInfoLevel() {
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithRdvPrefix() {
		it(`should call 'logger.log' with '[RDV]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
	}

	function _itShouldCallLoggerLogWithErrorMessage() {
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}
});
