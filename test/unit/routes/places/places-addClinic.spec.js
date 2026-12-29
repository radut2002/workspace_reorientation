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
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
// System under test
const placeManager = require('../../../../lib/placeManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/places').addClinic;

describe(`routes/places.js .addClinic()`, () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const userLieuPratique = '12';
	let req, res, next, error;
	let payload, createdPlace, idClinic, updateResult, requestOptions, responseOptions, tzid;
	let mandatoryFields = ['name', 'description', 'address', 'formattedAddress', 'phone', 'ownPatientOnly', 'parentPlaces', 'supportPandemic', 'appointmentType', 'automaticClosureDelay', 'creationStatuses', 'region'];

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

				req.reorPandemicMode = false;

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'placeManager.getNextPlaceId'
			itShouldNotCallPlaceManagerGetNextPlaceId();

			// 'placeManager.addPlace'
			itShouldNotCallPlaceManagerAddPlace();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'automaticClosureDelay' with a wrong value`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			payload.automaticClosureDelay = 600;
			// expected error
			const errorMessage = `Invalid parameter(s) : automaticClosureDelay`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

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
			payload.name = '01234567890123456789012345678901234567890123456789012345678901234';
			// expected error
			const errorMessage = `Invalid parameter(s) : name`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'personalizedSpecification' is too long`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			payload.personalizedSpecification = '01234567890123456789012345678901234567890123456789012345678901234';
			// expected error
			const errorMessage = `Invalid parameter(s) : personalizedSpecification`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'parentPlaces' is empty`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			payload.parentPlaces = [];
			// expected error
			const errorMessage = `Invalid parameter(s) : parentPlaces`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'supportPandemic' is true while the 'reorPandemicMode' is not active`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			payload.supportPandemic = true;
			// expected error
			const errorMessage = `Invalid parameter(s) : supportPandemic`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'description' is empty`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			payload.description = '';
			// expected error
			const errorMessage = `Invalid parameter(s) : description`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'description' is too long`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			payload.description = '012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789';
			// expected error
			const errorMessage = `Invalid parameter(s) : description`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldNotCallPlaceManagerGetNextPlaceId();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldLogReorError();

		// `res.status`
		itRespondsWithStatus(400);
	});

	describe(`when 'placeManager.getNextPlaceId' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			error = new Error('some getNextPlaceId error');
			placeManager.getNextPlaceId.callsFake((callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldCallPlaceManagerGetNextPlaceIdCorrectly();

		// 'placeManager.addPlace'
		itShouldNotCallPlaceManagerAddPlace();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'placeManager.addPlace' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			error = new Error('some addPlace error');
			placeManager.addPlace.callsFake((payload, i18n, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldCallPlaceManagerGetNextPlaceIdCorrectly();

		// 'placeManager.addPlace'
		itShouldCallPlaceManagerAddPlaceCorrectly();

		// 'placeManager.addChildrenToParents'
		itShouldNotCallPlaceManagerAddChildrenToParents();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'placeManager.addChildrenToParents' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = false;

			error = new Error('some addChildrenToParents error');
			placeManager.addChildrenToParents.callsFake((childrenIds, parentsIds, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldCallPlaceManagerGetNextPlaceIdCorrectly();

		// 'placeManager.addPlace'
		itShouldCallPlaceManagerAddPlaceCorrectly();

		// 'placeManager.addChildrenToParents'
		itShouldCallPlaceManagerAddChildrenToParentsCorrectly();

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

			req.reorPandemicMode = false;

			error = new Error('some createAuditEvent error');
			auditEventManager.createAuditEvent.callsFake((auditEvent, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldCallPlaceManagerGetNextPlaceIdCorrectly();

		// 'placeManager.addPlace'
		itShouldCallPlaceManagerAddPlaceCorrectly();

		// 'placeManager.addChildrenToParents'
		itShouldCallPlaceManagerAddChildrenToParentsCorrectly();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventCorrectly(0);
		itShouldCallAuditEventManagerCreateAuditEventOnce();

		// `logger.log`
		itShouldLogError();

		// 'res'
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

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getNextPlaceId'
		itShouldCallPlaceManagerGetNextPlaceIdCorrectly();

		// 'placeManager.addPlace'
		itShouldCallPlaceManagerAddPlaceCorrectly();

		// 'placeManager.addChildrenToParents'
		itShouldCallPlaceManagerAddChildrenToParentsCorrectly(0);

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventCorrectly(0);
		itShouldCallAuditEventManagerCreateAuditEventCorrectly(1);
		itShouldCallAuditEventManagerCreateAuditEventTwice();
		// 'res'
		itShouldCallResWithResult();
		itRespondsWithStatus(201);
		itShouldCallLoggerLogWithoutError('info');
	});

	function stubDependencies() {
		tzid = 'America/Toronto';
		idClinic = '19';
		payload = {
			name: 'aName',
			description: 'aDescription',
			address: 'someAddress',
			formattedAddress: 'formattedAddress',
			phone: '(514) 123-4567',
			ownPatientOnly: false,
			personalizedSpecification: 'Something',
			parentPlaces: ['xx'],
			supportPandemic: false,
			appointmentType: 'regular',
			automaticClosureDelay: 0,
			creationStatuses: {},
			region: {},
			location: {
				type: "Point",
				coordinates: [-73.7141048, 45.5325192]
			}
		}

		createdPlace = {
			name: 'aName',
			description: 'aDescription',
			placeId: idClinic,
			address: 'someAddress',
			formattedAddress: 'formattedAddress',
			phone: '(514) 123-4567',
			ownPatientOnly: false,
			personalizedSpecification: 'Something',
			parentPlaces: ['xx'],
			supportPandemic: false,
			appointmentType: 'regular',
			automaticClosureDelay: 0,
			creationStatuses: {},
			region: {},
			location: {
				type: "Point",
				coordinates: [-73.7141048, 45.5325192]
			}
		}

		requestOptions = {
			body: payload,
			session: {
				user: {
					lieuPratique: userLieuPratique
				}
			},
			user:{
				institution: {
					timezone: tzid
				}
			}
		}
		responseOptions = {
			locals: {
				reorInstance: 'NA'
			}
		}
		sinon.stub(placeManager, 'getNextPlaceId').callsFake((callback) => callback(null, idClinic));
		sinon.stub(placeManager, 'addPlace').callsFake((payload, i18n, tzid, callback) => callback(null, createdPlace));
		sinon.stub(placeManager, 'addChildrenToParents').callsFake((childrenPlaces, parentPlaces, callback) => callback(null, updateResult));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		placeManager.getNextPlaceId.restore();
		placeManager.addPlace.restore();
		placeManager.addChildrenToParents.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// 'placeManager.getNextPlaceId'

	function itShouldCallPlaceManagerGetNextPlaceIdCorrectly() {
		it(`should call 'placeManager.getNextPlaceId' once`, () => {
			expect(placeManager.getNextPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getNextPlaceId' with 1 params`, () => {
			expect(placeManager.getNextPlaceId.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'placeManager.getNextPlaceId' with matching types params`, () => {
			expect(placeManager.getNextPlaceId).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetNextPlaceId() {
		it(`should not call 'placeManager.getNextPlaceId'`, () => {
			expect(placeManager.getNextPlaceId).to.have.not.been.called;
		});
	}

	// 'placeManager.addPlace'

	function itShouldCallPlaceManagerAddPlaceCorrectly() {
		it(`should call 'placeManager.addPlace' once`, () => {
			expect(placeManager.addPlace).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.addPlace' with 4 params`, () => {
			expect(placeManager.addPlace.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.addPlace' with matching types params`, () => {
			expect(placeManager.addPlace).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerAddPlace() {
		it(`should not call 'placeManager.addPlace'`, () => {
			expect(placeManager.addPlace).to.have.not.been.called;
		});
	}

	// 'placeManager.addChildrenToParents'

	function itShouldCallPlaceManagerAddChildrenToParentsCorrectly() {
		it(`should call 'placeManager.addChildrenToParents' once`, () => {
			expect(placeManager.addChildrenToParents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.addChildrenToParents' with 3 params`, () => {
			expect(placeManager.addChildrenToParents.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.addChildrenToParents' with matching types params`, () => {
			expect(placeManager.addChildrenToParents).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.array,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerAddChildrenToParents() {
		it(`should not call 'placeManager.addChildrenToParents'`, () => {
			expect(placeManager.addChildrenToParents).to.have.not.been.called;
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

	function itShouldCallAuditEventManagerCreateAuditEventTwice() {
		it(`should call 'auditEventManager.createAuditEvent' twice`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledTwice;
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
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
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
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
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
			expect(res.send).to.have.been.calledWith(createdPlace);
		});
	}
});
