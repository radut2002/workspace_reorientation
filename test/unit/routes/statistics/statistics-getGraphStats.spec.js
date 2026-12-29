'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Librairies
const logger = require('../../../../lib/logger');
const statsManager = require('../../../../lib/statsManager');
const { STATS_RANGE } = require('../../../../lib/utils');
const ReorientationError = require('../../../../lib/ReorientationError');

// System under test
const sut = require('../../../../routes/statistics').getGraphStats;

describe('routes/statistics .getGraphStats()', () => {
	before(() => loggerHelper.stub());

	after(() => loggerHelper.restore());

	it('is a function', () => {
		expect(sut).to.be.a('function').of.lengthOf(3);
	});

	let requestOptions, req, res, next, error, userLieuPratique, userEmail;

	describe(`when 'statsManager.getGraphStats' returns an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error('some error');
			statsManager.getGraphStats.callsFake((range, placeId, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `statsManager.getGraphStats`
		itShouldCallStatsManagerGetGraphStatsCorrectly();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithError();
	});

	describe(`when 'statsManager.getGraphStats' returns a REOR error`, () => {
		before(() => {
			stubDependencies();

			error = new ReorientationError(
				'some code',
				'some message',
				'some localized message',
				400
			);
			statsManager.getGraphStats.callsFake((range, placeId, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `statsManager.getGraphStats`
		itShouldCallStatsManagerGetGraphStatsCorrectly();

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();
	});

	describe(`usually`, () => {
		Object.values(STATS_RANGE).forEach(range => {
			describe(`range '${range}'`, () => {
				before(() => {
					stubDependencies();

					requestOptions.params.range = range;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `statsManager.getGraphStats`
				itShouldCallStatsManagerGetGraphStatsCorrectly();

				// `res.status`
				itShouldNotCallResStatus();

				// `res.send`
				itShouldNotCallResSend();

				// `res.json`
				itShouldCallResJsonNormally();

				// `logger.log`
				itShouldCallLoggerLogNormally();
			});
		});
	});

	function stubDependencies() {
		loggerHelper.reset();

		userLieuPratique = '11';
		userEmail = 'a@b.c';
		requestOptions = {
			params: {
				range: STATS_RANGE.WEEK
			},
			query: {},
			body: {},
			user: {
				lieuPratique: userLieuPratique,
				email: userEmail
			}
		};

		sinon.stub(statsManager, 'getGraphStats').callsFake((range, placeId, i18n, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		statsManager.getGraphStats.restore();
	}


	// `statsManager.getGraphStats`

	function itShouldCallStatsManagerGetGraphStatsCorrectly() {
		it(`should call 'statsManager.getGraphStats' once`, () => {
			expect(statsManager.getGraphStats).to.have.been.calledOnce;
		});
		it(`should call 'statsManager.getGraphStats' with 4 arguments`, () => {
			expect(statsManager.getGraphStats.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'statsManager.getGraphStats' with matching type arguments`, () => {
			expect(statsManager.getGraphStats).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'statsManager.getGraphStats' with matching range`, () => {
			expect(statsManager.getGraphStats.getCall(0).args[0]).to.deep.equal(requestOptions.params.range);
		});
		it(`should call 'statsManager.getGraphStats' user lieu pratique as place ID`, () => {
			expect(statsManager.getGraphStats.getCall(0).args[1]).to.deep.equal(userLieuPratique);
		});

	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithStatsMsgPrefix();
		_itShouldCallLoggerLogWithUserEmail();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithStatsMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithStatsMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
		_itShouldCallLoggerLogWithTheErrorCode();
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call 'logger.log' with an '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithStatsMsgPrefix() {
		it(`should call 'logger.log' with '[Dashboard_Stats]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Dashboard_Stats]'));
		});
	}

	function _itShouldCallLoggerLogWithUserEmail() {
		it(`should call 'logger.log' with the user's email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it(`should call 'logger.log' with 'error.message'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorCode() {
		it(`should call 'logger.log' with 'error.code'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}


	// `res.send`

	function itShouldNotCallResSend() {
		it(`should not call 'res.send'`, () => {
			expect(res.send).to.have.not.been.called;
		});
	}

	function itShouldCallResSendWithReorError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with error code`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('code')
				.which.deep.equals(error.code);
		});
		it(`should call 'res.send' with error message`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message');
		});
		it(`should call 'res.send' with error type`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('type')
				.which.deep.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}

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
			expect(res.status).to.have.not.been.called;
		});
	}

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' with a ${status} status`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	// `res.json`

	function itShouldNotCallResJson() {
		it(`should not call 'res.json'`, () => {
			expect(res.json).to.have.not.been.called;
		});
	}

	function itShouldCallResJsonNormally() {
		it(`should call 'res.json' once`, () => {
			expect(res.json).to.have.been.calledOnce;
		});
		it(`should call 'res.json' with one argument`, () => {
			expect(res.json.getCall(0).args).to.have.lengthOf(1);
		});
	}
});
