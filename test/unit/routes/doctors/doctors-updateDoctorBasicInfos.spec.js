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
const ReorientationError = require('v../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const roleTypes = require('../../../../lib/roles').roleTypes;
const doctorManager = require('../../../../lib/doctorManager');
const directionService = require('../../../../lib/directionService');
const auditEventManager = require('../../../../lib/auditEventManager');
const AuditEventEnums = require('../../../../lib/auditEventEnum');
require('../../../../lib/models/doctor');

// System under test
const sut = require('../../../../routes/doctors').updateDoctorBasicInfos;

describe('routes/doctors.js .updateDoctorBasicInfos()', () => {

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
	let userLieuPratique, requestOptions, responseOptions, doctorId, updates, originalDoctor;

	describe(`when updating 'name' with xss-like value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : name`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				name: '<script>alert(\'fefe\')</script>'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['name'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});


	describe(`when updating 'name' with an empty value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : name`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				name: ''
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['name'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'name' with is too long`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : name`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				name: '01234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['name'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'phone' with a wrong value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : phone`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				phone: '(514)'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['phone'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'address' with an empty value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : address`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				address: '',
				formattedAddress: 'some address'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['address', 'formattedAddress'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'formattedAddress' with an empty value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : address`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				address: 'some address',
				formattedAddress: ''
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['address','formattedAddress'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'hospitalIds' with a null value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : hospitalIds`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				hospitalIds: null
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['hospitalIds'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'hospitalIds' with an empty array`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : hospitalIds`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				hospitalIds: []
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['hospitalIds'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when passing a wrong property to update`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : suspiciousField`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				suspiciousField: 'any value'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['suspiciousField'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when passing a property that shouldn't be accessed (ex: doctorId)`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : doctorId`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				doctorId: 23
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['doctorId'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when passing no doctorId`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : doctorId`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			doctorId = null;

			requestOptions.params.doctorId = doctorId;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['doctorId'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating a 'forbidden access on the resquested field' return an error`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Forbidden access on the resquested field.`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 403);
			updates = {
				active: true
			};
			requestOptions.body = updates;
			requestOptions.session.user.role = roleTypes.GESTIONNAIREINSTALLATION;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();


			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldNotCallDoctorManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorForbidden('_ERR_DOCTOR_FORBIDDEN', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(403);
	});

	describe(`when 'doctorManager.updateBasicInfos' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some doctorManager.updateBasicInfos error');
			doctorManager.updateBasicInfos.callsFake((doctorId, updates, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldCallDoctorManagerUpdateBasicInfosNormally();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'directionService.deleteDirections' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some directionService.deleteDirections error');
			directionService.deleteDirections.callsFake((doctorId, destinationType, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldCallDoctorManagerUpdateBasicInfosNormally();

		// `directionService.deleteDirections`
		itShouldCallDirectionServiceDeleteDirectionsNormally();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'directionService.deleteStaticMaps' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some directionService.deleteStaticMaps error');
			directionService.deleteStaticMaps.callsFake((doctorId, destinationType, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldCallDoctorManagerUpdateBasicInfosNormally();

		// `directionService.deleteDirections`
		itShouldCallDirectionServiceDeleteDirectionsNormally();

		// `directionService.deleteStaticMaps`
		itShouldCallDirectionServiceDeleteStaticMapsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some auditEventManager.createAuditEvent error');
			auditEventManager.createAuditEvent.callsFake((doctorId, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldCallDoctorManagerUpdateBasicInfosNormally();

		// `directionService.deleteDirections`
		itShouldCallDirectionServiceDeleteDirectionsNormally();

		// `directionService.deleteStaticMaps`
		itShouldCallDirectionServiceDeleteStaticMapsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`usually, when updating the address field`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldCallDoctorManagerUpdateBasicInfosNormally();

		// `directionService.deleteDirections`
		itShouldCallDirectionServiceDeleteDirectionsNormally();

		// `directionService.deleteStaticMaps`
		itShouldCallDirectionServiceDeleteStaticMapsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldCallResStatusWith(204);
	});

	describe(`usually, when updating a field other than address`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			updates = { name: 'Dr. Jean Michel'};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `doctorManager.updateBasicInfos`
		itShouldCallDoctorManagerUpdateBasicInfosNormally();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldCallResStatusWith(204);
	});

	function stubDependencies() {
		userLieuPratique = '12';
		doctorId = '01';
		updates = {
			address: 'some address',
			formattedAddress: 'some formatted address'
		};
		requestOptions = {
			params: { doctorId: doctorId },
			body: updates,
			session: {
				user: {
					lieuPratique: userLieuPratique,
					role: roleTypes.GESTIONNAIREETABLISSEMENT
				}
			},
		};
		responseOptions = {
			locals: {
				reorInstance: 'NA'
			}
		}

		sinon.stub(doctorManager, 'updateBasicInfos').callsFake((doctorId, updates, callback) => callback(null, null));
		sinon.stub(directionService,'deleteDirections').callsFake((doctorId, destinationType, callback) => callback(null, {}));
		sinon.stub(directionService,'deleteStaticMaps').callsFake((doctorId, destinationType, callback) => callback(null, {}));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((event, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		doctorManager.updateBasicInfos.restore();
		directionService.deleteDirections.restore();
		directionService.deleteStaticMaps.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// `doctorManager.updateBasicInfos`

	function itShouldCallDoctorManagerUpdateBasicInfosNormally() {
		it(`should call 'doctorManager.updateBasicInfos' once`, () => {
			expect(doctorManager.updateBasicInfos).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.updateBasicInfos' with 3 params`, () => {
			expect(doctorManager.updateBasicInfos.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'doctorManager.updateBasicInfos' with idClinic as first param`, () => {
			expect(doctorManager.updateBasicInfos.getCall(0).args[0]).to.deep.equal(doctorId);
		});
		it(`should call 'doctorManager.updateBasicInfos' with updates' param as second param`, () => {
			expect(doctorManager.updateBasicInfos.getCall(0).args[1]).to.deep.equal(updates);
		});
		it(`should call 'doctorManager.updateBasicInfos' with callback as third param`, () => {
			expect(doctorManager.updateBasicInfos.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallDoctorManagerUpdateBasicInfos() {
		it(`should not call 'doctorManager.updateBasicInfos'`, () => {
			expect(doctorManager.updateBasicInfos).to.have.not.been.called;
		});
	}

	// `directionService`

	function itShouldCallDirectionServiceDeleteDirectionsNormally() {
		it(`should call 'directionService.deleteDirections' normally`, () => {
			expect(directionService.deleteDirections).to.have.been.calledOnce;
		});
	}

	function itShouldCallDirectionServiceDeleteStaticMapsNormally() {
		it(`should call 'directionService.deleteStaticMaps' normally`, () => {
			expect(directionService.deleteStaticMaps).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallDirectionServiceDeleteDirections() {
		it(`should not call 'directionService.deleteDirections'`, () => {
			expect(directionService.deleteDirections).to.have.not.been.called;
		});
	}

	function itShouldNotCallDirectionServiceDeleteStaticMaps() {
		it(`should not call 'directionService.deleteStaticMaps'`, () => {
			expect(directionService.deleteStaticMaps).to.have.not.been.called;
		});
	}

	// `auditEventManager.createAuditEvent`

	function itShouldCallAuditEventManagerCreateAuditEventNormally() {
		it(`should call 'auditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.DOCTOR_BASIC_INFOS_UPDATED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.DOCTOR_BASIC_INFOS_UPDATED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.DOCTOR}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.DOCTOR);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the doctor id`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(doctorId);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0]).to.have.property('properties');
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having having the property value`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0].properties[0])
				.to.have.property('propertyValue')
				.which.deep.equals(updates[Object.keys(updates)[0]]);
		});

		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the property type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0].properties[0])
				.to.have.property('propertyType')
				.which.deep.equals(Object.keys(updates)[0]);
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithDoctorsMsgPrefix();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithDoctorsMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithDoctorsMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call 'logger.log' with an '${ level }' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithDoctorsMsgPrefix() {
		it(`should call 'logger.log' with '[Doctors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Doctors]'));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it(`should call 'logger.log' with 'error.message'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithEmpty();
	}

	function itShouldCallResSendWithReorErrorInvalidParameters(msg, up, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithReorPluralMessage(msg, up);
		_itShouldCallResSendWithType(type);
	}

	function itShouldCallResSendWithReorErrorForbidden(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithReorMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function itShouldCallResSendWithError(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function _itShouldCallResSendOnce() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithOneParam() {
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResSendWithEmpty() {
		it(`should call 'res.send' with empty response`, () => {
			expect(res.send.getCall(0).args[0]).to.be.empty;
		});
	}

	function _itShouldCallResSendWithReorPluralMessage(msg, up) {
		it(`should call 'res.send' with REOR 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__n(msg, up.length, up.join('", "')));
		});
	}

	function _itShouldCallResSendWithReorMessage(msg) {
		it(`should call 'res.send' with REOR 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it(`should call 'res.send' with 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call 'res.status' with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}
});
