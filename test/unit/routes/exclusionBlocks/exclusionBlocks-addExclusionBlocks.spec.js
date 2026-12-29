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
const complaintManager = require('../../../../lib/complaintManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/exclusionBlocks').addExclusionBlocks;

describe('routes/exclusionBlocks.js .addExclusionBlocks()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let idClinic, userPlaceId, tzid;
	let excludedBlocks, complaints, result, auditEventResult, requestOptions;
	let req, res, next, error;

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
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
	});

	describe('when payload has a missing excludedBlocs property in body', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.excludedBlocks;
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallResStatusWith(400);
		itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
	});

	describe('when payload has excludedBlocs that is not an array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.excludedBlocks = "I'm not an array";
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallResStatusWith(400);
		itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
	});

	describe('when payload has excludedBlocs that is an empty array', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.excludedBlocks = [];
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallResStatusWith(400);
		itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
	});

	describe('when payload has excludedBlocs that has element that isNaN', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.excludedBlocks = [1, 2, "I'm not a number"];
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallResStatusWith(400);
		itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents();
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();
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
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		itShouldCallResStatusWith(500);

	});

	describe('when `complaintManager.getComplaintsByExclusionBlocIds` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `complaintManager.getComplaintsByExclusionBlocIds` error');
			complaintManager.getComplaintsByExclusionBlocIds.callsFake((blocIds,  callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIdsNormally();
		itShouldNotHaveInvokePlaceManagerAddExclusionBlocs();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithError();
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
		itShouldCallResStatusWith(500);

	});

	describe('when `placeManager.addExclusionBlocs` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.addExclusionBlocs` error');
			placeManager.addExclusionBlocs.callsFake((clinicId, exclusionBlocks, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally();
		itShouldHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIdsNormally();
		itShouldHaveInvokePlaceManagerAddExclusionBlocsNormally();
		itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent();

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
		itShouldHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIdsNormally();
		itShouldHaveInvokePlaceManagerAddExclusionBlocsNormally();
		itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally();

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
		itShouldHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIdsNormally();
		itShouldHaveInvokePlaceManagerAddExclusionBlocsNormally();
		itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally();

		itShouldCallResSendNormally();

	});

	function stubDependencies() {
		idClinic = 'xx';
		userPlaceId = 'yy';
		tzid = 'America/New_York';
		excludedBlocks = [1, 2, 3];
		complaints = [
			{complaintId: 101, exclusionBlocs:1},
			{complaintId: 102, exclusionBlocs:1},
			{complaintId: 202, exclusionBlocs:2},
			{complaintId: 303, exclusionBlocs:3}
		];
		result = { n: 1, nModified: 1, ok: 1 };
		auditEventResult = { n: 1, nModified: 1, ok: 1 };
		requestOptions = {
			params: { idClinic: idClinic },
			body: {
				excludedBlocks: excludedBlocks
			},
			session: { user: { lieuPratique: userPlaceId }},
			user: {institution: tzid},
			connection: {remoteAddress: '127.0.0.1'}
		};

		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, idClinic ]));
		sinon.stub(complaintManager, 'getComplaintsByExclusionBlocIds')
			.callsFake((blocId, callback) => callback(null, complaints));
		sinon.stub(placeManager, 'addExclusionBlocs')
			.callsFake((clinicId, exclusionBlocks, callback) => callback(null, result));
		sinon.stub(auditEventManager, 'createAuditEvent')
			.callsFake((reorAuditEvent, callback) => callback(null, auditEventResult));
	}

	function restoresAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		complaintManager.getComplaintsByExclusionBlocIds.restore();
		placeManager.addExclusionBlocs.restore();
		auditEventManager.createAuditEvent.restore();
	}


	function itShouldHaveInvokePlaceManagerGetPlacesAndDependentsNormally() {
		it('invokes `placeManager.getPlacesAndDependents` with the specified user lieuPratique', () => {
			expect(placeManager.getPlacesAndDependents)
				.to.have.been.calledOnceWith(req.session.user.lieuPratique, sinon.match.func);
		});
	}

	function itShouldHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIdsNormally() {
		it('invokes `complaintManager.getPlacesAndDependents` with the specified bloc ids', () => {
			expect(complaintManager.getComplaintsByExclusionBlocIds)
				.to.have.been.calledOnceWith(req.body.excludedBlocks, sinon.match.func);
		});
	}

	function itShouldHaveInvokePlaceManagerAddExclusionBlocsNormally() {
		it('invokes `placeManager.addExclusionBlocs` once', () => {
			expect(placeManager.addExclusionBlocs).to.have.been.called;
		});
	}

	function itShouldHaveInvokeAuditEventManagerCreateAuditEventNormally() {
		it('should invoke `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
	}

	function itShouldNotHaveInvokePlaceManagerGetPlacesAndDependents() {
		it('should not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function itShouldNotHaveInvokePlaceManagerAddExclusionBlocs() {
		it('should not invoke `placeManager.addExclusionBlocs`', () => {
			expect(placeManager.addExclusionBlocs).to.not.have.been.called;
		});
	}

	function itShouldNotHaveInvokeComplaintManagerGetComplaintsByExclusionBlocIds() {
		it('should not invoke `complaintManager.getComplaintsByExclusionBlocIds`', () => {
			expect(complaintManager.getComplaintsByExclusionBlocIds).to.not.have.been.called;
		});
	}

	function itShouldNotHaveInvokeAuditEventManagerCreateAuditEvent() {
		it('should not invoke `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}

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

	function itShouldCallLoggerWithReorError() {
		_itShouldCallLoggerOnce();
		_itShouldCallLoggerWithLevel('warn');
		_itShouldCallLoggerWithPlacesMsgPrefix();
		_itShouldCallLoggerWithTheErrorMessage();
		_itShouldCallLoggerWithIdClinic();
		_itShouldCallLoggerWithTheErrorCode();
	}

	function _itShouldCallLoggerWithTheErrorCode() {
		it('should call `logger.log` with `error.code`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}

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

	function _itShouldCallResSendWithResponse() {
		it('should call `res.send` with `response`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response').which.deep.equals('success');
		});
	}
});
