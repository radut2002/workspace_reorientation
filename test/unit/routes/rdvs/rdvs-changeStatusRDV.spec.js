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
const rdvManager = require('../../../../lib/rdvManager');
const sut = require('../../../../routes/rdvs').changeStatusRDV;

describe('routes/rdvs.js .changeStatusRDV()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let userEmail, patientId, aNewStatus, requestOptions;
	let tzid = "America/New_York";

	const testData = [	// Each possible error.
		{
			errorCode: 'notFound',
			resSendMessage: '_INFO_RENDEZ_VOUS_ALREADY_DELETED',
			resSendType: '_INFO_TOAST_TYPE_CONFLICT',
			status: 404
		},
		{
			errorCode: 'anything',
			resSendMessage: '_INFO_UNKNOWN_ERROR',
			resSendType: '_INFO_TOAST_TYPE_ERROR',
			status: 500
		}
	];

	testData.forEach((item) => {
		describe(`when 'rdvManager.changeStatusRDV' returns a '${ item.errorCode }' error code`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some ' + item.errorCode + ' error');
				error.code = item.errorCode;
				rdvManager.changeStatusRDV.callsFake((idPatient, newStatus, userEmail, tzid, i18n, callback) => callback(error));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.changeStatusRDV`
			itShouldCallRdvManagerChangeStatusRdvWithGoodParams();

			// `logger.log`
			itShouldCallLoggerLogWithError();

			// `res.send`
			itShouldCallResSendWithError(item.resSendMessage, item.resSendType);

			// `res.status`
			itShouldCallResStatusWith(item.status);

		});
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

		// `rdvManager.changeStatusRDV`
		itShouldCallRdvManagerChangeStatusRdvWithGoodParams();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

	});

	function stubDependencies() {
		patientId = 'abc123';
		aNewStatus = 'new status';
		userEmail = 'abs.def@ghi.jkl';

		requestOptions = {
			params: { },
			body: {
				idPatient: patientId,
				newStatus: aNewStatus
			},
			session: {
				user: {
					email: userEmail
				}
			},
			user: { institution: { timezone: tzid } }
		};

		sinon.stub(rdvManager, 'changeStatusRDV').callsFake((idPatient, newStatus, userEmail, tzid, i18n, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		rdvManager.changeStatusRDV.restore();
	}


	// `rdvManager.changeStatusRDV`

	function itShouldCallRdvManagerChangeStatusRdvWithGoodParams() {
		it('should call \'rdvManager.changeStatusRDV\' once', () => {
			expect(rdvManager.changeStatusRDV).to.have.been.calledOnce;
		});
		it('should call \'rdvManager.changeStatusRDV\' with 6 params', () => {
			expect(rdvManager.changeStatusRDV.getCall(0).args).to.be.lengthOf(6);
		});
		it('should call \'rdvManager.changeStatusRDV\' with matching type arguments', () => {
			expect(rdvManager.changeStatusRDV).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it('should call \'rdvManager.changeStatusRDV\' with the patient\'s id', () => {
			expect(rdvManager.changeStatusRDV.getCall(0).args[0]).to.equal(patientId);
		});
		it('should call \'rdvManager.changeStatusRDV\' with the user\'s id', () => {
			expect(rdvManager.changeStatusRDV.getCall(0).args[2]).to.equal(userEmail);
		});
		it('should call \'rdvManager.changeStatusRDV\' with  the new status', () => {
			expect(rdvManager.changeStatusRDV.getCall(0).args[1]).to.equal(aNewStatus);
		});
		it('should call \'rdvManager.changeStatusRDV\' with a callback that has 2 params', () => {
			expect(rdvManager.changeStatusRDV.getCall(0).args[5]).to.be.a('Function').of.length(2);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithRDVMsgPrefix();
		_itShouldCallLoggerLogWithPatientId();
		_itShouldCallLoggerLogWithUserId();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithRDVMsgPrefix();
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
	function _itShouldCallLoggerLogWithRDVMsgPrefix() {
		it('should call `logger.log` with `[RDV]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
	}
	function _itShouldCallLoggerLogWithPatientId() {
		it('should call `logger.log` with the new status', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(aNewStatus));
		});
	}
	function _itShouldCallLoggerLogWithUserId() {
		it('should call `logger.log` with the user id', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse('success');
		_itShouldCallResSendWithMessage('_INFO_RENDEZ_VOUS_STATUS_UPDATED');
		_itShouldCallResSendWithType('_INFO_TOAST_TYPE_STATUS_UPDATED');
	}

	function itShouldCallResSendWithError(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse('fail');
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
		_itShouldCallResSendWithErrorCode();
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

	function _itShouldCallResSendWithResponse(response) {
		it('should call `res.send` with `response`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response').which.deep.equals(req.i18n.__(response));
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it('should call `res.send` with `response` which contains a type', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}

	function _itShouldCallResSendWithErrorCode() {
		it('should call `res.send` with `code`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('code').which.deep.equals(error.code);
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

	function _itShouldNotCallResStatus() {
		it('should not call `res.status`', () => {
			expect(res.status).to.have.not.been.called;
		});
	}

});
