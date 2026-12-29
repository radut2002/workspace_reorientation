'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librarie
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Librairies
const statsManager = require('../../../../lib/statsManager');
const { STATS_RANGE } = require('../../../../lib/utils');
const ReorientationError = require('../../../../lib/ReorientationError');

// System under test
const sut = require('../../../../routes/statistics').getStats;

describe('routes/statistics.getStats()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	let requestOptions, req, res, next, error, userLieuPratique, userEmail;

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'statsManager.getStats' returns an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error('some error');
			statsManager.getStats.callsFake((range, placeId, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `statsManager.getStats`
		itShouldCallStatsManagerGetStatsCorrectly();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithError();
	});

	describe(`when 'statsManager.getStats' returns a REOR error`, () => {
		before(() => {
			stubDependencies();

			error = new ReorientationError(
				'some code',
				'some message',
				'some localized message',
				400
			);
			statsManager.getStats.callsFake((range, placeId, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `statsManager.getStats`
		itShouldCallStatsManagerGetStatsCorrectly();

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
		const rangeList = Object.values(STATS_RANGE).filter(range => range !== STATS_RANGE.FOREVER);
		rangeList.forEach(range => {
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

				// `statsManager.getStats`
				itShouldCallStatsManagerGetStatsCorrectly(false);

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

		describe(`range 'forever' - no total`, () => {
			before(() => {
				stubDependencies();

				requestOptions.params.range = STATS_RANGE.FOREVER;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `statsManager.getStats`
			itShouldCallStatsManagerGetStatsCorrectly(false);

			// `res.status`
			itShouldNotCallResStatus();

			// `res.send`
			itShouldNotCallResSend();

			// `res.json`
			itShouldCallResJsonNormally();

			// `logger.log`
			itShouldCallLoggerLogNormally();
		});

		describe(`range 'forever' - total: 0`, () => {
			before(() => {
				stubDependencies();

				requestOptions.params.range = STATS_RANGE.FOREVER;
				requestOptions.query.total = 0;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `statsManager.getStats`
			itShouldCallStatsManagerGetStatsCorrectly(false);

			// `res.status`
			itShouldNotCallResStatus();

			// `res.send`
			itShouldNotCallResSend();

			// `res.json`
			itShouldCallResJsonNormally();

			// `logger.log`
			itShouldCallLoggerLogNormally();
		});

		describe(`range 'forever' - total: 1`, () => {
			before(() => {
				stubDependencies();

				requestOptions.params.range = STATS_RANGE.FOREVER;
				requestOptions.query.total = 1;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `statsManager.getStats`
			itShouldCallStatsManagerGetStatsCorrectly(true);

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

		sinon.stub(statsManager, 'getStats').callsFake((range, placeId, i18n, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		statsManager.getStats.restore();
	}


	// `statsManager.getStats`

	function itShouldCallStatsManagerGetStatsCorrectly(isAdmin) {
		it(`should call 'statsManager.getStats' once`, () => {
			expect(statsManager.getStats).to.have.been.calledOnce;
		});
		it(`should call 'statsManager.getStats' with 4 arguments`, () => {
			expect(statsManager.getStats.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'statsManager.getStats' with matching type arguments`, () => {
			expect(statsManager.getStats).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'statsManager.getStats' with matching range`, () => {
			expect(statsManager.getStats.getCall(0).args[0]).to.deep.equal(requestOptions.params.range);
		});
		if (isAdmin) {
			it(`should call 'statsManager.getStats' with admin place ID`, () => {
				expect(statsManager.getStats.getCall(0).args[1]).to.deep.equal('00');
			});
		} else {
			it(`should call 'statsManager.getStats' user lieu pratique as place ID`, () => {
				expect(statsManager.getStats.getCall(0).args[1]).to.deep.equal(userLieuPratique);
			});
		}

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
