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
const sut = require('../../../../routes/doctors').getDoctorInfos;

describe(`routes/doctors.js .getDoctorInfos()`, () => {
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
	let doctorId, doctor, requestOptions;

	describe(`when 'doctorManager.getDoctorById raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getDoctorById error');
			doctorManager.getDoctorById.callsFake((doctorId, select, i18n, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.getDoctorById'
		itInvokesDoctorManagerGetDoctorByIdCorrectly();

		// 'res'
		itLogsTheErrorMessage();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'doctorManager.getDoctorById raises an Reorientation error 'NoSuchDoctor'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// expected error
			const errorMessage = `Get infos for doctor: ${doctorId}`;
			error = new ReorientationError(errorCodes.NoSuchDoctor, errorMessage, undefined, 404);
			doctorManager.getDoctorById.callsFake((doctorId, select, i18n, callback) => callback(error, null));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.getDoctorById'
		itInvokesDoctorManagerGetDoctorByIdCorrectly();

		// `logger.log`
		itShouldLogReorError()

		// `res.status`
		itRespondsWithStatus(404);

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

		// 'doctorManager.getDoctorById'
		itInvokesDoctorManagerGetDoctorByIdCorrectly();

		// `logger.log`
		itLogsTheInofMessageWithThedoctorId();

		// 'res'
		itShouldCallResWithResult();

	});

	function stubDependencies() {
		doctorId = 1;
		doctor = {
			doctorId: doctorId,
			name: 'Marcel Petiot'
		}
		requestOptions = {
			params: { doctorId: doctorId}
		};
		sinon.stub(doctorManager, 'getDoctorById').callsFake((doctorId, select, i18n, callback) => callback(null, doctor));
	}

	function restoresAllStubs() {
		doctorManager.getDoctorById.restore();
	}

	// 'doctorManager.getDoctorById'
	function itInvokesDoctorManagerGetDoctorByIdCorrectly() {
		it(`should call 'doctorManager.getDoctorById' once`, () => {
			expect(doctorManager.getDoctorById).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.getDoctorById' with 4 params`, () => {
			expect(doctorManager.getDoctorById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'doctorManager.getDoctorById' with matching types params`, () => {
			expect(doctorManager.getDoctorById).to.have.been.calledWith(
				sinon.match.number,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'doctorManager.getDoctorById' with the specified doctor ID`, () => {
			expect(doctorManager.getDoctorById.getCall(0).args[0]).to.deep.equal(req.params.doctorId);
		});
	}

	// 'logger.log'
	function itLogsTheInofMessageWithThedoctorId() {

		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match.has(doctorId.toString()));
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

	function itShouldLogReorError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Doctors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Doctors]'));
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
			expect(res.json).to.have.been.calledOnce;
		});
	}

});
