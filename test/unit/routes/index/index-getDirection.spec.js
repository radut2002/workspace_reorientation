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
moment.tz.setDefault("America/New_York");

// System under test
const directionService = require('../../../../lib/directionService');
const sut = require('../../../../routes/index').getDirection;

describe('routes/index.js .getDirection()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let fromPlaceId, toPlaceId, destinationType, requestOptions, directions, formatter;


	describe('when `directionService.getDirection` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `directionService.getDirection` error');
			error.code = 'some code';

			directionService.getDirection.callsFake((from, to, destinationType, local, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			formatter = new Intl.NumberFormat(req.i18n.getLocale());

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallDirectionServiceGetDirectionNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.json`
		itShouldCallResJsonWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `directions.duration` is < 3600', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			formatter = new Intl.NumberFormat(req.i18n.getLocale());

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallDirectionServiceGetDirectionNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.json`
		itShouldCallResJsonNormally();

		// `res.status`
		itShouldNotCallResStatus();

	});

	describe('when `directions.duration` is >= 3600', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			directions.duration = 3600;
			directionService.getDirection.callsFake((from, to, destinationType, local, callback) => callback(null, directions));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			formatter = new Intl.NumberFormat(req.i18n.getLocale());

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallDirectionServiceGetDirectionNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.json`
		itShouldCallResJsonNormally();

		// `res.status`
		itShouldNotCallResStatus();

	});


	function stubDependencies() {
		fromPlaceId = 'aa';
		toPlaceId = 'bb';
		destinationType = 'place'
		requestOptions = {
			query: {
				destinationType: destinationType
			},
			params: {
				sourceId: fromPlaceId,
				destinationId: toPlaceId,
			}, body: {

			}, session: {
				user: {

				}
			}
		};

		directions = {
			distance: 100,
			duration: 120,
			timestamp: 'timestamp',
			sourceId: fromPlaceId,
			sourceAddress: 'from address',
			destinationId: toPlaceId,
			destinationAddress: 'to address',
			destinationType: destinationType,
			language: 'language',
			copyrights: 'copyrights'
		};

		sinon.stub(directionService, 'getDirection').callsFake((from, to, destinationType, local, callback) => callback(null, directions));

	}

	function restoresAllStubs() {
		directionService.getDirection.restore();
	}


	// `directionService.getDirection`

	function itShouldCallDirectionServiceGetDirectionNormally() {
		it('should call `directionService.getDirection` once', () => {
			expect(directionService.getDirection).to.have.been.calledOnce;
		});
		it('should call `directionService.getDirection` with 5 params', () => {
			expect(directionService.getDirection.getCall(0).args).to.have.lengthOf(5);
		});
		it('should call `directionService.getDirection` with `fromPlaceId`', () => {
			expect(directionService.getDirection.getCall(0).args[0]).to.equal(fromPlaceId);
		});
		it('should call `directionService.getDirection` with `toPlaceId`', () => {
			expect(directionService.getDirection.getCall(0).args[1]).to.equal(toPlaceId);
		});
		it('should call `directionService.getDirection` with `destinationType`', () => {
			expect(directionService.getDirection.getCall(0).args[2]).to.equal(destinationType);
		});
		it('should call `directionService.getDirection` with `locale`', () => {
			expect(directionService.getDirection.getCall(0).args[3]).to.equal(req.i18n.getLocale());
		});
		it('should call `directionService.getDirection` with `callback`', () => {
			expect(directionService.getDirection.getCall(0).args[4]).to.be.a('Function');
		});
	}


	// `logger.log`

	function itShouldNotCallLoggerLog() {
		it('should not call `logger.log`', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithAppMsgPrefix();
		_itShouldCallLoggerLogWithErrorCode();
		_itShouldCallLoggerLogWithErrorMsg();
	}

	function _itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call "logger.log" with an "${ level }" level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithAppMsgPrefix() {
		it('should call `logger.log` with `[App]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[App]'));
		});
	}

	function _itShouldCallLoggerLogWithErrorCode() {
		it('should call `logger.log` with message that contains `error.code`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}

	function _itShouldCallLoggerLogWithErrorMsg() {
		it('should call `logger.log` with message that contains `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	// `res.json`

	function itShouldCallResJsonNormally() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithDirectionTimestamp();
		_itShouldCallResJsonWithDirectionfromPlaceId();
		_itShouldCallResJsonWithDirectiontoPlaceId();
		_itShouldCallResJsonWithDirectionFromPlaceAddress();
		_itShouldCallResJsonWithDirectionToPlaceAddres();
		_itShouldCallResJsonWithDirectionLanguage();
		_itShouldCallResJsonWithDirectionCopyrights();
		_itShouldCallResJsonWithDirectionDistance();
		_itShouldCallResJsonWithDirectionDuration();
	}

	function itShouldCallResJsonWithError() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithStatus();
		_itShouldCallResJsonWithErrorMessage();
	}

	function _itShouldCallResJsonOnce() {
		it('should call `res.json` once', () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResJsonWithOneParam() {
		it(`should call "res.json" with has one params`, () => {
			expect(res.json.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResJsonWithDirectionTimestamp() {
		it(`should call 'res.json' with 'direction' which contains 'timestamp'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('timestamp').which.deep.equals(directions.timestamp);
		});
	}

	function _itShouldCallResJsonWithDirectionfromPlaceId() {
		it(`should call 'res.json' with 'direction' which contains 'sourceId'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('sourceId').which.deep.equals(directions.sourceId);
		});
	}

	function _itShouldCallResJsonWithDirectiontoPlaceId() {
		it(`should call 'res.json' with 'direction' which contains 'destinationId'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('destinationId').which.deep.equals(directions.destinationId);
		});
	}

	function _itShouldCallResJsonWithDirectionFromPlaceAddress() {
		it(`should call 'res.json' with 'direction' which contains 'sourceAddress'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('sourceAddress').which.deep.equals(directions.sourceAddress);
		});
	}

	function _itShouldCallResJsonWithDirectionToPlaceAddres() {
		it(`should call 'res.json' with 'direction' which contains 'destinationAddress'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('destinationAddress').which.deep.equals(directions.destinationAddress);
		});
	}

	function _itShouldCallResJsonWithDirectionToPlaceAddres() {
		it(`should call 'res.json' with 'direction' which contains 'destinationType'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('destinationType').which.deep.equals(directions.destinationType);
		});
	}

	function _itShouldCallResJsonWithDirectionLanguage() {
		it(`should call 'res.json' with 'direction' which contains 'language'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('language').which.deep.equals(directions.language);
		});
	}

	function _itShouldCallResJsonWithDirectionCopyrights() {
		it(`should call 'res.json' with 'direction' which contains 'copyrights'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('copyrights').which.deep.equals(directions.copyrights);
		});
	}

	function _itShouldCallResJsonWithDirectionDistance() {
		it(`should call 'res.json' with 'direction' which contains 'distance'`, () => {

			expect(res.json.getCall(0).args[0]).to.have.property('distance').which.equals(req.i18n.__('_MODALCLINICMAP_DISTANCE_VALUE', formatter.format(Math.round(directions.distance / 100) / 10)));
		});
	}

	function _itShouldCallResJsonWithDirectionDuration() {
		it(`should call 'res.json' with 'direction' which contains 'duration'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('duration').which.exist;
		});
	}

	function _itShouldCallResJsonWithStatus() {
		it(`should call "res.json" with 'status'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('status').which.deep.equals('ERROR');
		});
	}

	function _itShouldCallResJsonWithErrorMessage() {
		it(`should call "res.json" with 'error.message'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('errorMessage').which.deep.equals(error.message);
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call "res.status" with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

	function itShouldNotCallResStatus() {
		it('should not call `res.status`', () => {
			expect(res.status).to.not.have.been.called;
		});
	}

});
