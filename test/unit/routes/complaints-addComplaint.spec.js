'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../loggerHelper');
const mockReq = require('../../requestHelper').mockReq;

// Libraries
const logger = require('../../../lib/logger');
var moment = require('moment-timezone');
moment.tz.setDefault("America/New_York");

// System under test
const complaintManager = require('../../../lib/complaintManager');
const sut = require('../../../routes/complaints').addComplaint;

describe('routes/complaints.js .addComplaint()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let newComplaintId, newComplaintName, newComplaintLongName, newComplaintSpecialMsg, newComplaintAdvice, newComplaintCis, requestOptions;


	describe('when `complaintManager.addComplaint` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = 'some error';
			complaintManager.addComplaint.callsFake((newComplaint, res,callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.addComplaint`
		itShouldCallComplaintManagerAddComplaintNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError();

	});

	describe('when `complaintManager.addComplaint` returns specific error about the complaint already existing', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = 'placeAlreadyExist';
			complaintManager.addComplaint.callsFake((newComplaint, res,callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.addComplaint`
		itShouldCallComplaintManagerAddComplaintNormally();

		// `logger.log`
		itShouldCallLoggerLogWithComplaintExistsError();

		// `res.send`
		itShouldCallResSendWithComplaintExistsError();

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

		// `complaintManager.addComplaint`
		itShouldCallComplaintManagerAddComplaintNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

	});


	function stubDependencies() {
		newComplaintId = '00'
		newComplaintName = 'new complaint';
		newComplaintLongName = 'new complaint long name';
		newComplaintSpecialMsg = 'new complaint special message';
		newComplaintAdvice = 'new complaint advice';
		newComplaintCis = 'new complaint CIs';

		requestOptions = {
			params: {

			}, body: {
				id: newComplaintId,
				name: newComplaintName,
				longName: newComplaintLongName,
				specialMessage: newComplaintSpecialMsg,
				advice: newComplaintAdvice,
				CIs: newComplaintCis
			}, session: {
				user: {

				}
			}
		};

		sinon.stub(complaintManager, 'addComplaint').callsFake((newComplaint, res, callback) => callback(null));

	}

	function restoresAllStubs() {
		complaintManager.addComplaint.restore();
	}


	// `complaintManager.addComplaint`

	function itShouldCallComplaintManagerAddComplaintNormally() {
		it('should call `complaintManager.addComplaint` once', () => {
			expect(complaintManager.addComplaint).to.have.been.calledOnce;
		});
		it('should call `complaintManager.addComplaint` with 3 params', () => {
			expect(complaintManager.addComplaint.getCall(0).args).to.be.lengthOf(3);
		});
		it('should call `complaintManager.addComplaint` with `newComplaint` which contains `complaintId`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[0]).to.have.property('complaintId').which.equals(newComplaintId);
		});
		it('should call `complaintManager.addComplaint` with `newComplaint` which contains `name`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[0]).to.have.property('name').which.equals(newComplaintName);
		});
		it('should call `complaintManager.addComplaint` with `newComplaint` which contains `longName`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[0]).to.have.property('longName').which.equals(newComplaintLongName);
		});
		it('should call `complaintManager.addComplaint` with `newComplaint` which contains `specialMessage`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[0]).to.have.property('specialMessage').which.equals(newComplaintSpecialMsg);
		});
		it('should call `complaintManager.addComplaint` with `newComplaint` which contains `advice`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[0]).to.have.property('advice').which.equals(newComplaintAdvice);
		});
		it('should call `complaintManager.addComplaint` with `newComplaint` which contains `CIs`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[0]).to.have.property('CIs').which.equals(newComplaintCis);
		});
		it('should call `complaintManager.addComplaint` with `res`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[1]).to.equal(res);
		});
		it('should call `complaintManager.addComplaint` with `callback`', () => {
			expect(complaintManager.addComplaint.getCall(0).args[2]).to.be.a('Function');
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithComplaintsMsgPrefix();
		_itShouldCallLoggerLogWithNewComplaintName();
	}

	function itShouldCallLoggerLogWithComplaintExistsError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithComplaintsMsgPrefix();
		_itShouldCallLoggerLogWithNewComplaintName();
		_itShouldCallLoggerLogWithComplaintAlreadyExistsMsg();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithComplaintsMsgPrefix();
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

	function _itShouldCallLoggerLogWithComplaintsMsgPrefix() {
		it('should call `logger.log` with `[Complaints]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Complaints]'));
		});
	}

	function _itShouldCallLoggerLogWithNewComplaintName() {
		it('should call `logger.log` with new complaint name', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(newComplaintName));
		});
	}

	function _itShouldCallLoggerLogWithComplaintAlreadyExistsMsg() {
		it('should call `logger.log` with complaint already exists message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('already exist'));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse('success');
	}

	function itShouldCallResSendWithComplaintExistsError() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse('fail');
		_itShouldCallResSendWithMessage();
	}

	function itShouldCallResSendWithError() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse('fail');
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
		it(`should call 'res.send' with 'response' value ${ response }`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response').which.deep.equals(response);
		});
	}

	function _itShouldCallResSendWithMessage() {
		it(`should call "res.send" with has one params`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals('Cette plainte existe déjà');
		});
	}

});
