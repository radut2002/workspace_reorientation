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
const sut = require('../../../../routes/rdvs').removeRDV;

describe('routes/rdvs.js .removeRDV()', () => {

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
	let userEmail, patientId, infoRdv, requestOptions;
	let tzid = "America/New_York";

	const rdvStatusExceptTaken = [
		rdvManager.RDV_STATUSES.ARRIVED,
		rdvManager.RDV_STATUSES.CANCELED,
		rdvManager.RDV_STATUSES.LEFT,
		rdvManager.RDV_STATUSES.REMOVED,
		rdvManager.RDV_STATUSES.RETURNED,
		rdvManager.RDV_STATUSES.SEEN
	];
	rdvStatusExceptTaken.forEach((item) => {
		describe('when `rdvManager.getInfoOneRdv` returns rdv status ' + item, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				// expected error
				error = new Error('Cannot delete the appointment: the status of the appointment is different than «taken».');
				error.code = 'statusAlreadyModified';

				infoRdv.rdvStatus = item;
				rdvManager.getInfoOneRdv.callsFake((patId, i18n, callback) => callback(null, infoRdv));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.getInfoOneRdv`
			itShouldCallRdvManagerGetInfoOneRdvWithGoodParams();

			// `rdvManager.deleteRdv`
			_itShouldNotCallRdvManagerDeleteRdv();

			// `logger.log`
			itShouldCallLoggerLogWith('warn');

			// `res.send`
			itShouldCallResSendWithError('_INFO_RENDEZ_VOUS_ALREADY_MODIFIED', '_INFO_TOAST_TYPE_CONFLICT');

			// `res.status`
			itShouldCallResStatusWith(409);

		});
	});

	describe('when `rdvManager.getInfoOneRdv` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some rdvManager.getInfoOneRdv error');

			// expected code error
			error.code = 'dbError';

			rdvManager.getInfoOneRdv.callsFake((patId, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvWithGoodParams();

		// `rdvManager.deleteRdv`
		_itShouldNotCallRdvManagerDeleteRdv();

		// `logger.log`
		itShouldCallLoggerLogWith('error');

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `rdvManager.deleteRdv` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some rdvManager.deleteRdv error');

			// expected code error
			error.code = 'dbError';

			rdvManager.deleteRdv.callsFake((changedStatus, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvWithGoodParams();

		// `rdvManager.deleteRdv`
		itShouldCallRdvManagerDeleteRdvWithGoodParams();

		// `logger.log`
		itShouldCallLoggerLogWith('error');

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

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

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvWithGoodParams();

		// `rdvManager.deleteRdv`
		itShouldCallRdvManagerDeleteRdvWithGoodParams();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		_itShouldNotCallResStatus();

	});

	function stubDependencies() {
		patientId = 'abc123';
		userEmail = 'abs.def@ghi.jkl';

		requestOptions = {
			params: { idPatient: patientId },
			session: {
				user: {
					email: userEmail
				}
			},
			user: {institution: tzid}
		};

		infoRdv = {
			rdvStatus: rdvManager.RDV_STATUSES.TAKEN
		};

		sinon.stub(rdvManager, 'getInfoOneRdv').callsFake((patId, i18n, callback) => callback(null, infoRdv));
		sinon.stub(rdvManager, 'deleteRdv').callsFake((changedStatus, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		rdvManager.getInfoOneRdv.restore();
		rdvManager.deleteRdv.restore();
	}


	// `rdvManager.getInfoOneRdv`

	function itShouldCallRdvManagerGetInfoOneRdvWithGoodParams() {
		it('should call `rdvManager.getInfoOneRdv` once', () => {
			expect(rdvManager.getInfoOneRdv).to.have.been.calledOnce;
		});
		it('should call `rdvManager.getInfoOneRdv` with 3 params', () => {
			expect(rdvManager.getInfoOneRdv.getCall(0).args).to.be.lengthOf(3);
		});
		it(`should call 'rdvManager.getInfoOneRdv' with matching type arguments`, () => {
            expect(rdvManager.getInfoOneRdv).to.have.been.calledWith(
                sinon.match.string,
                sinon.match.object,
                sinon.match.func
            );
        });
		it('should call `rdvManager.getInfoOneRdv` with the patient id', () => {
			expect(rdvManager.getInfoOneRdv.getCall(0).args[0]).to.equals(patientId);
		});
		it('should call `rdvManager.getInfoOneRdv` with a callback that has 2 params', () => {
			expect(rdvManager.getInfoOneRdv.getCall(0).args[2]).to.be.a('Function').of.length(2);
		});
	}

	function _itShouldNotCallRdvManagerGetInfoOneRdv() {
		it('should not call `rdvManager.getInfoOneRdv`', () => {
			expect(rdvManager.getInfoOneRdv).to.not.have.been.called;
		});
	}


	// `rdvManager.deleteRdv`

	function itShouldCallRdvManagerDeleteRdvWithGoodParams() {
		it('should call `rdvManager.deleteRdv` once', () => {
			expect(rdvManager.deleteRdv).to.have.been.calledOnce;
		});
		it('should call `rdvManager.deleteRdv` with 2 params', () => {
			expect(rdvManager.deleteRdv.getCall(0).args).to.be.lengthOf(2);
		});
		it('should call `rdvManager.deleteRdv` with `changedStatus` which contains the patient\'s id', () => {
			expect(rdvManager.deleteRdv.getCall(0).args[0]).to.have.property('idPatient').which.equals(patientId);
		});
		it('should call `rdvManager.deleteRdv` with `changedStatus` which contains the user\'s id', () => {
			expect(rdvManager.deleteRdv.getCall(0).args[0]).to.have.property('idUser').which.equals(userEmail);
		});
		it('should call `rdvManager.deleteRdv` with `changedStatus` which contains the new REMOVED status', () => {
			expect(rdvManager.deleteRdv.getCall(0).args[0]).to.have.property('status').which.equals(rdvManager.RDV_STATUSES.REMOVED);
		});
		it('should call `rdvManager.deleteRdv` with a callback that has 2 params', () => {
			expect(rdvManager.deleteRdv.getCall(0).args[1]).to.be.a('Function').of.length(2);
		});
	}

	function _itShouldNotCallRdvManagerDeleteRdv() {
		it('should not call `rdvManager.deleteRdv`', () => {
			expect(rdvManager.deleteRdv).to.not.have.been.called;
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

	function itShouldCallLoggerLogWith(logLevel) {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel(logLevel);
		_itShouldCallLoggerLogWithRDVMsgPrefix();
		_itShouldCallLoggerLogWithErrorMessage();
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
		it('should call `logger.log` with the patient\'s id', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(patientId));
		});
	}
	function _itShouldCallLoggerLogWithUserId() {
		it('should call `logger.log` with the user id', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
	}
	function _itShouldCallLoggerLogWithErrorMessage() {
		it('should call `logger.log` with the error message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse('success');
		_itShouldCallResSendWithMessage('_INFO_RENDEZ_VOUS_DELETED');
		_itShouldCallResSendWithType('_INFO_TOAST_TYPE_DELETE');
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
