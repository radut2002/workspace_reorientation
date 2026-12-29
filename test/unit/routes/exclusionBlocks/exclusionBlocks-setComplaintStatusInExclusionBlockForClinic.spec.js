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
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/exclusionBlocks').setComplaintStatusInExclusionBlock;

describe('routes/exclusionBlocks.js .setComplaintStatusInExclusionBlock()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let idClinic, blockId, complaintId, active, userPlaceId;
	let result, auditEventResult, requestOptions;
	let req, res, next, error;

	describe('payload validation ', () =>{
		describe('when payload has a missing idclinic params', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete requestOptions.params.idClinic;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			itShouldCallResStatusWith(400);
			itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
			itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus();
			itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
		});

		describe('when payload has a missing blockId params', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete requestOptions.params.blockId;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			itShouldCallResStatusWith(400);
			itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
			itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus();
			itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
		});

		describe('when payload has a missing complaintId params', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete requestOptions.params.complaintId;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			itShouldCallResStatusWith(400);
			itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
			itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus();
			itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
		});

		describe('when payload has a missing active property in body', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete requestOptions.body.active;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			itShouldCallResStatusWith(400);
			itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
			itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus();
			itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
		});

		describe('when payload has a missing active property set to null', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				requestOptions.body.active = null;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			itShouldCallResStatusWith(400);
			itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
			itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus();
			itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
		});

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

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		itShouldCallResStatusWith(500);

	});

	describe('when `placeManager.setExcludedComplaintActiveStatus` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.setExcludedComplaintActiveStatus` error');
			placeManager.setExcludedComplaintActiveStatus.callsFake((clinicId, blockId, complaintId, active, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldHaveInvokePlaceManagerSetExcludedComplaintActiveStatusNormally();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		itShouldCallResStatusWith(500);

	});

	describe('when `auditEventManager.createAuditEvent` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `auditEventManager.createAuditEvent` error');
			auditEventManager.createAuditEvent.callsFake((reorAuditEvent, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldHaveInvokePlaceManagerSetExcludedComplaintActiveStatusNormally();
		itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		itShouldCallResStatusWith(500);

	});

	describe('normally', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldHaveInvokePlaceManagerSetExcludedComplaintActiveStatusNormally();
		itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally();

		itShouldCallResStatusWith(204);

	});

	describe('normally, with active property in body set as a string', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.active = 'true';

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldHaveInvokePlaceManagerSetExcludedComplaintActiveStatusNormally();
		itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally();

		itShouldCallResStatusWith(204);

	});

	function stubDependencies() {
		idClinic = 'xx';
		userPlaceId = 'yy';
		blockId = 1;
		complaintId = 102;
		active = true;

		result = {
			placeId: idClinic,
			excludedPathologies:[
				{
					active: active,
					pathologyId: complaintId,
					blocId: blockId,
				}
			]
		};

		auditEventResult = { n: 1, nModified: 1, ok: 1 };
		requestOptions = {
			params: {
				idClinic: idClinic,
				blockId: blockId,
				complaintId: complaintId
			},
			body: {
				active: active
			},
			session: { user: { lieuPratique: userPlaceId }}
			// user: {institution: tzid},
			// connection: {remoteAddress: '127.0.0.1'}
		};

		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, idClinic ]));
		sinon.stub(placeManager, 'setExcludedComplaintActiveStatus')
			.callsFake((clinicId, blockId, complaintId, active, callback) => callback(null, result));
		sinon.stub(auditEventManager, 'createAuditEvent')
			.callsFake((reorAuditEvent, callback) => callback(null, auditEventResult));
	}

	function restoresAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		placeManager.setExcludedComplaintActiveStatus.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// 'placeManager.getPlacesAndDependents'

	function itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents() {
		it('should not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally() {
		it('invokes `placeManager.getPlacesAndDependents` with the specified user lieuPratique', () => {
			expect(placeManager.getPlacesAndDependents)
				.to.have.been.calledOnceWith(req.session.user.lieuPratique, sinon.match.func);
		});
	}

	// 'placeManager.setExcludedComplaintActiveStatus'

	function itShouldNotHaveInvokePlaceManagerSetExcludedComplaintActiveStatus() {
		it('should not invoke `placeManager.setExcludedComplaintActiveStatus`', () => {
			expect(placeManager.setExcludedComplaintActiveStatus).to.not.have.been.called;
		});
	}

	function itShouldHaveInvokePlaceManagerSetExcludedComplaintActiveStatusNormally() {
		it('invokes `placeManager.setExcludedComplaintActiveStatus` once', () => {
			expect(placeManager.setExcludedComplaintActiveStatus).to.have.been.called;
		});
	}

	// 'auditEventManager.createAuditEvent'

	function itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent() {
		it('should not invoke `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}

	function itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally() {
		it('should invoke `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
	}

	// 'logger.log'

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerOnce();
		_itShouldCallLoggerWithLevel('error');
		_itShouldCallLoggerWithPlacesMsgPrefix();
		_itShouldCallLoggerWithTheErrorMessage();
		_itShouldCallLoggerWithIdClinic();
	}

	function _itShouldCallLoggerOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerWithLevel(level) {
		it(`should call "logger.log" with an "${ level }" level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerWithPlacesMsgPrefix() {
		it('should call `logger.log` with `[Places]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
	}

	function _itShouldCallLoggerWithIdClinic() {
		it('should call `logger.log` with clinic id', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idClinic));
		});
	}

	function _itShouldCallLoggerWithTheErrorMessage() {
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function _itShouldCallLoggerWithTheErrorCode() {
		it('should call `logger.log` with `error.code`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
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

	// 'res.status'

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

	// 'res.send'

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse();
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

});
