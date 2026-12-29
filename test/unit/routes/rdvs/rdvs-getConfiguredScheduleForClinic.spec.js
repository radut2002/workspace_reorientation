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
var moment = require('moment-timezone');
const tzid = "America/New_York";
// System under test
const roleTypes = require('../../../../lib/roles').roleTypes;
const rdvManager = require('../../../../lib/rdvManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const sut = require('../../../../routes/rdvs').getConfiguredScheduleForClinic;

describe('routes/rdvs.js .getConfiguredScheduleForClinic()', () =>  {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let clinicId, scheduleId, userEmail, returnedSchedule, requestOptions;

	describe('when `rdvManager.getConfiguredScheduleForClinic` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			rdvManager.getConfiguredScheduleForClinic.callsFake((
				clinicId,
				dayName,
				tzid,
				i18n,
				callback
			) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `rdvManager.getConfiguredScheduleForClinic`
		itShouldCallRdvManagerGetConfiguredScheduleForClinicOnce();
		itShouldCallRdvManagerGetConfiguredScheduleForClinicWithGoodParams();

		// `res`
		itShouldRespondWithStatus(500);
		itShouldCallResSendOnce();
		itShouldCallResSendWithErrorMsg('_ERR_BASIC_SCHEDULE_FETCHING');

		// `logger`
		it('should call `logger` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it('should call `logger` with `error` level', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it('should call `logger` with the good message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Schedule-clinic]'));
		});
		it('should call `logger` with the `clinicId`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(clinicId));
		});
		it('should call `logger` with the error message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});

	});

	describe('when `rdvManager.getConfiguredScheduleForClinic` returns a ReorientationError', () => {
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

			rdvManager.getConfiguredScheduleForClinic.callsFake((
				clinicId,
				scheduleId,
				tzid,
				i18n,
				callback
			) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `rdvManager.getConfiguredScheduleForClinic`
		itShouldCallRdvManagerGetConfiguredScheduleForClinicOnce();
		itShouldCallRdvManagerGetConfiguredScheduleForClinicWithGoodParams();

		// `res`
		itShouldRespondWithStatus(404);
		itShouldCallResSendOnce();
		itShouldCallResSendWithReorientationErrorMsg(errorCodes.MissingSchedule, 'Can not find a schedule for specified date interval');

		// `logger`
		it('should call `logger` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it('should call `logger` with `error` level', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it('should call `logger` with the good message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Schedule-clinic]'));
		});
		it('should call `logger` with the `clinicId`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(clinicId));
		});
		it('should call `logger` with the error message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});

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

		// `rdvManager.getConfiguredScheduleForClinic`
		itShouldCallRdvManagerGetConfiguredScheduleForClinicOnce();
		itShouldCallRdvManagerGetConfiguredScheduleForClinicWithGoodParams();

		// `res`
		itShouldCallResJsonOnce();
		itShouldCallResJsonWithSchedule();

		// `logger`
		itShouldNotCallLoggerLog();

	});

	function stubDependencies() {
		clinicId = 'xx';
		userEmail = 'yy';
		scheduleId ='zzz';

		requestOptions = {
			params: { clinicId: clinicId, scheduleId: scheduleId },
			user: {
				email: userEmail,
				role: roleTypes.ADMIN,
				institution: {
					timezone: "America/New_York"
				}
			}
		};

		returnedSchedule = {
			opensAt: "some opening time",
			closesAt: "some closing time",
			schedule: [{
				"time": "some time",
				"status": "closed"
			}, {
				"time": "some time",
				"status": "closed"
			}]
		};

		sinon.stub(rdvManager, 'getConfiguredScheduleForClinic')
			.callsFake((
				clinicId,
				scheduleId,
				tzid,
				i18n,
				callback
			) => callback(null, returnedSchedule));
	}

	function restoreAllStubs() {
		rdvManager.getConfiguredScheduleForClinic.restore();
	}

	function itShouldCallRdvManagerGetConfiguredScheduleForClinicOnce() {
		it('should have called `rdvManager.getConfiguredScheduleForClinic` once', () => {
			expect(rdvManager.getConfiguredScheduleForClinic).to.have.been.calledOnce;
		});
	}

	function itShouldCallRdvManagerGetConfiguredScheduleForClinicWithGoodParams() {
		it('should have called `rdvManager.getConfiguredScheduleForClinic` once', () => {
			expect(rdvManager.getConfiguredScheduleForClinic).to.have.been.calledWith(
				clinicId,
				scheduleId,
				tzid,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldRespondWithStatus(status) {
		it('should respond with a ' + status + ' status', () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function itShouldCallResSendWithErrorMsg(key) {
		it(`responds with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itShouldCallResJsonOnce() {
		it('should call `res.json` once', () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function itShouldCallResJsonWithSchedule() {
		it('should call `res.json` with a schedule', () => {
			expect(res.json).to.have.been.calledWith(returnedSchedule);
		});
	}

	function itShouldNotCallLoggerLog() {
		it('should not call `logger.log`', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}

	function itShouldCallResSendWithReorientationErrorMsg(code, message) {
		it('should call `res.send` with an error message', () => {
			expect(res.send).to.have.been.calledWith({
				code: code,
				message: message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		});
	}

});
