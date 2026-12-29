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
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const doctorManager = require('../../../../lib/doctorManager');
const sut = require('../../../../routes/doctors').doesDoctorExist;

describe(`routes/doctors.js .doesDoctorExist()`, () => {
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
	let name, hospitalIds, requestOptions, expectedHospitalIds;

	describe(`when 'doctorManager.doesDoctorExist raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some doesDoctorExist error');
			doctorManager.doesDoctorExist.callsFake((name, hospitalIds, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.doesDoctorExist'
		itInvokesDoctorManagerDoesDoctorExistCorrectly();

		// 'res'
		itLogsTheErrorMessage();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.doesDoctorExist'
		itInvokesDoctorManagerDoesDoctorExistCorrectly();

		// `logger.log`


		// 'res'
		itRespondsWithStatus(200);
		itShouldCallResWithResult();

	});

	function stubDependencies() {
		name = 'some name';
		hospitalIds = 'xx,yy';
		expectedHospitalIds = [...hospitalIds.split(',')];
		requestOptions = {
			query: {
				name: name,
				hospitalIds: hospitalIds
			}
		};
		sinon.stub(doctorManager, 'doesDoctorExist').callsFake((name, hospitalIds, callback) => callback(null, true));
	}

	function restoresAllStubs() {
		doctorManager.doesDoctorExist.restore();
	}

	// 'doctorManager.doesDoctorExist'
	function itInvokesDoctorManagerDoesDoctorExistCorrectly() {
		it(`should call 'doctorManager.doesDoctorExist' once`, () => {
			expect(doctorManager.doesDoctorExist).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.doesDoctorExist' with 3 params`, () => {
			expect(doctorManager.doesDoctorExist.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'doctorManager.doesDoctorExist' with matching types params`, () => {
			expect(doctorManager.doesDoctorExist).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.array,
				sinon.match.func
			);
		});
		it(`should call 'doctorManager.doesDoctorExist' with the specified name`, () => {
			expect(doctorManager.doesDoctorExist.getCall(0).args[0]).to.deep.equal(req.query.name);
		});
		it(`should call 'doctorManager.doesDoctorExist' with the specified hospitalIds`, () => {
			expect(doctorManager.doesDoctorExist.getCall(0).args[1]).to.deep.equal(expectedHospitalIds);
		});
	}

	function itLogsTheErrorMessage() {
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	// 'res'

	function itRespondsWithStatus(status) {
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itRespondsWithErrorMessage(key) {
		it(`should call 'res.send' with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itShouldCallResWithResult () {
		it(`should call 'res.json' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

});
