'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const rdvManager = require('../../../../lib/rdvManager');
const sut = require('../../../../routes/places').addHolidays;

describe('routes/places.js .addHolidays()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const targetPlaceId = 'xx';
	const userPlaceId = 'yy';
	let nbrAppointmentAllowed = 1;
	let timeSlotBlockedResult;
	let requestOptions;
	let tzid = "America/New_York";
	var req, res, next, error;

	describe('when `placeManager.isPlaceActive` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some isPlaceActive error');
			placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();

		itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldNotHaveInvokePlaceManagerGetNbrAppointmentsAllowed();

		itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked();
		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `placeManager.getPlacesAndDependents` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getPlacesAndDependents error');
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldNotHaveInvokePlaceManagerGetNbrAppointmentsAllowed();

		itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked();
		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `placeManager.getNbrAppointmentsAllowed` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getNbrAppointmentsAllowed error');
			placeManager.getNbrAppointmentsAllowed
				.callsFake((clinicId, punctualClosures, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked();
		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `placeManager.isTimeSlotBlocked` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some isTimeSlotBlocked error');
			placeManager.isTimeSlotBlocked
				.callsFake((clinicId, punctualClosures, tzid, nbrAppointmentAllowed, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `rdvManager.IsAppointmentLimitReachForClinicIdAndRdvTime` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some IsAppointmentLimitReachForClinicIdAndRdvTime error');
			rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime
				.callsFake((clinicId, punctualClosures, tzid, nbrAppointmentAllowed, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();

		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `placeManager.doesClinicHasAlreadyAHoliday` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some doesClinicHasAlreadyAHoliday error');
			placeManager.doesClinicHasAlreadyAHoliday
				.callsFake((clinicId, holidays, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();

		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `placeManager.updatePlaceHolidays` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some updatePlaceHolidays error');
			placeManager.updatePlaceHolidays
				.callsFake((clinicId, modifiedDates, res, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();
		itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly();

		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('when `placeManager.IsPlaceActive` returns that the place is inactive', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			placeManager.isPlaceActive
				.callsFake((clinicId, callback) => callback(null, false));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();

		// `placeManager.getNbrAppointmentsAllowed`
		itShouldNotHaveInvokePlaceManagerGetNbrAppointmentsAllowed();

		itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked();
		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsTheTargetClinicId();
		itLogsAWarning('Requested place was either not found or inactive.');
		itRespondsWithErrorCode(errorCodes.InactivePlace);
		itRespondsWithErrorMessage('_ERR_PLACE_INACTIVE');
		itRespondsWithStatus(400);

	});

	describe('when `placeManager.getPlacesAndDependents` returns that the user doesn\'t have authority', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			placeManager.getPlacesAndDependents
				.callsFake((placeId, callback) => callback(null, []));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked();
		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsAWarning('Forbidden access on requested place.');
		itLogsTheTargetClinicId();
		itRespondsWithStatus(403);
		itRespondsWithErrorMessage('_ERR_PLACE_FORBIDDEN');
		itRespondsWithErrorCode(errorCodes.Forbidden);

	});

	describe('when `placeManager.isTimeSlotBlocked` returns a blocked timeslot', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			timeSlotBlockedResult.isTimeSlotBlocked = true;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			placeManager.isTimeSlotBlocked
				.callsFake((placeId, dates, tzid, nbrAppointmentsAllowed, callback) => callback(null, timeSlotBlockedResult));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();

		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();
		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsAWarning('unavailable');
		itLogsTheTargetClinicId();
		itRespondsWithStatus(409);
		itRespondsWithErrorMessage('_ERR_PLACE_ALREADY_BLOCKED');
		itRespondsWithErrorCode(errorCodes.Unavailable);

	});

	describe('when `rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime` returns that timeslot limit is reached', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime
				.callsFake((placeId, closures, tzid, nbrAppointmentAllowed, callback) => callback(null, true));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();

		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();
		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsAWarning('timeslot');
		itLogsAWarning('already taken');
		itRespondsWithStatus(409);
		itRespondsWithErrorMessage('_ERR_PLACE_ALREADY_TAKEN');
		itRespondsWithErrorCode(errorCodes.Unavailable);

	});

	describe('when `placeManager.doesClinicHasAlreadyAHoliday` returns that the date is already a holiday', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			placeManager.doesClinicHasAlreadyAHoliday
				.callsFake((placeId, holidays, tzid, callback) => callback(null, true));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();

		itDidNotInvokePlaceManagerUpdatePlaceHolidays();

		itLogsAWarning('unavailable');
		itLogsAWarning('already converted as a holiday');
		itRespondsWithStatus(409);
		itRespondsWithErrorMessage('_ERR_PLACE_ALREADY_CONVERTED');
		itRespondsWithErrorCode(errorCodes.Unavailable);

	});

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();
		itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly();
		itLogsTheTargetClinicId();
		itShouldRespondWithSuccess();

	});

	describe('when `holidayDate` in `body` is an Array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.holidayDate = ['some holiday date', 'some other holiday date'];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();
		itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly();
		itLogsTheTargetClinicId();
		itShouldRespondWithSuccess();

	});

	describe('when `holidayDate` in `body` is null', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.holidayDate = null;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();

		itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday();

		itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly();

		itLogsTheTargetClinicId();
		itShouldRespondWithSuccess();

	});

	describe('when `punctualDate` in `body` is an Array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.punctualDate = ['some punctual date', 'some other punctual date'];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.getNbrAppointmentsAllowed`
		itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly();

		itInvokesPlaceManagerIsTimeSlotBlockedCorrectly();
		itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();
		itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly();
		itLogsTheTargetClinicId();
		itShouldRespondWithSuccess();

	});

	describe('when `punctualDate` in `body` is null', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.punctualDate = null;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

		itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked();
		itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime();

		itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly();
		itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly();

		itLogsTheTargetClinicId();
		itShouldRespondWithSuccess();

	});

	// Some functions to stay DRY.

	function stubDependencies() {
		requestOptions = {
			params: { idClinic: targetPlaceId },
			body: {
				punctualDate: 'punctual-date',
				holidayDate: 'holiday-date'
			},
			session: { user: { lieuPratique: userPlaceId }},
			user: {institution: {timezone: tzid}}
		};
		timeSlotBlockedResult = {isTimeSlotBlocked : false, availableTimeSlots: 1};

		sinon.stub(placeManager, 'isPlaceActive')
			.callsFake((clinicId, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, targetPlaceId ]));
		sinon.stub(placeManager, 'getNbrAppointmentsAllowed')
			.callsFake((clinicId, timeSlot, tzid, callback) => callback(null, nbrAppointmentAllowed));
		sinon.stub(placeManager, 'isTimeSlotBlocked')
			.callsFake((clinicId, punctualClosures, tzid, nbrAppointmentsAllowed, callback) => callback(null, timeSlotBlockedResult));
		sinon.stub(rdvManager, 'isAppointmentLimitReachForClinicIdAndRdvTime')
			.callsFake((clinicId, punctualClosures, tzid, nbrAppointmentAllowed, callback) => callback(null, false));
		sinon.stub(placeManager, 'doesClinicHasAlreadyAHoliday')
			.callsFake((clinicId, holidays, tzid, callback) => callback(null, false));
		sinon.stub(placeManager, 'updatePlaceHolidays')
			.callsFake((clinicId, modifiedDates, res, callback) => callback(null));
	}

	function restoresAllStubs() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.getNbrAppointmentsAllowed.restore();
		placeManager.isTimeSlotBlocked.restore();
		rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime.restore();
		placeManager.doesClinicHasAlreadyAHoliday.restore();
		placeManager.updatePlaceHolidays.restore();
	}

	// `placeManager.isPlaceActive`

	function itInvokesPlaceManagerIsPlaceActiveCorrectly() {
		it('invokes `placeManager.isPlaceActive` with the specified clinic ID', () => {
			expect(placeManager.isPlaceActive)
				.to.have.been.calledOnceWith(req.params.idClinic, sinon.match.func);
		});
	}

	// `placeManager.getPlacesAndDependents`

	function itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents() {
		it('should not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function itInvokesPlaceManagerGetPlacesAndDependentsCorrectly() {
		it('invokes `placeManager.getPlacesAndDependents` with the user\'s lieuPratique', () => {
			expect(placeManager.getPlacesAndDependents)
				.to.have.been.calledOnceWith(userPlaceId, sinon.match.func);
		});
	}

	// `placeManager.getNbrAppointmentsAllowed`

	function itShouldNotHaveInvokePlaceManagerGetNbrAppointmentsAllowed() {
		it('should not invoke `placeManager.getNbrAppointmentsAllowed`', () => {
			expect(placeManager.getNbrAppointmentsAllowed).to.not.have.been.called;
		});
	}

	function itInvokesPlaceManagerGetNbrAppointmentsAllowedCorrectly() {
		it('invokes `placeManager.getNbrAppointmentsAllowed` with the user\'s lieuPratique', () => {
			expect(placeManager.getNbrAppointmentsAllowed).to.have.been.calledOnceWith(
				targetPlaceId,
				requestOptions.body.punctualDate,
				requestOptions.user.institution.timezone,
				sinon.match.func
			);
		});
	}

	// `placeManager.isTimeSlotBlocked`

	function itInvokesPlaceManagerIsTimeSlotBlockedCorrectly() {
		it('invokes `placeManager.isTimeSlotBlocked` with the specified clinic ID, punctual date and tzid', () => {
			expect(placeManager.isTimeSlotBlocked).to.have.been.calledOnceWith(
				targetPlaceId,
				requestOptions.body.punctualDate === null ? [] : (requestOptions.body.punctualDate instanceof Array ? requestOptions.body.punctualDate : [requestOptions.body.punctualDate]),
				requestOptions.user.institution.timezone,
				nbrAppointmentAllowed,
				sinon.match.func
			);
		});
	}

	function itShouldNotHaveCalledPlaceManagerIsTimeSlotBlocked() {
		it('should not have called `placeManager.isTimeSlotBlocked`', () => {
			expect(placeManager.isTimeSlotBlocked).to.not.have.been.called;
		});
	}

	// `rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime`

	function itInvokesRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTimeCorrectly() {
		it('invokes `rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime` with the specified clinic ID and punctual date', () => {
			expect(rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime).to.have.been.called;

			expect(rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime).to.have.been.calledOnceWith(
				targetPlaceId,
				requestOptions.body.punctualDate === null ? [] : (requestOptions.body.punctualDate instanceof Array ? requestOptions.body.punctualDate : [requestOptions.body.punctualDate]),
				requestOptions.user.institution.timezone,
				nbrAppointmentAllowed,
				sinon.match.func
			);
		});
	}

	function itShouldNotHaveCalledRdvManagerIsAppointmentLimitReachForClinicIdAndRdvTime() {
		it('should not have called `rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime`', () => {
			expect(rdvManager.isAppointmentLimitReachForClinicIdAndRdvTime).to.not.have.been.called;
		});
	}

	// `placeManager.doesClinicHasAlreadyAHoliday`

	function itInvokesPlaceManagerDoesClinicHasAlreadyAHolidayCorrectly() {
		it('invokes `placeManager.doesClinicHasAlreadyAHoliday` with the specified clinic ID and holiday', () => {
			expect(placeManager.doesClinicHasAlreadyAHoliday).to.have.been.calledOnceWith(
				targetPlaceId,
				requestOptions.body.holidayDate === null ? [] : (requestOptions.body.holidayDate instanceof Array ? requestOptions.body.holidayDate : [requestOptions.body.holidayDate]),
				requestOptions.user.institution.timezone,
				sinon.match.func
			)
		});
	}

	function itShouldNotHaveCalledPlaceManagerDoesClinicHasAlreadyAHoliday() {
		it('should not have called `placeManager.doesClinicHasAlreadyAHoliday`', () => {
			expect(placeManager.doesClinicHasAlreadyAHoliday).to.not.have.been.called;
		});
	}

	// `placeManager.updatePlaceHolidays`
	function itDidNotInvokePlaceManagerUpdatePlaceHolidays() {
		it('did not invoke `placeManager.updatePlaceHolidays`', () => {
			expect(placeManager.updatePlaceHolidays).not.to.have.been.called
		});
	}

	function itInvokesPlaceManagerUpdatePlaceHolidaysCorrectly() {
		it('invokes `placeManager.updatePlaceHolidays` with specified clinic ID and dates', () => {
			expect(placeManager.updatePlaceHolidays).to.have.been.calledOnceWith(
				targetPlaceId,
				{
					punctualClosures: requestOptions.body.punctualDate === null ? [] : (requestOptions.body.punctualDate instanceof Array ? requestOptions.body.punctualDate : [requestOptions.body.punctualDate]),
					holidays: requestOptions.body.holidayDate === null ? [] : (requestOptions.body.holidayDate instanceof Array ? requestOptions.body.holidayDate : [requestOptions.body.holidayDate])
				},
				sinon.match.any, // TODO remove this useless `res` param
				sinon.match.func
			);
		});
	}

	// `result`

	function itRespondsWithStatus(status) {
		it('responds with a ' + status, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itShouldRespondWithSuccess() {
		it('should respond with "success"', () => {
			expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
		});
	}

	// `error`

	function itRespondsWithErrorMessage(key) {
		it(`responds with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itRespondsWithErrorCode(key) {
		it(`responds with error code ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				code: key
			}));
		});
	}

	// `logs`

	function itLogsTheErrorMessage() {
		it('logs the error message (level=error)', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match(error.message));
		});
	}

	function itLogsAWarning(warning) {
		it(`logs a warning matching "${ warning }"`, () => {
			expect(logger.log).to.have.been.calledOnceWith('warn', sinon.match(warning));
		});
	}

	function itLogsTheTargetClinicId() {
		it('logs the target clinic ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}

});
