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
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/places').removeHoliday;

describe('routes/places.js .removeHoliday()', () => {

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
	let idClinic, places, sessionUserLieuPratique, dateToRemove, requestOptions;


	describe('when `placeManager.isPlaceActive` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.isPlaceActive` error');
			placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.removePlaceHoliday`
		itShouldNotCallPlaceManagerRemovePlaceHoliday();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `placeManager.isPlaceActive` returns place not active', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Expected error
			error = new Error('Requested place was either not found or inactive.');
			error.code = 'inactivePlace';

			placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(null, false));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.removePlaceHoliday`
		itShouldNotCallPlaceManagerRemovePlaceHoliday();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_ERR_PLACE_INACTIVE', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);

	});

	describe('when `placeManager.getPlacesAndDependents` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.getPlacesAndDependents` error');
			placeManager.getPlacesAndDependents.callsFake((lieuPratique, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.removePlaceHoliday`
		itShouldNotCallPlaceManagerRemovePlaceHoliday();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `placeManager.isPlaceActive` returns places that doesn\'t contain the `idClinic`', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Expected error
			error = new Error('Forbidden access on requested place.');
			error.code = 'forbidden';

			places = [
				'bb',
				'cc'
			];

			placeManager.getPlacesAndDependents.callsFake((lieuPratique, callback) => callback(null, places));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.removePlaceHoliday`
		itShouldNotCallPlaceManagerRemovePlaceHoliday();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_ERR_PLACE_FORBIDDEN', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(403);

	});

	describe('when `placeManager.removePlaceHoliday` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.removePlaceHoliday` error');
			placeManager.removePlaceHoliday.callsFake((ldClinic, dateToRemove, res, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.removePlaceHoliday`
		itShouldCallPlaceManagerRemovePlaceHolidayNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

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

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.removePlaceHoliday`
		itShouldCallPlaceManagerRemovePlaceHolidayNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldNotCallResStatus();

	});


	function stubDependencies() {
		idClinic = 'aa';
		sessionUserLieuPratique = 'bb';
		dateToRemove = '2019-01-01';

		requestOptions = {
			params: {
				idClinic: idClinic
			}, body: {
				holidayDateToDelete: dateToRemove
			}, session: {
				user: {
					lieuPratique: sessionUserLieuPratique
				}
			}
		};

		places = [
			'aa',
			'bb',
			'cc'
		];

		sinon.stub(placeManager, 'isPlaceActive').callsFake((clinicId, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((lieuPratique, callback) => callback(null, places));
		sinon.stub(placeManager, 'removePlaceHoliday').callsFake((idClinic, dateToRemove, res, callback) => callback(null));

	}

	function restoresAllStubs() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.removePlaceHoliday.restore();
	}


	// `placeManager.isPlaceActive`

	function itShouldCallPlaceManagerIsPlaceActiveNormally() {
		it('should call `placeManager.isPlaceActive` once', () => {
			expect(placeManager.isPlaceActive).to.have.been.calledOnce;
		});
		it('should call `placeManager.isPlaceActive` with 2 params', () => {
			expect(placeManager.isPlaceActive.getCall(0).args).to.be.lengthOf(2);
		});
		it('should call `placeManager.isPlaceActive` with `idClinic`', () => {
			expect(placeManager.isPlaceActive.getCall(0).args[0]).to.equals(idClinic);
		});
		it('should call `placeManager.isPlaceActive` with `callback`', () => {
			expect(placeManager.isPlaceActive.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsNormally() {
		_itShouldCallPlaceManagerGetPlacesAndDependentsOnce();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithTwoParams();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithSessionUserLieuPratique();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithCallback();
	}

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it('should not call `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsOnce() {
		it('should call `placeManager.getPlacesAndDependents` once', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithTwoParams() {
		it('should call `placeManager.getPlacesAndDependents` with 2 params', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.be.lengthOf(2);
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithSessionUserLieuPratique() {
		it('should call `placeManager.getPlacesAndDependents` with `sessionUserLieuPratique`', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.equal(sessionUserLieuPratique);
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithCallback() {
		it('should call `placeManager.getPlacesAndDependents` with `callback`', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `placeManager.removePlaceHoliday`

	function itShouldCallPlaceManagerRemovePlaceHolidayNormally() {
		it('should call `placeManager.removePlaceHoliday` once', () => {
			expect(placeManager.removePlaceHoliday).to.have.been.calledOnce;
		});
		it('should call `placeManager.removePlaceHoliday` with 4 params', () => {
			expect(placeManager.removePlaceHoliday.getCall(0).args).to.be.lengthOf(4);
		});
		it('should call `placeManager.removePlaceHoliday` with `idClinic`', () => {
			expect(placeManager.removePlaceHoliday.getCall(0).args[0]).to.equal(idClinic);
		});
		it('should call `placeManager.removePlaceHoliday` with `dateToRemove`', () => {
			expect(placeManager.removePlaceHoliday.getCall(0).args[1]).to.deep.equal(moment(dateToRemove).toDate());
		});
		it('should call `placeManager.removePlaceHoliday` with `res`', () => {
			expect(placeManager.removePlaceHoliday.getCall(0).args[2]).to.equal(res);
		});
		it('should call `placeManager.removePlaceHoliday` with `callback`', () => {
			expect(placeManager.removePlaceHoliday.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerRemovePlaceHoliday() {
		it('should not call `placeManager.removePlaceHoliday`', () => {
			expect(placeManager.removePlaceHoliday).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
		_itShouldCallLoggerLogWithIdClinic();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
		_itShouldCallLoggerLogWithIdClinic();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
		_itShouldCallLoggerLogWithIdClinic();
		_itShouldCallLoggerLogWithTheErrorCode();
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

	function _itShouldCallLoggerLogWithPlacesMsgPrefix() {
		it('should call `logger.log` with `[Places]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
	}

	function _itShouldCallLoggerLogWithIdClinic() {
		it('should call `logger.log` with clinic id', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idClinic));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorCode() {
		it('should call `logger.log` with `error.code`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse();
	}

	function itShouldCallResSendWithErrorMessages(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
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

	function _itShouldCallResSendWithResponse() {
		it('should call `res.send` with `response`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response').which.deep.equals('success');
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it('should call `res.send` with `type`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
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
