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
var moment = require('moment-timezone');
moment.tz.setDefault("America/New_York");

// System under test
const rdvManager = require('../../../../lib/rdvManager');
const sut = require('../../../../routes/rdvs').searchRdvById;

describe('routes/rdvs.js .searchRdvById()', () => {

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
	let idRdv, rdv, requestOptions;


	describe('when `rdvManager.getDetailsOneRdv` returns an error with error.localizedMessage', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some rdvManager.getDetailsOneRdv error');
			error.localizedMessage = 'localizedMessage error';
			error.status = 411;
			rdvManager.getDetailsOneRdv.callsFake((idRdv, i18n, callback) => callback(error))

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallRdvManagerGetDetailsOneRdvNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.json`
		itShouldCallResJsonWithError();

		// `res.status`
		itShouldCallResStatusWith(411);

	});

	describe('when `rdvManager.getDetailsOneRdv` returns an error with error.status', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some rdvManager.getDetailsOneRdv error');
			error.status = 411;
			rdvManager.getDetailsOneRdv.callsFake((idRdv, i18n, callback) => callback(error))

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallRdvManagerGetDetailsOneRdvNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.json`
		itShouldCallResJsonWithError();

		// `res.status`
		itShouldCallResStatusWith(411);

	});

	describe('when `rdvManager.getDetailsOneRdv` returns an error without error.status', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some rdvManager.getDetailsOneRdv error');
			rdvManager.getDetailsOneRdv.callsFake((idRdv, i18n, callback) => callback(error))

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallRdvManagerGetDetailsOneRdvNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.json`
		itShouldCallResJsonWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when payload doesn\'t have `idRdv`', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.params = {};

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldNotCallRdvManagerGetDetailsOneRdv();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.json`
		itShouldCallResJsonWithNoIdRdvError();

		// `res.status`
		itShouldCallResStatusWith(400);

	});

	describe('usually - with a rdv', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallRdvManagerGetDetailsOneRdvNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.json`
		itShouldCallResJsonNormally();

		// `res.status`
		itShouldNotCallResStatus();

	});

	describe('usually - with a null rdv', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			rdv = null;
			rdvManager.getDetailsOneRdv.callsFake((id, i18n, callback) => callback(null, rdv));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.getDetailsOneRdv`
		itShouldCallRdvManagerGetDetailsOneRdvNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.json`
		itShouldNotCallResJson();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendOnce();

	});


	function stubDependencies() {
		idRdv = '73479412';

		requestOptions = {
			params: {
				idRdv: idRdv
			}, body: {

			}, session: {
				user: {

				}
			}
		};

		rdv = {
			"idPatient": "73479412",
			"rdvTime": "2019-07-12T22:00:00.000Z",
			"rdvComplaint": "Lombalgie",
			"rdvStatus": "taken",
			"idClinic": "04",
		};

		sinon.stub(rdvManager, 'getDetailsOneRdv').callsFake((idRdv, i18n, callback) => callback(null, rdv));

	}

	function restoresAllStubs() {
		rdvManager.getDetailsOneRdv.restore();
	}


	// `rdvManager.getDetailsOneRdv`

	function itShouldCallRdvManagerGetDetailsOneRdvNormally() {
		it('should call `rdvManager.getDetailsOneRdv` once', () => {
			expect(rdvManager.getDetailsOneRdv).to.have.been.calledOnce;
		});
		it('should call `rdvManager.getDetailsOneRdv` with 3 params', () => {
			expect(rdvManager.getDetailsOneRdv.getCall(0).args).to.be.lengthOf(3);
		});
		it('should call `rdvManager.getDetailsOneRdv` with `idRdv`', () => {
			expect(rdvManager.getDetailsOneRdv.getCall(0).args[0]).to.equal(idRdv);
		});
		it('should call `rdvManager.getDetailsOneRdv` with `i18n`', () => {
			expect(rdvManager.getDetailsOneRdv.getCall(0).args[1]).to.exist;
		});
		it('should call `rdvManager.getDetailsOneRdv` with `callback`', () => {
			expect(rdvManager.getDetailsOneRdv.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallRdvManagerGetDetailsOneRdv() {
		it('should not call `rdvManager.getDetailsOneRdv`', () => {
			expect(rdvManager.getDetailsOneRdv).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itShouldNotCallLoggerLog() {
		it('should not call `logger.log`', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithRdvMsgPrefix();
		_itShouldCallLoggerLogWithRdvId();
		_itShouldCallLoggerLogWithErrorMsg();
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

	function _itShouldCallLoggerLogWithRdvMsgPrefix() {
		it('should call `logger.log` with `[RDV]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
	}

	function _itShouldCallLoggerLogWithRdvId() {
		it('should call `logger.log` with message that contains `idRdv`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idRdv));
		});
	}

	function _itShouldCallLoggerLogWithErrorMsg() {
		it('should call `logger.log` with message that contains `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.json`

	function itShouldCallResJsonNormally() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithRdv();
	}

	function itShouldCallResJsonWithNoIdRdvError() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithMessageError();
	}

	function itShouldCallResJsonWithError() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithOneParam();
		_itShouldCallResJsonWithError();
	}

	function itShouldNotCallResJson() {
		it('should not call `res.json`', () => {
			expect(res.json).to.have.not.been.called;
		});
	}

	function _itShouldCallResJsonOnce() {
		it('should call `res.json` once', () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResJsonWithOneParam() {
		it(`should call "res.json" with has one params`, () => {
			expect(res.json.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResJsonWithRdv() {
		it(`should call 'res.json' with 'rdv'`, () => {
			expect(res.json.getCall(0).args[0]).deep.equals(rdv);
		});
	}

	function _itShouldCallResJsonWithMessageError() {
		it(`should call "res.json" with 'message'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__('_ERR_INVALID_RV_ID', undefined));
		});
	}

	function _itShouldCallResJsonWithError() {
		it(`should call "res.json" with 'error.message'`, () => {
			expect(res.json.getCall(0).args[0]).to.have.property('message').which.deep.equals(error.localizedMessage || error.message);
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

	function itShouldNotCallResStatus() {
		it('should not call `res.status`', () => {
			expect(res.status).to.not.have.been.called;
		});
	}


	// `res.send`

	function itShouldCallResSendOnce() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

});
