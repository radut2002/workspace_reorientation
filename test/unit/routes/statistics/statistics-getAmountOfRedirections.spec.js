'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Libraries
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Librairies
const statsManager = require('../../../../lib/statsManager');

// System under test
const sut = require('../../../../routes/statistics').getAmountOfRedirections;

describe('statistics.getAmountOfRedirections()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let requestOptions, req, res, next, error, amountOfRedirections;
	const tzid = "America/New_York";

	describe('usually', () => {
		describe('with \'forever\' range', () => {
			before(() => {
				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `statsManager.getStatsCurrentActivity`
			itShouldCallStatsManagerGetStatsCurrentActivityNormally();

			// `res.json`
			itShouldCallResJsonNormally();

			// `res.status`
			itShouldNotCallResStatus()

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');
		});
		describe('with \'random\' range', () => {
			before(() => {
				stubDependencies();

				requestOptions.query.range = 'random';

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `statsManager.getStatsCurrentActivity`
			itShouldCallStatsManagerGetStatsCurrentActivityNormally();

			// `res.json`
			itShouldCallResJsonNormally();

			// `res.status`
			itShouldNotCallResStatus()

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');
		});
		describe('without a range', () => {
			before(() => {
				stubDependencies();

				delete requestOptions.query.range;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `statsManager.getStatsCurrentActivity`
			itShouldCallStatsManagerGetStatsCurrentActivityNormally();

			// `res.json`
			itShouldCallResJsonNormally();

			// `res.status`
			itShouldNotCallResStatus()

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');
		});
	});
	describe(`when 'statsManager.getStatsCurrentActivity' returns an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error(`some 'statsManager.getStatsCurrentActivity' error`);
			statsManager.getStatsCurrentActivity.callsFake((range, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `statsManager.getStatsCurrentActivity`
		itShouldCallStatsManagerGetStatsCurrentActivityNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError('error');

		// `res.status`
		itShouldCallResStatus(500);

		// `res.send``
		itShouldCallResSendWithInternalError();
	});

	function stubDependencies() {
		requestOptions = {
			query: {
				range: 'forever'
			}
		};
		amountOfRedirections = 0;

		sinon.stub(statsManager, 'getStatsCurrentActivity').callsFake((range, i18n, callback) => callback(null, amountOfRedirections));
	}

	function restoresAllStubs() {
		loggerHelper.reset();
		statsManager.getStatsCurrentActivity.restore();
	}


	// `statsManager.getStatsCurrentActivity`

	function itShouldCallStatsManagerGetStatsCurrentActivityNormally () {
		it(`should call 'statsManager.getStatsCurrentActivity' once`, () => {
			expect(statsManager.getStatsCurrentActivity).to.have.been.calledOnce;
		});
		it(`should call 'statsManager.getStatsCurrentActivity' with 3 arguments`, () => {
			expect(statsManager.getStatsCurrentActivity.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'statsManager.getStatsCurrentActivity' with matching arguments`, () => {
			expect(statsManager.getStatsCurrentActivity).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'statsManager.getStatsCurrentActivity' with 'forever' as range argument if no range given`, () => {
			expect(statsManager.getStatsCurrentActivity.getCall(0).args[0]).to.deep.equal(requestOptions.query.range || 'forever');
		});
	}


	// `res.json`

	function itShouldCallResJsonNormally() {
		it(`should call 'res.json' once`, () => {
			expect(res.json).to.have.been.calledOnce;
		});
		it(`should call 'res.json' with 1 argument`, () => {
			expect(res.json.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.json' with matching type argument`, () => {
			expect(res.json).to.have.been.calledWith(
				sinon.match.object
			);
		});
		it(`should call 'res.json' with 'amountOfRedirections' key`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('amountOfRedirections').which.equals(amountOfRedirections);
		});
	}


	// `res.send`

	function itShouldCallResSendWithInternalError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with error message`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message')
				.which.deep.equals(req.i18n.__('_INFO_UNKNOWN_ERROR'));
		});
		it(`should call 'res.send' with error type`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('type')
				.which.deep.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}


	// `res.status`

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.not.have.been.called;
		});
	}

	function itShouldCallResStatus(status) {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with one argument`, () => {
			expect(res.status.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.status' with status '${status}'`, () => {
			expect(res.status.getCall(0).args[0]).to.equal(status);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithoutError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[Stats]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Stats]'));
		});
		it(`should call 'logger.log' with the given range or default 'forever'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(requestOptions.query.range || 'forever'));
		});
	}

	function itShouldCallLoggerLogWithError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[Stats]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Stats]'));
		});
		it(`should call 'logger.log' with error's code or error's message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code || error.message));
		});
	}
});
