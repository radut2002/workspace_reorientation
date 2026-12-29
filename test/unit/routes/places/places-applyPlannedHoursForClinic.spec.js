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
const i18n = require('../../../translationHelper').i18n;
const moment = require('moment-timezone');
moment.tz.setDefault('America/New_York');
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');

// System under test
const sut = require('../../../../routes/places').applyPlannedHoursForClinic;

describe('routes/places.js .applyPlannedHoursForClinic()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const tzid = 'America/Halifax';
	const targetPlaceId = 'xx';
	const userPlaceId = 'yy';
	const userEmail = 'someEmail';
	const effectiveDate = moment().startOf('day').add(3, 'day').toDate();
	const tzidEffectiveDate = moment.tz(effectiveDate, tzid).startOf('day').toDate();
	let requestOptions, invalidFields;
	let req, res, next, error;

	describe('for bad requests', () => {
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

			// `placeManager.isPlaceActive`
			itShouldNotCallPlaceManagerIsPlaceActive();

			// `placeManager.getPlacesAndDependants`
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.applyPlannedHours`
			itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning("[Places] Error: badRequest : Invalid request: payload received was empty. for place: " + targetPlaceId);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithErrorMessage('_ERR_EMPTY_REQUEST');

			// `res.status`
			itShouldCallResStatusWith(400);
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

			// `placeManager.isPlaceActive`
			itShouldNotCallPlaceManagerIsPlaceActive();

			// `placeManager.getPlacesAndDependants`
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.applyPlannedHours`
			itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning("[Places] Error: badRequest : Invalid request: payload received was empty. for place: " + targetPlaceId);

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithErrorMessage('_ERR_EMPTY_REQUEST');

			// `res.status`
			itShouldCallResStatusWith(400);
		});

		describe('When the effectiveDate is null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.effectiveDate = null;
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_EFFECTIVE_DATE_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.isPlaceActive`
			itShouldNotCallPlaceManagerIsPlaceActive();

			// `placeManager.getPlacesAndDependants`
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.applyPlannedHours`
			itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning('Invalid request. The following fields are invalid: ' + '\"effectiveDate\"' + '.');

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');

			// `res.status`
			itShouldCallResStatusWith(400);
		});

		describe('When the effectiveDate is present but is not a date', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.effectiveDate = 'This is not a date';
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_EFFECTIVE_DATE_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.isPlaceActive`
			itShouldNotCallPlaceManagerIsPlaceActive();

			// `placeManager.getPlacesAndDependants`
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.applyPlannedHours`
			itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning('Invalid request. The following fields are invalid: ' + '\"effectiveDate\"' + '.');

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');

			// `res.status`
			itShouldCallResStatusWith(400);
		});

		describe('When the effectiveDate is a valid date but less than 2 days from now', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body.effectiveDate =  moment().startOf('day');
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				invalidFields = [req.i18n.__('_ERR_PLANNED_HOURS_EFFECTIVE_DATE_FIELD')];

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.isPlaceActive`
			itShouldNotCallPlaceManagerIsPlaceActive();

			// `placeManager.getPlacesAndDependants`
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `placeManager.applyPlannedHours`
			itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itLogsAWarning('Invalid request. The following fields are invalid: ' + '\"effectiveDate\"' + '.');

			// `res.send`
			itRespondsWithErrorCode(errorCodes.BadRequest);
			itRespondsWithPluralizedErrorMessage('_ERR_INVALID_REQUEST_FIELDS');

			// `res.status`
			itShouldCallResStatusWith(400);
		});
	});

	describe('when `placeManager.isPlaceActive` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some isPlaceActive error');
			placeManager.isPlaceActive.callsFake((targetPlaceId, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.applyPlannedHours`
		itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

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

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.applyPlannedHours`
		itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe('when `placeManager.applyPlannedHours` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some applyPlannedHours error');
			placeManager.applyPlannedHours
				.callsFake((targetPlaceId, userEmail, tzidEffectiveDate, tzid, i18n, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.applyPlannedHours`
		itShouldCallPlaceManagerApplyPlannedHoursCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe('when `auditEventManager.createAuditEvent` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some createAuditEvent error');
			auditEventManager.createAuditEvent.callsFake((event, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.applyPlannedHours`
		itShouldCallPlaceManagerApplyPlannedHoursCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectly();

		// `logger.log`
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();

		// `res.send`
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe('when `placeManager.isPlaceActive` returns that the place is inactive', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			placeManager.isPlaceActive
				.callsFake((targetPlaceId, callback) => callback(null, false));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.applyPlannedHours`
		itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsTheTargetClinicId();
		itLogsAWarning('Requested place was either not found or inactive.');

		// `res.send`
		itRespondsWithErrorCode(errorCodes.InactivePlace);
		itRespondsWithErrorMessage('_ERR_PLACE_INACTIVE');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe('when `placeManager.getPlacesAndDependents` returns that the user doesn\'t have authority', () => {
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

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.applyPlannedHours`
		itShouldNotHaveCalledPlaceManagerApplyPlannedHours();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itLogsAWarning('Forbidden access on requested place.');
		itLogsTheTargetClinicId();

		// `res.send`
		itRespondsWithErrorMessage('_ERR_PLACE_FORBIDDEN');
		itRespondsWithErrorCode(errorCodes.Forbidden);

		// `res.status`
		itShouldCallResStatusWith(403);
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
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();

		// `placeManager.getPlacesAndDependants`
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `placeManager.applyPlannedHours`
		itShouldCallPlaceManagerApplyPlannedHoursCorrectly();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectly();

		// `logger.log`
		itLogsTheTargetClinicId();

		// `res.send`
		itShouldRespondWithSuccess();

		// `res.status`
		itShouldCallResStatusWith(200);
	});

	function stubDependencies() {
		requestOptions = {
			url: '/applyPlannedHoursForClinic/' + targetPlaceId,
			params: { idClinic: targetPlaceId },
			body: {
				effectiveDate: effectiveDate
			},
			session: { user: { email: userEmail, lieuPratique: userPlaceId }},
			user: {institution: {timezone: tzid}}
		};

		sinon.stub(placeManager, 'isPlaceActive')
			.callsFake((placeId, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, targetPlaceId ]));
		sinon.stub(placeManager, 'applyPlannedHours')
			.callsFake((placeId, userEmail, tzidEffectiveDate, tzid, i18n, callback) => callback(null, { plannedHours: {}, newSchedule: {}, previousSchedule: {} }));
		sinon.stub(auditEventManager, 'createAuditEvent'). callsFake((auditEvent, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.applyPlannedHours.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `placeManager.isPlaceActive`

	function itShouldNotCallPlaceManagerIsPlaceActive() {
		it('should not call `placeManager.isPlaceActive`', () => {
			expect(placeManager.isPlaceActive).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerIsPlaceActiveCorrectly() {
		it(`should call 'placeManager.isPlaceActive' once`, () => {
			expect(placeManager.isPlaceActive).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.isPlaceActive' with 2 arguments`, () => {
			expect(placeManager.isPlaceActive.getCall(0).args).to.have.lengthOf(2)
		});
		it(`should call 'placeManager.isPlaceActive' with matching type arguments`, () => {
			expect(placeManager.isPlaceActive).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.isPlaceActive' with the specified clinic ID`, () => {
			expect(placeManager.isPlaceActive.getCall(0).args[0]).to.deep.equal(req.params.idClinic);
		});
	}


	// `placeManager.getPlacesAndDependants`

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it('should not call `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 arguments`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with matching type arguments`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with the user's lieuPratique`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.deep.equal(userPlaceId);
		});
	}


	// `placeManager.applyPlannedHours`

	function itShouldNotHaveCalledPlaceManagerApplyPlannedHours() {
		it('should not call `placeManager.applyPlannedHours`', () => {
			expect(placeManager.applyPlannedHours).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerApplyPlannedHoursCorrectly() {
		it(`should call 'placeManager.applyPlannedHours' once`, () => {
			expect(placeManager.applyPlannedHours).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.applyPlannedHours' with 6 arguments`, () => {
			expect(placeManager.applyPlannedHours.getCall(0).args).to.have.lengthOf(6);
		});
		it(`should call 'placeManager.applyPlannedHours' with matching type arguments`, () => {
			expect(placeManager.applyPlannedHours).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match.date,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.applyPlannedHours' with the clinicId`, () => {
			expect(placeManager.applyPlannedHours.getCall(0).args[0]).to.have.deep.equal(req.params.idClinic);
		});
		it(`should call 'placeManager.applyPlannedHours' with the userEmail`, () => {
			expect(placeManager.applyPlannedHours.getCall(0).args[1]).to.have.deep.equal(userEmail);
		});
		it(`should call 'placeManager.applyPlannedHours' with the effective date`, () => {
			expect(placeManager.applyPlannedHours.getCall(0).args[2]).to.have.deep.equal(tzidEffectiveDate);
		});
		it(`should call 'placeManager.applyPlannedHours' with the tzid`, () => {
			expect(placeManager.applyPlannedHours.getCall(0).args[3]).to.have.deep.equal(tzid);
		});
		it(`should call 'placeManager.applyPlannedHours' with the i18n`, () => {
			expect(placeManager.applyPlannedHours.getCall(0).args[4]).to.have.deep.equal(i18n);
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it('should not call `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}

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
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PLANNED_HOURS_APPLIED);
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
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 3 properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(3);
		});
	}


	// `logger.log`

	function itLogsAWarning(warning) {
		it(`should log a warning matching "${ warning }"`, () => {
			expect(logger.log).to.have.been.calledOnceWith('warn', sinon.match(warning));
		});
	}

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


	// `res.send`

	function itRespondsWithErrorCode(key) {
		it(`it should respond with error code ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				code: key
			}));
		});
	}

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

	function itShouldRespondWithSuccess() {
		it('should respond with "success"', () => {
			expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with '${status}'`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}
});
