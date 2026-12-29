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
const logger = require('../../../../lib/logger');
const tzid = "America/New_York";
const moment = require('moment-timezone');
moment.tz.setDefault(tzid);

// Libraries
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');
const auditEventManager = require('../../../../lib/auditEventManager');
const ReorientationError = require('../../../../lib/ReorientationError');

// System under test
const sut = require('../../../../routes/places').deleteSchedule;

describe(`routes/places.js .deleteSchedule()`, () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const userLieuPratique = '12';
	let req, res, next, error, requestOptions, idClinic, scheduleId, deletedSchedule, modifiedSchedule, getPlaceByIdRes;

	describe(`when 'placeManager.isPlaceActive' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.deleteSchedule`
		itShouldNotCallPlaceManagerDeleteSchedule();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when 'placeManager.isPlaceActive' returns an inactive place - 'InactivePlace' error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, false));

			// Expected error
			error = new ReorientationError(
				errorCodes.InactivePlace,
				'Requested place was either not found or inactive.',
				req.i18n.__('_ERR_PLACE_INACTIVE'),
				400
			);

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.deleteSchedule`
		itShouldNotCallPlaceManagerDeleteSchedule();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorError();

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when 'placeManager.getPlacesAndDependents' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			error = new Error('some error');
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldNotCallPlaceManagerDeleteSchedule();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when 'placeManager.getPlacesAndDependents' returns no place - 'Forbidden' error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ userLieuPratique ]));

			// Expected error.
			error = new ReorientationError(
				errorCodes.Forbidden,
				'Forbidden access on requested place.',
				req.i18n.__('_ERR_PLACE_FORBIDDEN'),
				403
			);

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldNotCallPlaceManagerDeleteSchedule();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorError();

		// `res.status`
		itShouldCallResStatusWith(403);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when the payload isn't valid`, () => {
		describe(`idClinic is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				idClinic = null;
				requestOptions.params.idClinic = idClinic;

				// Expected error.
				error = new ReorientationError(
					errorCodes.BadRequest,
					'Invalid request. The following fields are invalid: "idClinic"',
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__('_ERR_ID_CLINIC_FIELD_MISSING')
					),
					400
				);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'placeManager.isPlaceActive'
			itShouldNotCallPlaceManagerIsPlaceActive();

			// 'placeManager.getPlacesAndDependents'
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.deleteSchedule`
			itShouldNotCallPlaceManagerDeleteSchedule();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `placeManager.getPlaceById`
			itShouldNotCallPlaceManagerGetPlaceById();

			// `logger.log`
			itShouldCallLoggerLogWithReorError();

			// `res.send`
			itShouldCallResSendWithReorError();

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.json`
			itShouldNotCallResJson();
		});

		describe(`scheduleId is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				scheduleId = null;
				requestOptions.params.scheduleId = scheduleId;

				// Expected error.
				error = new ReorientationError(
					errorCodes.BadRequest,
					'Invalid request. The following fields are invalid: "scheduleId"',
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__('_ERR_SCHEDULE_ID_MISSING')
					),
					400
				);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'placeManager.isPlaceActive'
			itShouldNotCallPlaceManagerIsPlaceActive();

			// 'placeManager.getPlacesAndDependents'
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.deleteSchedule`
			itShouldNotCallPlaceManagerDeleteSchedule();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `placeManager.getPlaceById`
			itShouldNotCallPlaceManagerGetPlaceById();

			// `logger.log`
			itShouldCallLoggerLogWithReorError();

			// `res.send`
			itShouldCallResSendWithReorError();

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.json`
			itShouldNotCallResJson();
		});

		describe(`idClinic and scheduleId is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				idClinic = null;
				scheduleId = null;
				requestOptions.params.idClinic = idClinic;
				requestOptions.params.scheduleId = scheduleId;

				// Expected error.
				error = new ReorientationError(
					errorCodes.BadRequest,
					'Invalid request. The following fields are invalid: "idClinic", "scheduleId"',
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						2,
						([req.i18n.__('_ERR_ID_CLINIC_FIELD_MISSING'), req.i18n.__('_ERR_SCHEDULE_ID_MISSING')]).join('", "')
					),
					400
				);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'placeManager.isPlaceActive'
			itShouldNotCallPlaceManagerIsPlaceActive();

			// 'placeManager.getPlacesAndDependents'
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.deleteSchedule`
			itShouldNotCallPlaceManagerDeleteSchedule();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `placeManager.getPlaceById`
			itShouldNotCallPlaceManagerGetPlaceById();

			// `logger.log`
			itShouldCallLoggerLogWithReorError();

			// `res.send`
			itShouldCallResSendWithReorError();

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.json`
			itShouldNotCallResJson();
		});
	});


	describe(`when 'placeManager.deleteSchedule' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
			error = new Error('some error');
			placeManager.deleteSchedule.callsFake((id, scheduleId, tzid, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldCallPlaceManagerDeleteScheduleCorreclty();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when first 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
			placeManager.deleteSchedule.callsFake((id, scheduleId, tzid, i18n, callback) => callback(null, {}, deletedSchedule, modifiedSchedule));
			error = new Error('some error');
			auditEventManager.createAuditEvent.onCall(0).callsFake((event, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldCallPlaceManagerDeleteScheduleCorreclty();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventOnce();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when second 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
			placeManager.deleteSchedule.callsFake((id, scheduleId, tzid, i18n, callback) => callback(null, {}, deletedSchedule, modifiedSchedule));
			auditEventManager.createAuditEvent.onCall(0).callsFake((event, callback) => callback(null, {}));
			error = new Error('some error');
			auditEventManager.createAuditEvent.onCall(1).callsFake((event, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldCallPlaceManagerDeleteScheduleCorreclty();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventTwice();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`when 'placeManager.getPlaceById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
			placeManager.deleteSchedule.callsFake((id, scheduleId, tzid, i18n, callback) => callback(null, {}, deletedSchedule, modifiedSchedule));
			auditEventManager.createAuditEvent.callsFake((event, callback) => callback(null, {}));
			error = new Error('some error');
			placeManager.getPlaceById.callsFake((id, select, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldCallPlaceManagerDeleteScheduleCorreclty();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventTwice();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdCorrectly();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.json`
		itShouldNotCallResJson();
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
			placeManager.deleteSchedule.callsFake((id, scheduleId, tzid, i18n, callback) => callback(null, {}, deletedSchedule, modifiedSchedule));
			auditEventManager.createAuditEvent.callsFake((event, callback) => callback(null, {}));
			placeManager.getPlaceById.callsFake((id, select, i18n, callback) => callback(null, getPlaceByIdRes));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.isPlaceActive'
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.deleteSchedule`
		itShouldCallPlaceManagerDeleteScheduleCorreclty();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventTwice();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdCorrectly();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldNotCallResSend();

		// `res.status`
		itShouldCallResStatusWith(200);

		// `res.json`
		itShouldCallResJsonWithResult();
	});

	function stubDependencies() {
		idClinic = '01';
		scheduleId = '33333333333333333333333333333333';

		requestOptions = {
			params: { idClinic: idClinic, scheduleId: scheduleId },
			session: { user: { lieuPratique: userLieuPratique }},
			user: { institution: { timezone: tzid } }
		};

		deletedSchedule = {
			_id: '33333333333333333333333333333333',
			dateTo: moment.tz(tzid).year(9998).endOf('year')
		};

		modifiedSchedule = {
			_id: '22222222222222222222222222222222',
			dateTo: moment.tz(tzid).year(9998).endOf('year')
		};

		getPlaceByIdRes = {
			placeId: idClinic,
			schedules: [
				{
					dateFrom: "2015-06-22T04:00:00.000Z",
					_id: "5e1dbd59c5a44c005986e17f",
					hours: [],
					blockedHours: [],
					openSlotAgreementAmount: {},
					patientLimit: {},
					unknownPatientLimit: {}
				},
				{
					_id: "5ea975538468eea64c9a641a",
					dateFrom: "2020-05-04T04:00:00.000Z",
				},
			],
			plannedHours: [
				{
					_id: "5f19c3a0d86b930e98d44915",
					timeSlotsChangeCount: {}
				}
			]
		};

		sinon.stub(placeManager, 'isPlaceActive');
		sinon.stub(placeManager, 'getPlacesAndDependents');
		sinon.stub(placeManager, 'deleteSchedule');
		sinon.stub(auditEventManager, 'createAuditEvent');
		sinon.stub(placeManager, 'getPlaceById');
	}

	function restoresAllStubs() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.deleteSchedule.restore();
		auditEventManager.createAuditEvent.restore();
		placeManager.getPlaceById.restore();
	}


	// 'placeManager.isPlaceActive'

	function itShouldNotCallPlaceManagerIsPlaceActive() {
		it(`should not call 'placeManager.isPlaceActive'`, () => {
			expect(placeManager.isPlaceActive).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerIsPlaceActiveCorrectly() {
		it(`should call 'placeManager.isPlaceActive' once`, () => {
			expect(placeManager.isPlaceActive).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.isPlaceActive' with 2 params`, () => {
			expect(placeManager.isPlaceActive.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.isPlaceActive' with matching types params`, () => {
			expect(placeManager.isPlaceActive).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.isPlaceActive' with the specified clinic ID`, () => {
			expect(placeManager.isPlaceActive.getCall(0).args[0]).to.have.deep.equal(req.params.idClinic);
		});
	}


	// 'placeManager.getPlacesAndDependents'

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it(`should not call 'placeManager.getPlacesAndDependents'`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with matching types params`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with the user's lieuPratique`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.have.deep.equal(userLieuPratique);
		});
	}


	// `placeManager.deleteSchedule`

	function itShouldNotCallPlaceManagerDeleteSchedule() {
		it(`should not call 'placeManager.deleteSchedule'`, () => {
			expect(placeManager.deleteSchedule).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerDeleteScheduleCorreclty() {
		it(`should call 'placeManager.deleteSchedule' once`, () => {
			expect(placeManager.deleteSchedule).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.deleteSchedule' with 5 arguments`, () => {
			expect(placeManager.deleteSchedule.getCall(0).args).to.have.lengthOf(5);
		});
		it(`should call 'placeManager.deleteSchedule' with matching type arguments`, () => {
			expect(placeManager.deleteSchedule).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.deleteSchedule' with the idClinic`, () => {
			expect(placeManager.deleteSchedule.getCall(0).args[0]).to.deep.equal(idClinic);
		});
		it(`should call 'placeManager.deleteSchedule' with the scheduleId`, () => {
			expect(placeManager.deleteSchedule.getCall(0).args[1]).to.deep.equal(scheduleId);
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.calledOnce;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventOnce() {
		it(`should call 'auditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAudiEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'delete schedule' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.SCHEDULE_DELETED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventTwice() {
		it(`should call 'auditEventManager.createAuditEvent' twice`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledTwice;
		});

		/* On first call. */
		it(`should call first 'auditEventManager.createAuditEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAudiEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call first 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
		it(`should call first 'auditEventManager.createAuditEvent' with an audit event object having 'delete schedule' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.SCHEDULE_DELETED);
		});
		it(`should call first 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call first 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
		});
		it(`should call first 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});

		/* On second call. */
		it(`should call second 'auditEventManager.createAuditEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args).to.have.lengthOf(2);
		});
		it(`should call second 'auditEventManager.createAudiEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call second 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
		it(`should call second 'auditEventManager.createAuditEvent' with an audit event object having 'modify schedule' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.SCHEDULE_MODIFIED);
		});
		it(`should call second 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call second 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
		});
		it(`should call second 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});
	}


	// `placeManager.getPlaceById`

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it(`should not call 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlaceByIdCorrectly() {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with matching types params`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlaceById' with the specified clinic ID`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[0]).to.deep.equal(req.params.idClinic);
		});
	}


	// 'logger.log'

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with [Places] prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
		it(`should call 'logger.log' with the target clinic ID`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idClinic));
		});
		it(`should call 'logger.log' with the target schedule ID`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(scheduleId));
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with [Places] prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldCallLoggerLogWithReorError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with [Places] prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
		if (idClinic) {
			it(`should call 'logger.log' with the target clinic ID`, () => {
				expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idClinic));
			});
		}
		if (scheduleId) {
			it(`should call 'logger.log' with the target schedule ID`, () => {
				expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(scheduleId));
			});
		}
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

	function itShouldNotCallResSend() {
		it(`should not call 'res.send'`, () => {
			expect(res.send).to.have.not.been.called;
		});
	}

	function itShouldCallResSendWithError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with 1 argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with matching type argument`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match.object);
		});
		it(`should call 'res.send' with 'message' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message')
				.which.deep.equals(req.i18n.__('_INFO_UNKNOWN_ERROR'));
		});
		it(`should call 'res.send' with 'type' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('type')
				.which.deep.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}

	function itShouldCallResSendWithReorError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with 1 argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with matching type argument`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match.object);
		});
		it(`should call 'res.send' with 'code' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('code')
				.which.deep.equals(error.code);
		});
		it(`should call 'res.send' with 'message' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message')
				.which.deep.equals(error.localizedMessage);
		});
		it(`should call 'res.send' with 'type' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('type')
				.which.deep.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// `res.json`

	function itShouldNotCallResJson () {
		it(`should not call 'res.json'`, () => {
			expect(res.json).to.have.not.been.called;
		});
	}

	function itShouldCallResJsonWithResult () {
		it(`should call 'res.json' once`, () => {
			expect(res.json).to.have.been.calledOnce;
		});
		it(`should call 'res.json' with schedules and plannedHours`, () => {
			expect(res.json).to.have.been.calledWith(sinon.match.array);
		});
		const excludedProperties = ['hours', 'blockHours', 'openSlotAgreementAmount', 'patientLimit', 'unknownPatientLimit', 'timeSlotsChangesCount'];
		excludedProperties.forEach(property => {
			it(`should call 'res.json' with object not having property '${property}'`, () => {
				expect(res.json.getCall(0).args[0]).to.all.satisfy((item) => !item.hasOwnProperty(property));
			});
		});
	}
});
