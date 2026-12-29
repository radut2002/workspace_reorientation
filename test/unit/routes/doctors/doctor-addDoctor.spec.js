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
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/doctors').addDoctor;

describe(`routes/doctors.js .addDoctor()`, () => {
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
	let doctorId, payload, createdDoctor, userLieuPratique, requestOptions, responseOptions;
	let mandatoryFields = ['name',  'address', 'formattedAddress', 'active', 'hospitalIds', 'location'];

	describe(`payload validation`, () =>{
		mandatoryFields.forEach(function (item, i) {
		describe(`when '${item}' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete payload[item];
				// expected error
				const errorMessage = `Invalid parameter(s) : ${item}`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});
	});

		describe(`when payload has a random field name`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload['random'] = 'random';
				// expected error
				const errorMessage = `Invalid parameter(s) : random`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'name' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete payload.name;
				// expected error
				const errorMessage = `Invalid parameter(s) : name`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'name' is empty`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.name = '';
				// expected error
				const errorMessage = `Invalid parameter(s) : name`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'name' is too long`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.name = '01234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789';
				// expected error
				const errorMessage = `Invalid parameter(s) : name`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'address' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete payload.address;
				// expected error
				const errorMessage = `Invalid parameter(s) : address`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'address' is empty`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.address = '';
				// expected error
				const errorMessage = `Invalid parameter(s) : address`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'formattedAddress' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete payload.formattedAddress;
				// expected error
				const errorMessage = `Invalid parameter(s) : formattedAddress`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'formattedAddress' is empty`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.formattedAddress = '';
				// expected error
				const errorMessage = `Invalid parameter(s) : formattedAddress`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'phone' with an incomplete value`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.phone = '(450) 123';
				// expected error
				const errorMessage = `Invalid parameter(s) : phone`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'active' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete payload.active;
				// expected error
				const errorMessage = `Invalid parameter(s) : active`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'hospitalIds' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				delete payload.hospitalIds;
				// expected error
				const errorMessage = `Invalid parameter(s) : hospitalIds`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

		describe(`when 'hospitalIds' is empty`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.hospitalIds = [];
				// expected error
				const errorMessage = `Invalid parameter(s) : hospitalIds`;
				error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctor'
			itShouldNotCallDoctorManagerAddDoctor();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldLogReorError();

			// `res.status`
			itRespondsWithStatus(400);
		});

	});

	describe(`when 'doctorManager.getNextDoctorId' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error('some getNextDoctorId error');
			doctorManager.getNextDoctorId.callsFake((callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.getNextDoctorId'
		itShouldCallDoctorManagerGetNextDoctorIdCorrectly();

		// 'doctorManager.addDoctor'
		itShouldNotCallDoctorManagerAddDoctor();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'doctorManager.addDoctor' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error('some addDoctor error');
			doctorManager.addDoctor.callsFake((payload, i18n, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.getNextDoctorId'
		itShouldCallDoctorManagerGetNextDoctorIdCorrectly();

		// 'doctorManager.addDoctor'
		itShouldCallDoctorManagerAddDoctorCorrectly();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'auditEventManager.createAuditEvent' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error('some createAuditEvent error');
			auditEventManager.createAuditEvent.callsFake((auditEvent, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.getNextDoctorId'
		itShouldCallDoctorManagerGetNextDoctorIdCorrectly();

		// 'doctorManager.addDoctor'
		itShouldCallDoctorManagerAddDoctorCorrectly();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventCorrectly(0);
		itShouldCallAuditEventManagerCreateAuditEventOnce()
		// 'res'
		itShouldLogError();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'doctorManager.getNextDoctorId'
		itShouldCallDoctorManagerGetNextDoctorIdCorrectly();

		// 'doctorManager.addDoctor'
		itShouldCallDoctorManagerAddDoctorCorrectly();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventCorrectly(0);
		itShouldCallAuditEventManagerCreateAuditEventOnce()

		// 'res'
		itShouldCallResWithResult();
		itRespondsWithStatus(201);
		itShouldCallLoggerLogWithoutError('info');
	});

	function stubDependencies() {
		doctorId = 99;
		userLieuPratique = '01';
		payload = {
			name: 'aName',
			address: 'someAddress',
			formattedAddress: 'formattedAddress',
			phone: '(514) 123-4567',
			active: true,
			hospitalIds: ['01'],
			location: {}
		}

		createdDoctor = {
			doctorId: doctorId,
			name: 'aName',
			address: 'someAddress',
			formattedAddress: 'formattedAddress',
			phone: '(514) 123-4567',
			active: true,
			hospitalIds: ['01'],
			location: {}
		}

		requestOptions = {
			body: payload,
			session: {
				user: {
					lieuPratique: userLieuPratique
				}
			}
		}
		responseOptions = {
			locals: {
				reorInstance: 'NA'
			}
		}
		sinon.stub(doctorManager, 'getNextDoctorId').callsFake((callback) => callback(null, doctorId));
		sinon.stub(doctorManager, 'addDoctor').callsFake((payload, i18n,  callback) => callback(null, createdDoctor));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, createdDoctor));
	}

	function restoresAllStubs() {
		doctorManager.getNextDoctorId.restore();
		doctorManager.addDoctor.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// 'doctorManager.getNextDoctorId'

	function itShouldCallDoctorManagerGetNextDoctorIdCorrectly() {
		it(`should call 'doctorManager.getNextDoctorId' once`, () => {
			expect(doctorManager.getNextDoctorId).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.getNextDoctorId' with 1 params`, () => {
			expect(doctorManager.getNextDoctorId.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'doctorManager.getNextDoctorId' with matching types params`, () => {
			expect(doctorManager.getNextDoctorId).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	function itShouldNotCallDoctorManagerGetNextDoctorId() {
		it(`should not call 'doctorManager.getNextDoctorId'`, () => {
			expect(doctorManager.getNextDoctorId).to.have.not.been.called;
		});
	}

	// 'doctorManager.addDoctor'

	function itShouldCallDoctorManagerAddDoctorCorrectly() {
		it(`should call 'doctorManager.addDoctor' once`, () => {
			expect(doctorManager.addDoctor).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.addDoctor' with 3 params`, () => {
			expect(doctorManager.addDoctor.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'doctorManager.addDoctor' with matching types params`, () => {
			expect(doctorManager.addDoctor).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallDoctorManagerAddDoctor() {
		it(`should not call 'doctorManager.addDoctor'`, () => {
			expect(doctorManager.addDoctor).to.have.not.been.called;
		});
	}

	// 'auditEventManager.createAuditEvent'

	function itShouldCallAuditEventManagerCreateAuditEventCorrectly(callNbr) {
		it(`should call 'auditEventManager.createAuditEvent' on call nbr: ${callNbr}, with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNbr).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' on call nbr: ${callNbr}, with matching types params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNbr)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventOnce() {
		it(`should call 'auditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
	}


	function itShouldNotCallEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	// 'logger.log'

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

	function itShouldLogError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Doctors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Doctors]'));
		});
	}

	function itShouldCallLoggerLogWithoutError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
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
		it(`should call 'res.json' with the result`, () => {
			expect(res.send).to.have.been.calledWith(createdDoctor);
		});
	}
});
