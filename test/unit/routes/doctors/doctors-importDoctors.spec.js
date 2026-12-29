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
const doctorManager = require('../../../../lib/doctorManager');
const directionService = require('../../../../lib/directionService');
const AuditEventEnums = require('../../../../lib/auditEventEnum');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/doctors').importDoctors;

describe(`routes/doctors.js .importDoctors()`, () => {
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
	let doctorsJson, placeDetailsResult, requestOptions;

	describe(`payload validation`, () => {
		describe(`phone - Fails NA regex`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						streetName: "1234 street name",
						zipCode: "123456",
						phone: "01 23 45 67 89",
						city: "City",
						country: "Country",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'phone');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, 'phone');
		});

		describe(`phone - Fails EU regex`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						streetName: "1234 street name",
						zipCode: "123456",
						phone: "(514)514- 5678",
						city: "City",
						country: "Country",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'EU';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'phone');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, 'phone');
		});

		describe(`streetName - Missing field`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						zipCode: "123456",
						phone: "(514)514- 5678",
						city: "City",
						country: "Country",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'streetName');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, 'streetName');
		});

		describe(`streetName - Empty field`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						zipCode: "123456",
						streetName: "",
						phone: "(514)514- 5678",
						city: "City",
						country: "Country",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'streetName');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, 'streetName');
		});

		describe(`city - Missing field`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						zipCode: "123456",
						streetName: "1234 street name",
						phone: "(514)514- 5678",
						country: "Country",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'city');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, 'city');
		});

		describe(`city - Empty field`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						zipCode: "123456",
						streetName: "1234 street name",
						phone: "(514)514- 5678",
						country: "Country",
						city: "",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'city');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, 'city');
		});

		describe(`Missing multiple fields`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						zipCode: "123456",
						streetName: "1234 street name",
						country: "Country",
						city: "",
						addAddrInd: "Indications #1234",
						active: "true",
						hospitalIds: "01"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, 'city, name');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, '"city", "name"');
		});

		describe(`Errors on more than 5 doctor entries`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						hospitalIds: "01"
					},
					{
						hospitalIds: "02"
					},
					{
						hospitalIds: "03"
					},
					{
						hospitalIds: "04"
					},
					{
						hospitalIds: "05"
					},
					{
						hospitalIds: "06"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter, '5');

			// 'res.status'
			itShouldCallResStatusWith(400);

			// 'res.send'
			itShouldCallResSendForReorError(errorCodes.InvalidParameter, '5');
		});
	});

	describe(`when the manager's functions return an error`, () => {
		describe(`when 'directionService.getPlaceDetails' returns an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				directionService.getPlaceDetails.callsFake((addr, fields, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1);

			// 'doctorManager.getNextDoctorId'
			itShouldNotCallDoctorManagerGetNextDoctorId();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithError();

			// 'res.status'
			itShouldCallResStatusWith(500);

			// 'res.send'
			itShouldCallResSendForError();
		});

		describe(`when 'doctorManager.getNextDoctorId' returns an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				doctorManager.getNextDoctorId.callsFake((callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1);

			// 'doctorManager.getNextDoctorId'
			itShouldCallDoctorManagerGetNextDoctorIdNormally();

			// 'doctorManager.addDoctors'
			itShouldNotCallDoctorManagerAddDoctors();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithError();

			// 'res.status'
			itShouldCallResStatusWith(500);

			// 'res.send'
			itShouldCallResSendForError();
		});

		describe(`when 'doctorManager.addDoctors' returns an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				doctorManager.addDoctors.callsFake((doctors, i18n, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1);

			// 'doctorManager.getNextDoctorId'
			itShouldCallDoctorManagerGetNextDoctorIdNormally();

			// 'doctorManager.addDoctors'
			itShouldCallDoctorManagerAddDoctorsNormally();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// 'logger.log'
			itShouldCallLoggerLogWithError();

			// 'res.status'
			itShouldCallResStatusWith(500);

			// 'res.send'
			itShouldCallResSendForError();
		});

		describe(`when 'auditEventManager.createAuditEvent' returns an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				auditEventManager.createAuditEvent.callsFake((event, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1);

			// 'doctorManager.getNextDoctorId'
			itShouldCallDoctorManagerGetNextDoctorIdNormally();

			// 'doctorManager.addDoctors'
			itShouldCallDoctorManagerAddDoctorsNormally();

			// 'auditEventManager.createAuditEvent'
			itShouldCallAuditEventManagerCreateAuditEventNormally(1);

			// 'logger.log'
			itShouldCallLoggerLogWithError();

			// 'res.status'
			itShouldCallResStatusWith(500);

			// 'res.send'
			itShouldCallResSendForError();
		});
	});

	describe(`usually`, () => {
		describe(`for one item - full payload`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1);

			// 'doctorManager.getNextDoctorId'
			itShouldCallDoctorManagerGetNextDoctorIdNormally();

			// 'doctorManager.addDoctors'
			itShouldCallDoctorManagerAddDoctorsNormally();

			// 'auditEventManager.createAuditEvent'
			itShouldCallAuditEventManagerCreateAuditEventNormally(1);

			// 'logger.log'
			itShouldCallLoggerLogNormally(1);

			// 'res.status'
			itShouldCallResStatusWith(204);

			// 'res.send'
			itShouldCallResSendNormally();
		});

		describe(`for 2 items - full payload`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				doctorsJson = [
					{
						name: "Doctor 1",
						streetName: "1234 street name",
						zipCode: "123456",
						city: "City",
						country: "Country",
						addAddrInd: "Indications #1234",
						phone: "1234567890",
						active: "true",
						hospitalIds: "01"
					},
					{
						name: "Doctor 2",
						streetName: "5678 street name",
						zipCode: "789065",
						city: "City",
						country: "Country",
						addAddrInd: "Indications #1234",
						phone: "0987654321",
						active: "true",
						hospitalIds: "02"
					}
				];

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(2);

			// 'doctorManager.getNextDoctorId'
			itShouldCallDoctorManagerGetNextDoctorIdNormally();

			// 'doctorManager.addDoctors'
			itShouldCallDoctorManagerAddDoctorsNormally();

			// 'auditEventManager.createAuditEvent'
			itShouldCallAuditEventManagerCreateAuditEventNormally(2);

			// 'logger.log'
			itShouldCallLoggerLogNormally(2);

			// 'res.status'
			itShouldCallResStatusWith(204);

			// 'res.send'
			itShouldCallResSendNormally();
		});

		describe(`for 1 item - missing optionnal fields`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				const optionalFields = ['zipCode', 'active', 'country', 'addAddrInd', 'hospitalIds'];
				optionalFields.forEach(optionalField => {
					delete doctorsJson[0][optionalField]
				});

				requestOptions.body.doctors = JSON.stringify(doctorsJson);

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				res.locals.reorInstance = 'NA';

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'directionService.getPlaceDetails'
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1);

			// 'doctorManager.getNextDoctorId'
			itShouldCallDoctorManagerGetNextDoctorIdNormally();

			// 'doctorManager.addDoctors'
			itShouldCallDoctorManagerAddDoctorsNormally();

			// 'auditEventManager.createAuditEvent'
			itShouldCallAuditEventManagerCreateAuditEventNormally(1);

			// 'logger.log'
			itShouldCallLoggerLogNormally(1);

			// 'res.status'
			itShouldCallResStatusWith(204);

			// 'res.send'
			itShouldCallResSendNormally();
		});
	});

	function stubDependencies() {
		doctorsJson = [
			{
				name: "Doctor 1",
				streetName: "1234 street name",
				zipCode: "123456",
				city: "City",
				country: "Country",
				addAddrInd: "Indications #1234",
				phone: "1234567890",
				active: "true",
				hospitalIds: "01"
			}
		];
		placeDetailsResult = {
			status: "OK",
			candidates: [{ formatted_address: "some formatted address" }]
		};
		requestOptions = {
			body: { doctors: JSON.stringify(doctorsJson) }
		};

		sinon.stub(directionService, 'getPlaceDetails').callsFake((addr, fields, callback) => callback(null, placeDetailsResult));
		sinon.stub(doctorManager, 'getNextDoctorId').callsFake((callback) => callback(null, "00"));
		sinon.stub(doctorManager, 'addDoctors').callsFake((doctors, i18n, callback) => callback(null, {}));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((event, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		directionService.getPlaceDetails.restore();
		doctorManager.getNextDoctorId.restore();
		doctorManager.addDoctors.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// 'directionService.getPlaceDetails'

	function itShouldNotCallDirectionServiceGetPlaceDetails() {
		it(`should not call 'directionService.getPlaceDetails'`, () => {
			expect(directionService.getPlaceDetails).to.have.not.been.called;
		});
	}

	function itShouldCallDirectionServiceGetPlaceDetailsNormally(nbCall) {
		it(`should call 'directionService.getPlaceDetails' ${nbCall} time(s)`, () => {
			expect(directionService.getPlaceDetails).to.have.callCount(nbCall);
		});
		it(`should call 'directionService.getPlaceDetails' with matching type arguments`, () => {
			expect(directionService.getPlaceDetails).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.array,
				sinon.match.func
			);
		});
	}


	// 'doctorManager.getNextDoctorId'

	function itShouldNotCallDoctorManagerGetNextDoctorId() {
		it(`should not call 'doctorManager.getNextDoctorId'`, () => {
			expect(doctorManager.getNextDoctorId).to.have.not.been.called;
		});
	}

	function itShouldCallDoctorManagerGetNextDoctorIdNormally() {
		it(`should call 'doctorManager.getNextDoctorId' once`, () => {
			expect(doctorManager.getNextDoctorId).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.getNextDoctorId' with matching type arguments`, () => {
			expect(doctorManager.getNextDoctorId).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}


	// 'doctorManager.addDoctors'

	function itShouldNotCallDoctorManagerAddDoctors() {
		it(`should not call 'doctorManager.addDoctors'`, () => {
			expect(doctorManager.addDoctors).to.have.not.been.called;
		});
	}

	function itShouldCallDoctorManagerAddDoctorsNormally() {
		it(`should call 'doctorManager.addDoctors' once`, () => {
			expect(doctorManager.addDoctors).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.addDoctors' with matching type arguments`, () => {
			expect(doctorManager.addDoctors).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// 'auditEventManager.createAuditEvent'

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventNormally(nbCall) {
		it(`should call 'auditEventManager.createAuditEvent' ${nbCall} time(s)`, () => {
			expect(auditEventManager.createAuditEvent).to.have.callCount(nbCall);
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.DOCTOR_IMPORT_CREATED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.DOCTOR_IMPORT_CREATED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.DOCTOR}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.DOCTOR);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0]).to.have.property('properties');
		});
	}


	// 'logger.log'

	function itShouldCallLoggerLogNormally(nbItem) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with the number of imported items`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(nbItem.toString()));
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldCallLoggerLogWithReorError(code, fieldsString) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Doctors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Doctors]'));
		});
		it(`should call 'logger.log' with the error code`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(code));
		});
		it(`should call 'logger.log' with the field(s) in error`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(fieldsString));
		});
	}


	// 'res.status'

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// 'res.send'

	function itShouldCallResSendNormally() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function itShouldCallResSendForReorError(code, fieldsString) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with error code`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('code').which.equals(code);
		});
		it(`should call 'res.send' with localized error message containing the field(s) in error`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(fieldsString);
		});
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}

	function itShouldCallResSendForError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.equals(req.i18n.__('_INFO_UNKNOWN_ERROR'));
		});
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}
});
