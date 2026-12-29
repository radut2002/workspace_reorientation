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
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');

// System under test
const sut = require('../../../../routes/places').savePlannedHoursForClinic;

describe('routes/places.js .savePlannedHoursForClinic()', () => {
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
	const creationStatuses = { stepOne: "value",  stepTwo: "value",  stepThree: "value",  stepFour: "value",  stepFive: "value"};
	const userPlaceId = 'yy';
	const tzid = "America/New_York";
	let requestOptions, invalidFields;
	let req, res, next, error;

	describe('when `placeManager.getPlacesAndDependents` raises an error', () => {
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

		// `placeManager.savePlannedHours`
		itShouldNotCallPlaceManagerSavePlannedHours();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `placeManager.getPlacesAndDependancts`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.status`
		itRespondsWithStatus(500);

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe('when `placeManager.savePlannedHours` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some SavePlannedHours error');
			placeManager.savePlannedHours
				.callsFake((targetPlaceId, plannedHours,  callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.savePlannedHours`
		itShouldCallPlaceManagerSavePlannedHoursCorrectly();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `placeManager.getPlacesAndDependancts`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.status`
		itRespondsWithStatus(500);

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe('when `auditEventManager.createAuditEvent` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some audit error');
			auditEventManager.createAuditEvent
				.callsFake((event, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.savePlannedHours`
		itShouldCallPlaceManagerSavePlannedHoursCorrectly();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `placeManager.getPlacesAndDependancts`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectly();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.status`
		itRespondsWithStatus(500);

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe('when `placeManager.getPlacesAndDependents` returns an unauthorized user', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			placeManager.getPlacesAndDependents
				.callsFake((placeId, callback) => callback(null, []));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.savePlannedHours`
		itShouldNotCallPlaceManagerSavePlannedHours();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `placeManager.getPlacesAndDependancts`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsAWarning();
		itLogsTheTargetClinicId();

		// `res.status`
		itRespondsWithStatus(403);

		// `res.send`
		itRespondsWithErrorMessage('_ERR_PLACE_FORBIDDEN');
		itRespondsWithErrorCode(errorCodes.Forbidden);
	});

	describe('usually', () => {
		describe('without creationStatuses', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.savePlannedHours`
		itShouldCallPlaceManagerSavePlannedHoursCorrectly();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `placeManager.getPlacesAndDependancts`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectly();
		itShouldCallAuditEventManagerCreateAuditEventWithPropertyOfLength(1);

		// `logger.log`
		itLogsTheTargetClinicId();

		// `res.status`
		itRespondsWithStatus(200);

		// `res.send`
		itShouldRespondWithSuccess();
		});
		describe('with creationStatuses', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				requestOptions.body.creationStatuses = creationStatuses;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldCallPlaceManagerSavePlannedHoursCorrectly();

			// `placeManager.updateBasicInfos`
			itShouldCallPlaceManagerUpdateBasicInfosCorrectly();

			// `placeManager.getPlacesAndDependancts`
			itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventCorrectly();
			itShouldCallAuditEventManagerCreateAuditEventWithPropertyOfLength(2);

			// `logger.log`
			itLogsTheTargetClinicId();

			// `res.status`
			itRespondsWithStatus(200);

			// `res.send`
			itShouldRespondWithSuccess();
		});
	});

	describe('when there\'s a bad request', () => {
		describe('When the payload is undefined', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body = undefined;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.updateBasicInfos`
			itShouldNotCallPlaceManagerUpdateBasicInfos();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithErrorMessage('_ERR_EMPTY_REQUEST');
		});

		describe('When the payload is null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body = null;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithErrorMessage('_ERR_EMPTY_REQUEST');
		});

		describe('When the hours in the payload is null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.hours = null;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the hours in the payload is present but with invalid properties', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.hours = { 'lun': 1 };
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the hours in the payload is present, with valid properties but with invalid values', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				Object.keys(requestOptions.body.plannedHours.hours).forEach((k) => { requestOptions.body.plannedHours.hours[k] = 1; });

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the blockedhours in the payload is null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.blockedHours = null;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_BLOCKED_HOURS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the blockedhours is present but with invalid properties', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.blockedHours = { 'lun': 1 };
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_BLOCKED_HOURS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the openSlotAgreementAmount in the payload is null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.openSlotAgreementAmount = null;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_OPENSLOTS_AGREEMENT_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the openSlotAgreementAmount is present but with invalid properties', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.openSlotAgreementAmount = { 'lun': 1 };
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_OPENSLOTS_AGREEMENT_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the multipleSlots in the payload is null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.multipleSlots = null;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_MULTIPLESLOTS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		describe('When the multipleSlots is present but with invalid properties', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.multipleSlots = { 'lun': [] };
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_MULTIPLESLOTS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});

		//One last test set to check the aggregation of multiple invalid fields in the error message
		describe('When the multiple fields are null or present but with invalid properties', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.plannedHours.hours = null;
				requestOptions.body.plannedHours.blockedHours = { 'lun': 1 };
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_HOURS_FIELD'), req.i18n.__('_ERR_PLANNED_HOURS_BLOCKED_HOURS_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.savePlannedHours`
			itShouldNotCallPlaceManagerSavePlannedHours();

			// `placeManager.getPlacesAndDependancts`
			itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning();

			// `res.status`
			itRespondsWithStatus(400);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');
		});
	});

	function stubDependencies() {
		requestOptions = {
			params: { idClinic: targetPlaceId },
			body: {
				plannedHours: {
					hours: {
						mon: {open: 480, close: 1200},
						tue: {open: 480, close: 1200},
						wed: {open: 480, close: 1200},
						thu: {open: 480, close: 1200},
						fri: {open: 480, close: 1200},
						sat: {open: 480, close: 960},
						sun: {open: 480, close: 960},
						holiday: {open: 540, close: 660}
					}, blockedHours: {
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
					multipleSlots: {
						mon: [],
						tue: [],
						wed: [],
						thu: [],
						fri: [],
						sat: [],
						sun: [],
						holiday: []
					},
					effectiveDate: "2019-11-21T05:00:00.000Z"
				}
			},
			session: {user: {lieuPratique: userPlaceId}},
			user: {institution: tzid}
		};

		sinon.stub(placeManager, 'updateBasicInfos')
			.callsFake((placeId, updates, i18n, callback) => callback(null, {}));
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, targetPlaceId ]));
		sinon.stub(placeManager, 'savePlannedHours')
			.callsFake((placeId, plannedHours,  callback) => callback(null));
		sinon.stub(auditEventManager, 'createAuditEvent'). callsFake((auditEvent, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		placeManager.updateBasicInfos.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.savePlannedHours.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// `placeManager.updateBasicInfos`

	function itShouldNotCallPlaceManagerUpdateBasicInfos() {
		it('should not have called `placeManager.`', () => {
			expect(placeManager.updateBasicInfos).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerUpdateBasicInfosCorrectly() {
		it('invokes `placeManager.updateBasicInfos` once', () => {
			expect(placeManager.updateBasicInfos).to.have.been.calledOnce;
		});
		it('invokes `placeManager.updateBasicInfos` with 4 arguments', () => {
			expect(placeManager.updateBasicInfos.getCall(0).args).to.have.lengthOf(4);
		});

		it('invokes `placeManager.updateBasicInfos` with the clinicId and plannedHours', () => {
			expect(placeManager.updateBasicInfos).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func);
		});
	}

	// `placeManager.savePlannedHours`

	function itShouldNotCallPlaceManagerSavePlannedHours() {
		it('should not have called `placeManager.savePlannedHours`', () => {
			expect(placeManager.savePlannedHours).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerSavePlannedHoursCorrectly() {
		it('invokes `placeManager.savePlannedHours` once', () => {
			expect(placeManager.savePlannedHours).to.have.been.calledOnce;
		});
		it('invokes `placeManager.savePlannedHours` with 3 arguments', () => {
			expect(placeManager.savePlannedHours.getCall(0).args).to.have.lengthOf(3);
		});
		it('invokes `placeManager.savePlannedHours` with the clinicId and plannedHours', () => {
			expect(placeManager.savePlannedHours).to.have.been.calledWith(req.params.idClinic, req.body.plannedHours, sinon.match.func);
		});
	}


	// `placeManager.getPlacesAndDependancts`

	function itShouldNotHaveCalledPlaceManagerGetPlacesAndDependents() {
		it('should not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly() {
		it('invokes `placeManager.getPlacesAndDependents` once', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it('invokes `placeManager.getPlacesAndDependents` with 2 arguments', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it('invokes `placeManager.getPlacesAndDependents` with the user\'s lieuPratique', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(userPlaceId, sinon.match.func);
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldCallAuditEventManagerCreateAuditEventCorrectly() {
		it(`should call 'auditEventManager.createAudiEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAudiEvent' with 2 arguments`, () => {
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
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'planned hours saved' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PLANNED_HOURS_SAVED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the appointment's reference number as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(targetPlaceId);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array');
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventWithPropertyOfLength(length) {
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having properties of length '${length}'`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(length);
		});
	}


	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it('should not call `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itLogsTheErrorMessage() {
		it('logs the error message (level=error)', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match(error.message));
		});
	}

	function itLogsTheTargetClinicId() {
		it('logs the target clinic ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}


	// `res.status`

	function itRespondsWithStatus(status) {
		it('responds with a ' + status, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itLogsAWarning() {
		it(`logs a warning matching`, () => {
			expect(logger.log).to.have.been.calledOnceWith('warn', sinon.match.any);
		});
		it(`logs 'Places' prefix`, () => {
			expect(logger.log).to.have.been.calledOnceWith(sinon.match.any, sinon.match('[Places]'));
		});
	}


	// `res.send`

	function itRespondsWithErrorMessage(key) {
		it(`responds with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itRespondsWithPluralizedErrorMessage(key) {
		it(`responds with pluralized error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__n(key, invalidFields.length, invalidFields.join('", "'))
			}));
		});
	}

	function itRespondsWithErrorCode(key) {
		it(`responds with error code ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				code: key
			}));
		});
	}

	function itShouldRespondWithSuccess() {
		it('should respond with "success"', () => {
			expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
		});
	}
});
