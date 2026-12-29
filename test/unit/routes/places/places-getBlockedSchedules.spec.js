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
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/places').getBlockedSchedules;

describe('routes/places.js .getBlockedSchedules()', () =>  {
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
	let targetPlaceId, userPlaceId, requestOptions, blocked;
	let tzid = "America/New_York";
	describe('when `placeManager.getBlockedSchedules` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some error');
			placeManager.getBlockedSchedules.callsFake((clinicId, dates, tzid, callback) => callback(error))

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getBlockedSchedules`
		itShouldCallPlaceManagerGetBlockedSchedulesNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldRespondWithStatus(500);

		// `res.send`
		itRespondsWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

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

		// `placeManager.getBlockedSchedules`
		itShouldCallPlaceManagerGetBlockedSchedulesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResWithResult();
	});

	function stubDependencies() {
		targetPlaceId = 'xx';
		userPlaceId = 'yy';
		requestOptions = {
			params: { clinicId: targetPlaceId },
			body: {
				dateFrom: '2019-05-10T04:00:00.000Z',
				dateTo: '2019-07-10T04:00:00.000Z'
			},
			session: { user: { lieuPratique: userPlaceId }},
			user : { institution: tzid }
		};
		blocked = {
			holidays: [
				"2019-07-05T04:00:00.000Z",
				"2019-07-06T04:00:00.000Z"
			],
			punctualClosures: [
				"2019-06-25T18:30:00.000Z",
				"2019-06-25T19:00:00.000Z",
			],
			punctualOpenings: [
				"2019-06-25T21:00:00.000Z",
				"2019-06-25T22:00:00.000Z",
			]
		};

		sinon.stub(placeManager, 'getBlockedSchedules').callsFake((clinicId, dates, tzid, callback) => callback(null, blocked));
	}

	function restoreAllStubs() {
		placeManager.getBlockedSchedules.restore();
	}


	// `placeManager.getBlockedSchedules`

	function itShouldCallPlaceManagerGetBlockedSchedulesNormally() {
		it(`should call 'placeManager.getBlockedSchedules' once`, () => {
			expect(placeManager.getBlockedSchedules).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getBlockedSchedules' with matching type arguments`, () => {
			expect(placeManager.getBlockedSchedules).to.have.been.calledWith(
				targetPlaceId,
				requestOptions.body,
				requestOptions.user.institution.timezone,
				sinon.match.func
			);
		});
	}


	// `res.status`

	function itShouldRespondWithStatus(status) {
		it('should respond with a ' + status + ' status', () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call 'logger.log' with an '${ level }' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithPlacesMsgPrefix() {
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it(`should call 'logger.log' with 'error.message'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

	function itRespondsWithError(messageKey, typeKey) {
		it(`responds with error message ${ messageKey } and type ${ typeKey }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(messageKey),
				type: req.i18n.__(typeKey)
			}));
		});
	}


	// `res.json`

	function itShouldCallResWithResult () {
		it('should call `res` with the result', () => {
			expect(res.json).to.have.been.calledOnceWith(blocked);
		});
	}
});
