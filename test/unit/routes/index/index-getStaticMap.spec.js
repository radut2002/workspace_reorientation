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
const sut = require('../../../../routes/index').getStaticMap;

describe('routes/index.js .getStaticMap()', () => {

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
	let fromPlaceId, toPlaceId, destinationType, requestOptions, staticMap, formatter;

	describe('when `directionService.getStaticMap` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `directionService.getStaticMap` error');
			error.code = 'some code';

			directionService.getStaticMap.callsFake((from, to, destinationType, local, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getStaticMap`
		itShouldCallDirectionServiceGetStaticMapNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.json`
		itShouldCallResJsonWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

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

		// `rdvManager.getStaticMap`
		itShouldCallDirectionServiceGetStaticMapNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.json`
		itShouldCallResSendNormally();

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

		staticMap = {
			timestamp:'timestamp',
			sourceId: fromPlaceId,
			destinationId: toPlaceId,
			destinationType: destinationType,
			language: 'language',
			map: Buffer.from('a buffer')
		};

		sinon.stub(directionService, 'getStaticMap').callsFake((from, to, destinationType, local, callback) => callback(null, staticMap));

	}

	function restoresAllStubs() {
		directionService.getStaticMap.restore();
	}

	// `directionService.getStaticMap`

	function itShouldCallDirectionServiceGetStaticMapNormally() {
		it('should call `directionService.getStaticMap` once', () => {
			expect(directionService.getStaticMap).to.have.been.calledOnce;
		});
		it('should call `directionService.getStaticMap` with 5 params', () => {
			expect(directionService.getStaticMap.getCall(0).args).to.have.lengthOf(5);
		});
		it('should call `directionService.getStaticMap` with `fromPlaceId`', () => {
			expect(directionService.getStaticMap.getCall(0).args[0]).to.equal(fromPlaceId);
		});
		it('should call `directionService.getStaticMap` with `toPlaceId`', () => {
			expect(directionService.getStaticMap.getCall(0).args[1]).to.equal(toPlaceId);
		});
		it('should call `directionService.getStaticMap` with `destinationType`', () => {
			expect(directionService.getStaticMap.getCall(0).args[2]).to.equal(destinationType);
		});
		it('should call `directionService.getStaticMap` with `locale`', () => {
			expect(directionService.getStaticMap.getCall(0).args[3]).to.equal(req.i18n.getLocale());
		});
		it('should call `directionService.getStaticMap` with `callback`', () => {
			expect(directionService.getStaticMap.getCall(0).args[4]).to.be.a('Function');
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

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSetWithOneParam();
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

	function _itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithOneParam() {
		it(`should call "res.send" with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResSetWithOneParam() {
		it(`should call "res.set" with has one params`, () => {
			expect(res.set.getCall(0).args).to.be.lengthOf(1);
		});
	}

	_itShouldCallResSetWithOneParam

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
