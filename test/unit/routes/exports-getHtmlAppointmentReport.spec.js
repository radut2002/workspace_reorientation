'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../loggerHelper');
const mockReq = require('../../requestHelper').mockReq;

// Libraries
const moment = require('moment-timezone');
const logger = require('../../../lib/logger');

// System under test
const rdvManager = require('../../../lib/rdvManager');
const { roleTypes } = require('../../../lib/roles');
const sut = require('../../../routes/exports').getHtmlAppointmentReport;

describe('routes/exports.js .getHtmlAppointmentReport()', () => {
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
	let userRole, requestOptions;

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getByRdvsByClinicIdForDateInterval`
		itShouldCallRdvManagergGetByRdvsByClinicIdForDateIntervalNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResSendNormally();

		// `next`
		itShouldNotCallNext();
	});

	describe(`usually - when no date is given in query`, () => {
		before(() => {
			stubDependencies();

			delete requestOptions.query.date;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getByRdvsByClinicIdForDateInterval`
		itShouldCallRdvManagergGetByRdvsByClinicIdForDateIntervalNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResSendNormally();

		// `next`
		itShouldNotCallNext();
	});

	describe(`when 'rdvManager.getByRdvsByClinicIdForDateInterval' returns an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error('some error');
			rdvManager.getByRdvsByClinicIdForDateInterval.callsFake((id, minTime, maxTime, userRole, i18n, tzid, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getByRdvsByClinicIdForDateInterval`
		itShouldCallRdvManagergGetByRdvsByClinicIdForDateIntervalNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextOnce();
	});


	function stubDependencies() {
		userRole = roleTypes.GESTIONNAIREETABLISSEMENT;

		requestOptions = {
			query: {
				date: moment()
			},
			params: {
				clinicId: '11'
			},
			body: {

			},
			user: {
				role: userRole,
				institution: {
					timezone: 'America/New_York'
				}
			}
		};

		sinon.stub(rdvManager, 'getByRdvsByClinicIdForDateInterval').callsFake((id, minTime, maxTime, userRole, i18n, tzid, callback) => callback(null, []));
	}

	function restoresAllStubs() {
		rdvManager.getByRdvsByClinicIdForDateInterval.restore();
	}


	// `rdvManager.getByRdvsByClinicIdForDateInterval`

	function itShouldCallRdvManagergGetByRdvsByClinicIdForDateIntervalNormally() {
		it(`should call 'rdvManager.getByRdvsByClinicIdForDateInterval' once`, () => {
			expect(rdvManager.getByRdvsByClinicIdForDateInterval).to.have.been.calledOnce;
		});
		it(`should call 'rdvManager.getByRdvsByClinicIdForDateInterval' with 7 arguments`, () => {
			expect(rdvManager.getByRdvsByClinicIdForDateInterval.getCall(0).args).to.have.lengthOf(7);
		});
		it(`should call 'rdvManager.getByRdvsByClinicIdForDateInterval' with type matching arguments`, () => {
			expect(rdvManager.getByRdvsByClinicIdForDateInterval).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.string,
				sinon.match.object,
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'rdvManager.getByRdvsByClinicIdForDateInterval' matching clinicId`, () => {
			expect(rdvManager.getByRdvsByClinicIdForDateInterval.getCall(0).args[0]).to.deep.equal('11');
		});
		it(`should call 'rdvManager.getByRdvsByClinicIdForDateInterval' matching user's role`, () => {
			expect(rdvManager.getByRdvsByClinicIdForDateInterval.getCall(0).args[3]).to.deep.equal(roleTypes.GESTIONNAIREETABLISSEMENT);
		});
		it(`should call 'rdvManager.getByRdvsByClinicIdForDateInterval' matching timezone`, () => {
			expect(rdvManager.getByRdvsByClinicIdForDateInterval.getCall(0).args[5]).to.deep.equal('America/New_York');
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with a 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[RDV]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
		it(`should call 'logger.log' with the clinic's ID`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('11'));
		});
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldNotCallLoggerLog() {
		it(`should not call 'logger.log'`, () => {
			expect(logger.log).to.have.not.been.called;
		});
	}


	// `res.render`

	function itShouldCallResSendNormally() {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with has two arguments`, () => {
			expect(res.render.getCall(0).args).to.be.lengthOf(2);
		});
		it(`should call 'res.render' with the pug file name`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('dailyClinicReport.pug');
		});
		it(`should call 'res.render' with 'generated' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('generated');
		});
		it(`should call 'res.render' with 'appointments' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('appointments');
		});
	}

	function itShouldNotCallResRender() {
		it(`should not call 'res.render'`, () => {
			expect(res.render).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldNotCallNext() {
		it(`should not call 'next'`, () => {
			expect(next).to.have.not.been.called;
		});
	}

	function itShouldCallNextOnce() {
		it(`should not 'next' once`, () => {
			expect(next).to.have.been.calledOnce;
		});
	}

});
