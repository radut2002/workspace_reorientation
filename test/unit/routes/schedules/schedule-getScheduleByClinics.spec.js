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
const tzid = "America/New_York";
var moment = require('moment-timezone');
moment.tz.setDefault(tzid);

// System under test
const scheduleManager = require('../../../../lib/scheduleManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const utils = require('../../../../lib/utils');
const sut = require('../../../../routes/schedules').getScheduleByClinics;

describe('routes/schedules.js .getScheduleByClinics()', () =>  {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const weekday = (moment().day() === 0 || moment().day() === 6 ) ? moment().add(2, 'day') : moment();
	const previewDate = moment(weekday).format('YYYY-MM-DD');

	let req, res, next, error;
	let clinicIds, user, userEmail, returnedSchedule, requestOptions, nbrDays, selectedComplaintId, pandemicSupport, checkForTimeslotAvailability;

	describe(`when 'schedules.getScheduleByClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			scheduleManager.getScheduleByClinics.callsFake((clinicIds, user, previewDate, nbrDays, i18n, tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `scheduleManager.getScheduleByClinics`
		itShouldCallScheduleManagerGetScheduleByClinicsOnce();
		itShouldCallScheduleManagerGetScheduleByClinicsWithGoodParams();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithErrorMsg('_INFO_UNKNOWN_ERROR');

		// `logger.log`
		itShouldCallLoggerLogWithError();
	});

	describe(`when 'schedules.getScheduleByClinics' returns a ReorientationError`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			error = new ReorientationError(
				errorCodes.MissingSchedule,
				'Can not find a schedule for specified date interval',
				null,
				404
			);
			scheduleManager.getScheduleByClinics.callsFake((clinicIds, user, previewDate, nbrDays, i18n, tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `scheduleManager.getScheduleByClinics`
		itShouldCallScheduleManagerGetScheduleByClinicsOnce();
		itShouldCallScheduleManagerGetScheduleByClinicsWithGoodParams();

		// `res.status`
		itShouldCallResStatusWith(404);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithReorError(errorCodes.MissingSchedule, 'Can not find a schedule for specified date interval');

		// `logger.log`
		itShouldCallLoggerLogWithError();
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

		after(restoreAllStubs);

		// `scheduleManager.getScheduleByClinics`
		itShouldCallScheduleManagerGetScheduleByClinicsOnce();
		itShouldCallScheduleManagerGetScheduleByClinicsWithGoodParams();

		// `res.json`
		itShouldCallResJsonOnce();
		itShouldCallResJsonWithSchedule();

		// `logger.log`
		itShouldNotCallLoggerLog();
	});

	describe('usually with multiple clinics in request parameter', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			clinicIds = 'xx, yy, zz';
			requestOptions.params.clinicIds = clinicIds;
			returnedSchedule = [{
				"placeId": "xx",
				"holidayEvents": [{
					"date": "some date",
					"cannotBeAHoliday": true,
					"reason": "Il est trop tard pour convertir cette journée en férié"
				}],
				"rdvs": [{
					"time": "some time",
					"status": "closed"
				}, {
					"time": "some time",
					"status": "closed"
				}]
			},
				{
					"placeId": "yy",
					"holidayEvents": [{
						"date": "some date",
						"cannotBeAHoliday": true,
						"reason": "Il est trop tard pour convertir cette journée en férié"
					}],
					"rdvs": [{
						"time": "some time",
						"status": "closed"
					}, {
						"time": "some time",
						"status": "closed"
					}]
				},
				{
					"placeId": "zz",
					"holidayEvents": [{
						"date": "some date",
						"cannotBeAHoliday": true,
						"reason": "Il est trop tard pour convertir cette journée en férié"
					}],
					"rdvs": [{
						"time": "some time",
						"status": "closed"
					}, {
						"time": "some time",
						"status": "closed"
					}]
				}];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `scheduleManager.getScheduleByClinics`
		itShouldCallScheduleManagerGetScheduleByClinicsOnce();
		itShouldCallScheduleManagerGetScheduleByClinicsWithGoodParams();

		// `res.json`
		itShouldCallResJsonOnce();
		itShouldCallResJsonWithSchedule();

		// `logger.log`
		itShouldNotCallLoggerLog();
	});

	function stubDependencies() {
		clinicIds = 'xx';
		userEmail = 'some email';
		user = { email: userEmail };
		nbrDays = 2;
		selectedComplaintId = 'zz';
		pandemicSupport = 'true';
		checkForTimeslotAvailability = 'false';

		requestOptions = {
			params: { clinicIds: clinicIds },
			query: {
				previewDate: previewDate,
				nbrDays: nbrDays,
				selectedComplaintId: selectedComplaintId,
				useSupportPandemicClinics: pandemicSupport,
				checkForTimeslotAvailability: checkForTimeslotAvailability
			},
			session: { user: user },
			user: {institution: {timezone:  tzid }}
		}

		returnedSchedule = [{
			"placeId": "xx",
			"holidayEvents": [{
				"date": "some date",
				"cannotBeAHoliday": true,
				"reason": "Il est trop tard pour convertir cette journée en férié"
			}],
			"rdvs": [{
				"time": "some time",
				"status": "closed"
			}, {
				"time": "some time",
				"status": "closed"
			}]
		}];

		sinon.stub(scheduleManager, 'getScheduleByClinics')
			.callsFake((clinicIds, user, previewDate, nbrDays, i18n, tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability, callback) => callback(null, returnedSchedule));
	}

	function restoreAllStubs() {
		scheduleManager.getScheduleByClinics.restore();
	}

	// `scheduleManager.getScheduleByClinics`

	function itShouldCallScheduleManagerGetScheduleByClinicsOnce() {
		it(`should call 'scheduleManager.getScheduleByClinics' once`, () => {
			expect(scheduleManager.getScheduleByClinics).to.have.been.calledOnce;
		});
	}

	function itShouldCallScheduleManagerGetScheduleByClinicsWithGoodParams() {
		it(`should call 'scheduleManager.getScheduleByClinics' once`, () => {
			expect(scheduleManager.getScheduleByClinics).to.have.been.calledWith(
				clinicIds.split(','),
				user,
				previewDate,
				nbrDays,
				sinon.match.object,
				tzid,
				selectedComplaintId,
				utils.stringToBoolean(pandemicSupport),
				utils.stringToBoolean(checkForTimeslotAvailability),
				sinon.match.func
			);
		});
	}


	// `logger.log`

	function itShouldNotCallLoggerLog() {
		it(`should not call 'logger.log'`, () => {
			expect(logger.log).to.not.have.been.called;
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger' with the good message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Schedule-clinic]'));
		});
		it(`should call 'logger' with the 'clinicId'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(clinicIds));
		});
		it(`should call 'logger' with the error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.json`

	function itShouldCallResJsonOnce() {
		it(`should call 'res.json' once`, () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function itShouldCallResJsonWithSchedule() {
		it(`should call 'res.json' with a schedule`, () => {
			expect(res.json).to.have.been.calledWith(returnedSchedule);
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' with a ${status} status`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendOnce() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function itShouldCallResSendWithErrorMsg(key) {
		it(`should call 'res.send' with error message ${key}`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itShouldCallResSendWithReorError(code, message) {
		it(`should call 'res.send' with an error message`, () => {
			expect(res.send).to.have.been.calledWith({
				code: code,
				message: message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		});
	}
});
