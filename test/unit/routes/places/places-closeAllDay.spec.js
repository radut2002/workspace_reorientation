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
const moment = require('moment');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);

// System under test
const placeManager = require('../../../../lib/placeManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/places').closeAllDay;

describe('routes/places.js .closeAllDay()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', function () {
		expect(sut).to.be.a('Function');
    });

    let req, res, next, error;
	let requestOptions, idClinic, sessionUserLieuPratique, punctualOpeningsRemoved, placesIdDependents, timeslotsToClose;

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventTwiceNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe('usually - with only some timeslotsToClose - punctualOpeningsRemoved as an empty array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.punctualOpeningsToRemove = [];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		it(`should call 'AuditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		itShoulCallAuditEventManagerOnceForPunctualClosuresAdded();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe('usually - with only some timeslotsToClose - punctualOpeningsRemoved doesn\'t exist', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete requestOptions.body.punctualOpeningsToRemove;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		it(`should call 'AuditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		itShoulCallAuditEventManagerOnceForPunctualClosuresAdded();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe('usually - with only some punctualOpeningsRemoved - timeslotsToClose as an empty array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.timeslotsToClose = [];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		it(`should call 'AuditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		itShoulCallAuditEventManagerOnceForPunctualOpeningsRemovedAsCall(0);

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe('usually - with only some punctualOpeningsRemoved - timeslotsToClose doesn\'t exist', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete requestOptions.body.timeslotsToClose;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		it(`should call 'AuditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		itShoulCallAuditEventManagerOnceForPunctualOpeningsRemovedAsCall(0);

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe('when payload has `timeslotsToClose` field which is other than an array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.timeslotsToClose = "a string";

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('timeslotsToClose');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_CLOSEALL_FIELD_NOT_AN_ARRAY', 'timeslotsToClose');
	});

	describe('when payload has `timeslotsToClose` field has an invalid date', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.timeslotsToClose = ["a string"];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('timeslotsToClose');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_CLOSEALL_FIELD_INVALID', 'timeslotsToClose');
	});

	describe('when payload has `timeslotsToClose` field has date in the past', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.timeslotsToClose = [moment().subtract(2, 'days')];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('timeslotsToClose');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_CLOSEALL_IS_IN_PAST', 'timeslotsToClose');
	});

	describe('when payload has `punctualOpeningsToRemove` field which is other than an array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.punctualOpeningsToRemove = "a string";

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('punctualOpeningsToRemove');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_CLOSEALL_FIELD_NOT_AN_ARRAY', 'punctualOpeningsToRemove');
	});

	describe('when payload has `punctualOpeningsToRemove` field has an invalid date', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.punctualOpeningsToRemove = ["a string"];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('punctualOpeningsToRemove');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_CLOSEALL_FIELD_INVALID','punctualOpeningsToRemove');
	});

	describe('when payload has `punctualOpeningsToRemove` field has date in the past', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.punctualOpeningsToRemove = [moment().subtract(2, 'days')];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('punctualOpeningsToRemove');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_CLOSEALL_IS_IN_PAST','punctualOpeningsToRemove');
	});

	describe('when payload has a missing `idClinic` field', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			idClinic = 'undefined';
			requestOptions.params = {};

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('idClinic');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_ID_CLINIC_FIELD_MISSING');
	});

	describe('when `placeManager.isPlaceActive` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.isPlaceActive` error');
			placeManager.isPlaceActive.callsFake((idClinic, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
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

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldNotCallPlaceManagerCloseAllDay();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe('when `placeManager.closeAllDay` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.closeAllDay` error');
			placeManager.closeAllDay.callsFake((idClinic, timeslots, punctual, tzid, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe('when the first `auditEventManager.createAuditEvent` returns an error on first call', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `auditEventManager.createAuditEvent` error');
			auditEventManager.createAuditEvent.onCall(0).callsFake((punctuals, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		it(`should call 'AuditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		itShoulCallAuditEventManagerOnceForPunctualClosuresAdded();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe('when the second `auditEventManager.createAuditEvent` returns an error on second call', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `auditEventManager.createAuditEvent` error');
			auditEventManager.createAuditEvent.onCall(1).callsFake((punctuals, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.closeAllDay`
		itShouldCallPlaceManagerCloseAllDayNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventTwiceNormally();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});


    function stubDependencies() {
		idClinic = 'aa';
		sessionUserLieuPratique = 'bb';
		punctualOpeningsRemoved = [moment().add('60', 'minutes')];
		timeslotsToClose = [moment(),moment().add('30', 'minutes')];
		requestOptions = {
			params: {
				idClinic: idClinic
			},
			body: {
				punctualOpeningsToRemove: punctualOpeningsRemoved,
				timeslotsToClose: timeslotsToClose
			},
			session: {
				user: {
					lieuPratique: sessionUserLieuPratique
				}
			},
			user: {
				institution: {
					timezone: tzid
				}
			}
		};
		placesIdDependents = [ 'aa' ];

		sinon.stub(placeManager, 'isPlaceActive').callsFake((idClinic, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((lieuPratique, callback) => callback(null, placesIdDependents));
		sinon.stub(placeManager, 'closeAllDay').callsFake((idClinic, timeslots, punctual, tzid, i18n, callback) => callback(null, timeslotsToClose, punctualOpeningsRemoved));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((auditEvent, callback) => callback(null, {}));
    }

    function restoreAllDependencies() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.closeAllDay.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `placeManager.isPlaceActive`

	function itShouldCallPlaceManagerIsPlaceActiveNormally() {
		it('should call `placeManager.isPlaceActive` once', () => {
			expect(placeManager.isPlaceActive).to.have.been.calledOnce;
		});
		it('should call `placeManager.isPlaceActive` two params', () => {
			expect(placeManager.isPlaceActive.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `placeManager.isPlaceActive` with the good params', () => {
			expect(placeManager.isPlaceActive).to.have.been.calledWith(
				idClinic,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerIsPlaceActive() {
		it('should not call `placeManager.isPlaceActive`', () => {
			expect(placeManager.isPlaceActive).to.have.not.been.called;
		});
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsNormally() {
		it('should call `placeManager.getPlacesAndDependents` once', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it('should call `placeManager.getPlacesAndDependents` with two params', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `placeManager.getPlacesAndDependents` with the good params', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sessionUserLieuPratique,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it('should not call `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.have.not.been.called;
		});
	}

	// `placeManager.closeAllDay`

	function itShouldCallPlaceManagerCloseAllDayNormally() {
		it('should call `placeManager.closeAllDay` once', () => {
			expect(placeManager.closeAllDay).to.have.been.calledOnce;
		});
		it('should call `placeManager.closeAllDay` with 6 params', () => {
			expect(placeManager.closeAllDay.getCall(0).args).to.have.lengthOf(6);
		});
		it('should call `placeManager.closeAllDay` with the good params', () => {
			expect(placeManager.closeAllDay).to.have.been.calledWith(
				idClinic,
				sinon.match.array,
				sinon.match.array,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerCloseAllDay() {
		it('should not call `placeManager.closeAllDay`', () => {
			expect(placeManager.closeAllDay).to.have.not.been.called;
		});
	}


// `auditEventManager.createAuditEvent`

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventTwiceNormally() {
		it(`should call 'auditEventManager.createAuditEvent' twice`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledTwice;
		});
		itShoulCallAuditEventManagerOnceForPunctualOpeningsRemovedAsCall(1);
		itShoulCallAuditEventManagerOnceForPunctualClosuresAdded();
	}

	function itShoulCallAuditEventManagerOnceForPunctualOpeningsRemovedAsCall(callNb) {
		it(`should call the second 'auditEventManager.createAuditEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb).args).to.have.lengthOf(2);
		});
		it(`should call the second 'auditEventManager.createAudiEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call the second 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
		it(`should call the second 'auditEventManager.createAuditEvent' with an audit event object having 'delete planned hours' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PLACE_PUNCTUAL_OPENINGS_REMOVED);
		});
		it(`should call the second 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call the second 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
		});
		it(`should call the second 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNb).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});
	}

	function itShoulCallAuditEventManagerOnceForPunctualClosuresAdded() {
		it(`should call the first 'auditEventManager.createAuditEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call the first 'auditEventManager.createAudiEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call the first 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
		it(`should call the first 'auditEventManager.createAuditEvent' with an audit event object having 'delete planned hours' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PLACE_PUNCTUAL_CLOSURES_ADDED);
		});
		it(`should call the first 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call the first 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
		});
		it(`should call the first 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithClinicId();
	}

	function itShouldCallLoggerLogForReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithErrorCode();
	}

	function itShouldCallLoggerLogInternalError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithClinicId();
		_itShouldCallLoggerLogWithErrorMessage();
	}

	function _itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call 'logger.log' with level ${ level }`, () => {
			expect(logger.log).to.have.been.calledWith(
				level,
				sinon.match.string
			);
		});
	}

	function _itShouldCallLoggerLogWithClinicId() {
		it('should call `logger.log` with the `idClinic`', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(idClinic)
			);
		});
	}

	function _itShouldCallLoggerLogWithErrorCode() {
		it('should call `logger.log` with the `badRequest` code', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('badRequest')
			);
		});
	}

	function _itShouldCallLoggerLogWithField(field) {
		it(`should call \`logger.log\` with field ${  field }`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(field)
			);
		});
	}

	function _itShouldCallLoggerLogWithErrorMessage() {
		it('should call `logger.log` with the `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(error.message)
			);
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
	}

	/**
	 *
	 * @param {*} localizedMsgKey The localized message key string (translation related)
	 * @param {*} field The localized message param string (translation related)
	 */
	function itShouldCallResSendWithReorError(localizedMsgKey, field) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithLocalizedMessageKey(localizedMsgKey, field);
	}

	function itShouldCallResSendWithInternalError() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithUnknownErrorMsg();
		_itShouldCallResSendWithToastrTypeError();
	}

	function _itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	/**
	 *
	 * @param {*} localizedMsgKey The localized message key string (translation related)
	 * @param {*} field The localized message param string (translation related)
	 */
	function _itShouldCallResSendWithLocalizedMessageKey(localizedMsgKey, field) {
		it(`should call \`res.send\` with message matching : ${  localizedMsgKey }`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(req.i18n.__(localizedMsgKey, field));
		});
	}

	function _itShouldCallResSendWithUnknownErrorMsg() {
		it(`should call \`res.send\` with unknown error message`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(req.i18n.__('_INFO_UNKNOWN_ERROR'));
		});
	}

	function _itShouldCallResSendWithToastrTypeError() {
		it(`should call \`res.send\` with toastr type error`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.contains(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}



});
