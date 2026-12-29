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
const moment = require('moment-timezone');
const tzid = "America/New_York";

// System under test
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/places').getPlannedHoursForClinic;

describe('routes/places.js .getPlannedHoursForClinic()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const targetPlaceId = 'xx';
	const userPlaceId = 'yy';
	let req, res, next, error, placePlannedHours, placeResponse, requestOptions;

	describe(`when it result in an error`, () => {
		describe('when \'placeManager.getPlacesAndDependents\' raises an error', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				error = new Error('some getPlacesAndDependents error');
				placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(error));

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldNotHaveCalledPlaceManagerGetPlaceById();

			// `logger.log`
			itShouldLogAnError();

			// `res.status`
			itShouldCallStatus(500);

			// `res.send`
			itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		});

		describe('when \'placeManager.getPlacesAndDependents\' returns that the user doesn\'t have authority', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				// Expected error
				error = new ReorientationError(errorCodes.Forbidden, 'Forbidden access on requested place.', null, 403);

				placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, []));

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldNotHaveCalledPlaceManagerGetPlaceById();

			// `logger.log`
			itShouldLogAReorientationError();

			// `res.status`
			itShouldCallStatus(403);

			// `res.send`
			itShouldCallResSendWithReorientationError('_ERR_PLACE_FORBIDDEN', '_INFO_TOAST_TYPE_ERROR');
		});

		describe('when \'placeManager.getPlaceById\' raises an error', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				error = new Error('some getPlaceById error');
				placeManager.getPlaceById.callsFake((placeId, select, i18n, callback) => callback(error));

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdCorrectly();

			// `logger.log`
			itShouldLogAnError();

			// `res.status`
			itShouldCallStatus(500);

			// `res.send`
			itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		});
	});

	describe(`usually`, () => {
		describe('when plannedHours modificationApplied is set to false', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdCorrectly();

			// `logger.log`
			itShouldNotLogErrors();

			// `res.json`
			itShouldCallResJsonCorrectlyForFilteredPlannedHours();
		});

		describe('when plannedHours modificationApplied is set to false, and the clinic\'s plannedHours doesn\'t have patientLimit', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				delete placeResponse.plannedHours[0].patientLimit;
				placeManager.getPlaceById.callsFake((clinicId, select, i18n, callback) => callback(null, placeResponse));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdCorrectly();

			// `logger.log`
			itShouldNotLogErrors();
		});

		describe('when plannedHours modificationApplied is set to false, and the clinic\'s plannedHours doesn\'t have unknownPatientLimit', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				delete placeResponse.plannedHours[0].unknownPatientLimit;
				placeManager.getPlaceById.callsFake((clinicId, select, i18n, callback) => callback(null, placeResponse));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdCorrectly();

			// `logger.log`
			itShouldNotLogErrors();

			// `res.json`
			itShouldCallResJsonCorrectlyForFilteredPlannedHours();
		});

		describe('when plannedHours modificationApplied is set to false, and the clinic\'s plannedHours doesn\'t have multipleSlots', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				delete placeResponse.plannedHours[0].multipleSlots;
				placeManager.getPlaceById.callsFake((clinicId, select, i18n, callback) => callback(null, placeResponse));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdCorrectly();

			// `logger.log`
			itShouldNotLogErrors();

			// `res.json`
			itShouldCallResJsonCorrectlyForFilteredPlannedHours();
		});

		describe('when plannedHours modificationApplied is set to true', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				placeResponse.plannedHours[0].modificationApplied = true;
				placeManager.getPlaceById.callsFake((clinicId, select, i18n, callback) => callback(null, placeResponse));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdCorrectly();

			// `logger.log`
			itShouldNotLogErrors();

			// `res.json`
			itShouldNotCallResJson();

			// `res.status`
			itShouldCallResStatusWith(204);
		});
	});

	function stubDependencies() {
		requestOptions = {
			params: { idClinic: targetPlaceId },
			body: {
				plannedHours: { 'someData': 'planned-hours' }
			},
			session: { user: { lieuPratique: userPlaceId } },
		};

		placePlannedHours = {
			_id: 'absdefgh',
			modificationApplied: false,
			modifiedAt: 'une date',
			modifiedBy: 'a@logibec.com',
			effectiveDate: 'une date',
			hours: {
				mon: { open: 480, close: 1200 },
				tue: { open: 480, close: 1200 },
				wed: { open: 480, close: 1200 },
				thu: { open: 480, close: 1200 },
				fri: { open: 480, close: 1200 },
				sat: { open: 480, close: 960 },
				sun: { open: 480, close: 960 },
				holiday: { open: 540, close: 660 }
			},
			blockedHours: {
				mon: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
				tue: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
				wed: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
				thu: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
				fri: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
				sat: [360],
				sun: [360],
				holiday: [360]
			},
			timeSlotsChangesCount: {
				mon: 15,
				tue: 15,
				wed: 15,
				thu: 15,
				fri: 15,
				sat: 15,
				sun: 15,
				holiday: 15
			},
			openSlotAgreementAmount:{
				mon: 15,
				tue: 15,
				wed: 15,
				thu: 15,
				fri: 15,
				sat: 15,
				sun: 15,
				holiday: 15
			},
			patientLimit:{
				mon: 1,
				tue: 1,
				wed: 1,
				thu: 1,
				fri: 1,
				sat: 1,
				sun: 1,
				holiday: 1
			},
			unknownPatientLimit:{
				mon: 1,
				tue: 1,
				wed: 1,
				thu: 1,
				fri: 1,
				sat: 1,
				sun: 1,
				holiday: 1
			}
		};

		placeResponse = {
			schedules: [{
				hours: {
					mon: { open: 480, close: 1200 },
					tue: { open: 480, close: 1200 },
					wed: { open: 480, close: 1200 },
					thu: { open: 480, close: 1200 },
					fri: { open: 480, close: 1200 },
					sat: { open: 480, close: 960 },
					sun: { open: 480, close: 960 },
					holiday: { open: 540, close: 660 }
				},
				blockedHours: {
					mon: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					tue: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					wed: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					thu: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					fri: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					sat: [360],
					sun: [360],
					holiday: [360]
				},
				openSlotAgreementAmount: {
					mon: 15,
					tue: 15,
					wed: 15,
					thu: 15,
					fri: 15,
					sat: 15,
					sun: 15,
					holiday: 15
				},
				dateFrom: moment.tz(tzid).add(-10, 'days').startOf('day').toDate(),
				dateTo: moment.tz(tzid).add(10, 'days').endOf('day').toDate()
			}],
			plannedHours: [ placePlannedHours ]
		};
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [userPlaceId, targetPlaceId]));
		sinon.stub(placeManager, 'getPlaceById')
			.callsFake((clinicId, select, i18n, callback) => callback(null, placeResponse));
	}


	function restoresAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		placeManager.getPlaceById.restore();
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly() {
		_itShouldCallPlaceManagerGetPlacesAndDependentsOnce();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithTwoParams();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithLieuPratique();
	}

	function itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents() {
		it('should not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsOnce() {
		it('should call `placeManager.getPlacesAndDependents` once', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithTwoParams() {
		it('should call `placeManager.getPlacesAndDependents` with two params', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithLieuPratique() {
		it('should call `placeManager.getPlacesAndDependents` with `lieuPratique`', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnceWith(userPlaceId, sinon.match.func);
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdCorrectly() {
		_itShouldCallPlaceManagerGetPlaceByIdOnce();
		_itShouldCallPlaceManagerGetPlaceByIdsWithThreeParams();
		_itShouldCallPlaceManagerGetPlaceByIdWithLieuPratique();
	}

	function itShouldNotHaveCalledPlaceManagerGetPlaceById() {
		it('should not have called `placeManager.getPlaceById`', () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdOnce() {
		it('should call `placeManager.getPlaceById` once', () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdsWithThreeParams() {
		it('should call `placeManager.getPlaceById` with 4 params', () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
	}

	function _itShouldCallPlaceManagerGetPlaceByIdWithLieuPratique() {
		it('should call `placeManager.getPlaceById` with clinicId and plannedHours', () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnceWith(
				targetPlaceId,
				{  _id: 0,  plannedHours: 1, schedules: 1 },
				sinon.match.object,
				sinon.match.func
				);
		});
	}


	// `logger.log`

	function itShouldLogAReorientationError() {
		itShouldCallLoggerLogOnce();
		_itLogsTheErrorWithType('warn');
		_itLogsWithPlacesSuffix();
		_itLogsTheErrorCode();
		_itLogsTheErrorMessage();
		itShouldLogTheTargetClinicId();
	}

	function itShouldLogAnError() {
		itShouldCallLoggerLogOnce();
		_itLogsTheErrorWithType('error');
		_itLogsWithPlacesSuffix();
		_itLogsTheErrorMessage();
	}

	function itShouldNotLogErrors() {
		it('should not log any errors', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}

	function itShouldCallLoggerLogOnce() {
		it(`should call 'logger' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itLogsTheErrorWithType(errType) {
		it(`logs the error with type level (level=${errType})`, () => {
			expect(logger.log).to.have.been.calledWith(errType, sinon.match.string);
		});
	}

	function _itLogsWithPlacesSuffix() {
		it(`should log with 'PLACES' suffix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
	}

	function _itLogsTheErrorMessage() {
		it(`logs the error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function _itLogsTheErrorCode() {
		it(`logs the error code`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}

	function itShouldLogTheTargetClinicId() {
		it('should log the target clinic ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}


	// `logger.log`

	function itShouldCallStatus(status) {
		it('should call status with ' + status, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendWithReorientationError(msgKey, typeKey) {
		_itShouldCallSendWithErrorCode();
		_itShouldCallSendWithErrorMessage(msgKey);
		_itShouldCallSendWithErrorType(typeKey);
	}

	function itShouldCallResSendWithError(msgKey, typeKey) {
		_itShouldCallSendWithErrorMessage(msgKey);
		_itShouldCallSendWithErrorType(typeKey);
	}

	function _itShouldCallSendWithErrorMessage(key) {
		it(`should call 'res.send' with error message ${key}`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function _itShouldCallSendWithErrorType(key) {
		it(`should call 'res.send' with error type ${key}`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				type: req.i18n.__(key)
			}));
		});
	}

	function _itShouldCallSendWithErrorCode() {
		it(`should call 'res.send' with error code`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				code: error.code
			}));
		});
	}


	// `res.json`

	function itShouldNotCallResJson() {
		it(`should not call 'res.json'`, () => {
			expect(res.json).to.have.not.been.called;
		});
	}

	function itShouldCallResJsonCorrectlyForFilteredPlannedHours() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithPlannedHoursGoodFields();
	}

	function itShouldCallResJsonCorrectlyForNotFilteredPlannedHours() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('hours');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('blockedHours');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('openSlotAgreementAmount');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('patientLimit');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('unknownPatientLimit');
	}

	function _itShouldCallResJsonOnce() {
		it('should call `res.json` once', () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResJsonWithOneParam() {
		it('should call `res.json` with one param', () => {
			expect(res.json.getCall(0).args).to.have.lengthOf(1);
		});
	}

	function _itShouldCallResJsonWithPlannedHoursGoodFields() {
		_itShouldCallResJsonWithPlannedHoursWhichDoesntHaveProperty('_id');
		_itShouldCallResJsonWithPlannedHoursWhichDoesntHaveProperty('modificationApplied');
		_itShouldCallResJsonWithPlannedHoursWhichDoesntHaveProperty('modifiedAt');
		_itShouldCallResJsonWithPlannedHoursWhichDoesntHaveProperty('modifiedBy');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('effectiveDate');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('hours');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('blockedHours');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('openSlotAgreementAmount');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('patientLimit');
		_itShouldCallResJsonWithPlannedHoursWhichHaveProperty('unknownPatientLimit');
	}

	function _itShouldCallResJsonWithPlannedHoursWhichDoesntHaveProperty(property) {
		it(`should call 'res.json' with 'plannedHours' which doesn\'t have property '${property}'`, () => {
			expect(res.json.getCall(0).args[0]).to.not.haveOwnProperty(property);
		});
	}

	function _itShouldCallResJsonWithPlannedHoursWhichHaveProperty(property) {
		it(`should call 'res.json' with 'plannedHours' which have property '${property}'`, () => {
			expect(res.json.getCall(0).args[0]).to.haveOwnProperty(property);
		});
	}

	function itShouldCallResSendWithReorientationErrorMsg(code) {
		it('should call \'res.send\' with an error message', () => {
			expect(res.send).to.have.been.calledWith({
				code: code,
				message: req.i18n.__('_ERR_PLACE_CONFIG_BASE_SCHEDULE_MISSING_SCHEDULE', targetPlaceId),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' with status ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}
});
