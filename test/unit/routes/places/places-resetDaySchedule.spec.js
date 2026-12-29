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
const sut = require('../../../../routes/places').resetDaySchedule;


describe('routes/places.js .resetDaySchedule()', () => {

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
	let requestOptions, idClinic, resetDate, sessionUserLieuPratique, placesIdDependents, placesWithStuffToRemove;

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalNormally();

		// `placeManager.resetSchedule`
		itShouldCallPlaceManagerResetScheduleNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(200);

		// `res.send`
		itShouldCallResSendNormally();

	});

	describe('when payload is missing `resetDate` field', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body = {};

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('resetDate');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('resetDate');

	});

	describe('when payload has an invalid `resetDate` field', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.resetDate = ""; // Empty string is invalid for moment.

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('resetDate');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('resetDate');

	});

	describe('when payload has a `resetDate` which is in the past', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.resetDate = moment().subtract(8, 'day').toDate();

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('resetDate');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('resetDate');

	});

	describe('when payload has a `resetDate` which is within two days', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.resetDate = moment().add(1, 'day');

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('resetDate');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('resetDate');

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogForReorError();
		_itShouldCallLoggerLogWithField('idClinic');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError('idClinic');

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

	});

	describe('when `placeManager.getPlacesByIdWithFilteredDateInterval` returns an error', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.getPlacesByIdWithFilteredDateInterval` error');
			placeManager.getPlacesByIdWithFilteredDateInterval.callsFake((idClinics, dateInterval, checkForMissingSchedule, useSupportPandemicClinics, callback) => callback(error));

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalNormally();

		// `placeManager.resetSchedule`
		itShouldNotCallPlaceManagerResetSchedule();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

	});

	describe('when `placeManager.resetSchedule` returns an error', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.resetSchedule` error');
			placeManager.resetSchedule.callsFake((idClinic, docsToRemove, callback) => callback(error));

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

		// `placeManager.getPlacesByIdWithFilteredDateInterval`
		itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalNormally();

		// `placeManager.resetSchedule`
		itShouldCallPlaceManagerResetScheduleNormally();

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
		resetDate = moment().add(3, 'day');

		requestOptions = {
			params: {
				idClinic: idClinic
			},
			body: {
				resetDate: resetDate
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

		placesIdDependents = [
			'aa'
		];
		placesWithStuffToRemove = [
			{
				punctualOpenings: [
					moment().add(3, 'day').toDate()
				],
				punctualClosures: [
					moment().add(3, 'day').toDate()
				],
				holidays: [
					moment().add(4, 'day').toDate()
				]
			}
		];

		sinon.stub(placeManager, 'isPlaceActive').callsFake((idClinic, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((lieuPratique, callback) => callback(null, placesIdDependents));
		sinon.stub(placeManager, 'getPlacesByIdWithFilteredDateInterval').callsFake((idClinics, dateInterval, checkForMissingSchedule, useSupportPandemicClinics, callback) => callback(null, placesWithStuffToRemove));
		sinon.stub(placeManager, 'resetSchedule').callsFake((idClinic, docsToRemove, callback) => callback(null));
    }

    function restoreAllDependencies() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.getPlacesByIdWithFilteredDateInterval.restore();
		placeManager.resetSchedule.restore();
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


	// `placeManager.getPlacesByIdWithFilteredDateInterval`

	function itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalNormally() {
		it('should call `placeManager.getPlacesByIdWithFilteredDateInterval` once', () => {
			expect(placeManager.getPlacesByIdWithFilteredDateInterval).to.have.been.calledOnce;
		});
		it('should call `placeManager.getPlacesByIdWithFilteredDateInterval` with 5 params', () => {
			expect(placeManager.getPlacesByIdWithFilteredDateInterval.getCall(0).args).to.have.lengthOf(5);
		});
		it('should call `placeManager.getPlacesByIdWithFilteredDateInterval` with the good params', () => {
			expect(placeManager.getPlacesByIdWithFilteredDateInterval).to.have.been.calledWith(
				[idClinic],
				sinon.match({
					dateFrom: moment(resetDate).startOf('day'),
					dateTo: moment(resetDate).endOf('day')
				}),
				sinon.match.bool,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetPlacesByIdWithFilteredDateInterval() {
		it('should not call `placeManager.getPlacesByIdWithFilteredDateInterval`', () => {
			expect(placeManager.getPlacesByIdWithFilteredDateInterval).to.have.not.been.called;
		});
	}


	// `placeManager.resetSchedule`

	function itShouldCallPlaceManagerResetScheduleNormally() {
		it('should call `placeManager.resetSchedule` once', () => {
			expect(placeManager.resetSchedule).to.have.been.calledOnce;
		});
		it('should call `placeManager.resetSchedule` with 3 params', () => {
			expect(placeManager.resetSchedule.getCall(0).args).to.have.lengthOf(3);
		});
		it('should call `placeManager.resetSchedule` with the good params', () => {
			expect(placeManager.resetSchedule).to.have.been.calledWith(
				idClinic,
				sinon.match({
					punctualOpenings: sinon.match.array,
					punctualClosures: sinon.match.array,
					holidays: sinon.match.array
				}),
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerResetSchedule() {
		it('should not call `placeManager.resetSchedule`', () => {
			expect(placeManager.resetSchedule).to.have.not.been.called;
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
		_itShouldCallResSendWithSuccess();
	}

	/**
	 *
	 * @param {*} localizedMsgKey The localized message key string (translation related)
	 */
	function itShouldCallResSendWithReorError(localizedMsgKey) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithLocalizedMessageKey(localizedMsgKey);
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

	function _itShouldCallResSendWithSuccess() {
		it('should call `res.send` with an object which contains a success response', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response').which.deep.equals('success');
		});
	}

	/**
	 *
	 * @param {*} localizedMsgKey The localized message key string (translation related)
	 */
	function _itShouldCallResSendWithLocalizedMessageKey(localizedMsgKey) {
		it(`should call \`res.send\` with message matching : ${  localizedMsgKey }`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(localizedMsgKey);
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
