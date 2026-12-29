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
const roleTypes = require('../../../../lib/roles').roleTypes;
const placeManager = require('../../../../lib/placeManager');
const directionService = require('../../../../lib/directionService');
const auditEventManager = require('../../../../lib/auditEventManager');
const AuditEventEnums = require('../../../../lib/auditEventEnum');
const utils = require('../../../../lib/utils');

// System under test
const sut = require('../../../../routes/places').updatePlaceBasicInfos;

describe('routes/places.js .updatePlaceBasicInfos()', () => {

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
	let requestOptions, responseOptions, idClinic, updates, originalPlace;

	/* ======== _validateUpdateBasicInfosPayload ======== */

	describe(`when 'placeManager.updateBasicInfos' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some placeManager.updateBasicInfos error');
			placeManager.updateBasicInfos.callsFake((idClinic, updates, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'placeManager.updateBasicInfos' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some placeManager.updateBasicInfos error');
			placeManager.updateBasicInfos.callsFake((idClinic, updates, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when passing wrong properties to update`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : supportPand,support`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				supportPand: false,
				support: false,
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['supportPand', 'support'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'automaticClosureDelay' with a wrong value`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : automaticClosureDelay`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				automaticClosureDelay: utils.AUTOMATIC_CLOSURE_DELAY_VALUES[0] + 1,
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['automaticClosureDelay'], '_INFO_TOAST_TYPE_ERROR');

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

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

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

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['address', 'formattedAddress'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'address' with xss-like value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : address`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				address: '<script>alert("fefe")</script>',
				formattedAddress: 'some address'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['address'], '_INFO_TOAST_TYPE_ERROR');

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

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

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
				name: '01234567890123456789012345678901234567890123456789012345678901234'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['name'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'description' with an empty value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : description`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				description: ''
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['description'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'description' with is too long`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : description`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				description: '012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['description'], '_INFO_TOAST_TYPE_ERROR');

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

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['address','formattedAddress'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'parentPlaces' with a null value`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : parentPlaces`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				parentPlaces: null
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['parentPlaces'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'personalizedSpecification' with is too long`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : description`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				description: '012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789'
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['description'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'parentPlaces' with an empty array`, () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : parentPlaces`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);
			updates = {
				parentPlaces: []
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['parentPlaces'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when updating 'supportPandemic' with the 'reorPandemicMode' deactivated`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : supportPandemic`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				supportPandemic: true
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();
			
			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['supportPandemic'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when passing a wrong property to update`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : supportPand`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				supportPand: false
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['supportPand'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when passing a property that shouldn't be accessed (ex: schedules)`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : schedules`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			updates = {
				schedules: null
			};
			requestOptions.body = updates;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `directionService.deleteDirections`
		itShouldNotCallDirectionServiceDeleteDirections();

		// `directionService.deleteStaticMaps`
		itShouldNotCallDirectionServiceDeleteStaticMaps();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['schedules'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when passing no idClinic`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			const errorMessage = `Invalid parameter(s) : idClinic`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			idClinic = null;

			requestOptions.params.idClinic = idClinic;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.reorPandemicMode = true;
			
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `placeManager.addChildrenToParents`
		itShouldNotCallPlaceManagerAddChildrenFromParents();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithReorErrorInvalidParameters('_ERR_INVALID_REQUEST_FIELDS', ['idClinic'], '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	const fieldsForGestEtabOnly = ['supportPandemic', 'ownPatientOnly'];
	const rolesForErrorAuthorityTest = JSON.parse(JSON.stringify(roleTypes));
	delete rolesForErrorAuthorityTest.ADMIN;
	delete rolesForErrorAuthorityTest.GESTIONNAIREETABLISSEMENT;
	fieldsForGestEtabOnly.forEach(field => {
		Object.values(rolesForErrorAuthorityTest).forEach(role => {
			describe(`when updating '${field}' as a ${role}`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					// expected error
					const errorMessage = `Forbidden access on the resquested field.`;
					error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 403);

					updates = {};
					updates[`${field}`] = false;

					requestOptions.session.user.role = role;
					requestOptions.body = updates;

					req = mockReq(requestOptions);
					res = mockRes(responseOptions);
					next = sinon.spy();

					req.reorPandemicMode = true;
			
					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `placeManager.getPlaceById`
				itShouldNotCallPlaceManagerGetPlaceById();

				// `placeManager.removeChildrenFromParents`
				itShouldNotCallPlaceManagerRemoveChildrenFromParents();

				// `placeManager.addChildrenToParents`
				itShouldNotCallPlaceManagerAddChildrenFromParents();

				// `placeManager.updateBasicInfos`
				itShouldNotCallPlaceManagerUpdateBasicInfos();

				// `directionService.deleteDirections`
				itShouldNotCallDirectionServiceDeleteDirections();

				// `directionService.deleteStaticMaps`
				itShouldNotCallDirectionServiceDeleteStaticMaps();

				// `logger.log`
				itShouldCallLoggerLogWithReorError();

				// `res.send`
				itShouldCallResSendWithReorErrorForbidden('_ERR_PLACE_FORBIDDEN', '_INFO_TOAST_TYPE_ERROR');

				// `res.status`
				itShouldCallResStatusWith(403);
			});
		});
	});

	describe(`usually`, () => {
		describe('when the user is a GestEtablissement', () => {
			const singleFieldUpdates = [
				{ field: 'automaticClosureDelay', value: utils.AUTOMATIC_CLOSURE_DELAY_VALUES[1] },
				{ field: 'phone', value: '1231231234' },
				{ field: 'name', value: 'some random name' },
				{ field: 'useExternalSystems', value: true },
				{ field: 'description', value: 'some random description' },
			];
			singleFieldUpdates.forEach(s => {
				describe(`with single field update - field: ${s.field} - new value: ${s.value}`, () => {
					before(() => {
						loggerHelper.reset();

						stubDependencies();

						updates = {};
						updates[s.field] = s.value;

						requestOptions.body = updates;
						requestOptions.session.user.role = roleTypes.GESTIONNAIREETABLISSEMENT;

						req = mockReq(requestOptions);
						res = mockRes(responseOptions);
						res.locals = { reorInstance: 'NA' };
						next = sinon.spy();

						req.reorPandemicMode = true;
			
						sut(req, res, next);
					});

					after(restoresAllStubs);

					// `placeManager.updateBasicInfos`
					itShouldCallPlaceManagerUpdateBasicInfosNormally();

					// `placeManager.getPlaceById`
					itShouldNotCallPlaceManagerGetPlaceById();

					// `placeManager.removeChildrenFromParents`
					itShouldNotCallPlaceManagerRemoveChildrenFromParents();

					// `placeManager.addChildrenToParents`
					itShouldNotCallPlaceManagerAddChildrenFromParents();

					// `auditManager.createAuditEvent`
					itShouldCallAuditEventManagerCreateAuditEventNormallyOnce();

					// `directionService.deleteDirections`
					itShouldNotCallDirectionServiceDeleteDirections();

					// `directionService.deleteStaticMaps`
					itShouldNotCallDirectionServiceDeleteStaticMaps();

					// `logger.log`
					itShouldCallLoggerLogNormally();

					// `res.send`
					itShouldCallResSendNormally();

					// `res.status`
					itShouldCallResStatusWith(204);
				});
			});

			describe(`with 'parentPlaces' update`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					updates = {
						parentPlaces: ['09']
					};

					requestOptions.body = updates;
					requestOptions.session.user.role = roleTypes.GESTIONNAIREETABLISSEMENT;

					req = mockReq(requestOptions);
					res = mockRes(responseOptions);
					next = sinon.spy();

					req.reorPandemicMode = true;
			
					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.updateBasicInfos`
				itShouldCallPlaceManagerUpdateBasicInfosNormally();

				// `placeManager.getPlaceById`
				itShouldCallPlaceManagerGetPlaceByIdNormally();

				// `placeManager.removeChildrenFromParents`
				itShouldCallPlaceManagerRemoveChildrenFromParentsNormally();

				// `placeManager.addChildrenToParents`
				itShouldCallPlaceManagerAddChildrenFromParentsNormally();

				// `auditManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormallyTwice();

				// `directionService.deleteDirections`
				itShouldNotCallDirectionServiceDeleteDirections();

				// `directionService.deleteStaticMaps`
				itShouldNotCallDirectionServiceDeleteStaticMaps();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `res.send`
				itShouldCallResSendNormally();

				// `res.status`
				itShouldCallResStatusWith(204);
			});

			describe(`with multiple fields update`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					updates = {
						address: 'some address',
						formattedAddress:  'some formatted address',
					};

					requestOptions.body = updates;
					requestOptions.session.user.role = roleTypes.GESTIONNAIREETABLISSEMENT;

					req = mockReq(requestOptions);
					res = mockRes(responseOptions);
					next = sinon.spy();

					req.reorPandemicMode = true;
			
					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.updateBasicInfos`
				itShouldCallPlaceManagerUpdateBasicInfosNormally();

				// `placeManager.getPlaceById`
				itShouldNotCallPlaceManagerGetPlaceById();

				// `placeManager.removeChildrenFromParents`
				itShouldNotCallPlaceManagerRemoveChildrenFromParents();

				// `placeManager.addChildrenToParents`
				itShouldNotCallPlaceManagerAddChildrenFromParents();

				// `auditManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormallyOnce();

				// `directionService.deleteDirections`
				itShouldCallDirectionServiceDeleteDirectionsOnce();

				// `directionService.deleteStaticMaps`
				itShouldCallDirectionServiceDeleteStaticMapsOnce();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `res.send`
				itShouldCallResSendNormally();

				// `res.status`
				itShouldCallResStatusWith(204);
			});
		});

		describe('when the user is an admin', () => {
			describe(`with single field update`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					updates = {
						supportPandemic: false
					};

					requestOptions.body = updates;
					requestOptions.session.user.role = roleTypes.ADMIN;

					req = mockReq(requestOptions);
					res = mockRes(responseOptions);
					next = sinon.spy();

					req.reorPandemicMode = true;
			
					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.updateBasicInfos`
				itShouldCallPlaceManagerUpdateBasicInfosNormally();

				// `placeManager.getPlaceById`
				itShouldNotCallPlaceManagerGetPlaceById();

				// `placeManager.removeChildrenFromParents`
				itShouldNotCallPlaceManagerRemoveChildrenFromParents();

				// `placeManager.addChildrenToParents`
				itShouldNotCallPlaceManagerAddChildrenFromParents();

				// `auditManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormallyOnce();

				// `directionService.deleteDirections`
				itShouldNotCallDirectionServiceDeleteDirections();

				// `directionService.deleteStaticMaps`
				itShouldNotCallDirectionServiceDeleteStaticMaps();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `res.send`
				itShouldCallResSendNormally();

				// `res.status`
				itShouldCallResStatusWith(204);
			});
			describe(`with 'parentPlaces' update`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					updates = {
						parentPlaces: ['09']
					};

					requestOptions.body = updates;
					requestOptions.session.user.role = roleTypes.ADMIN;

					req = mockReq(requestOptions);
					res = mockRes(responseOptions);
					next = sinon.spy();

					req.reorPandemicMode = true;
			
					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.updateBasicInfos`
				itShouldCallPlaceManagerUpdateBasicInfosNormally();

				// `placeManager.getPlaceById`
				itShouldCallPlaceManagerGetPlaceByIdNormally();

				// `placeManager.removeChildrenFromParents`
				itShouldCallPlaceManagerRemoveChildrenFromParentsNormally();

				// `placeManager.addChildrenToParents`
				itShouldCallPlaceManagerAddChildrenFromParentsNormally();

				// `auditManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormallyTwice();

				// `directionService.deleteDirections`
				itShouldNotCallDirectionServiceDeleteDirections();

				// `directionService.deleteStaticMaps`
				itShouldNotCallDirectionServiceDeleteStaticMaps();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `res.send`
				itShouldCallResSendNormally();

				// `res.status`
				itShouldCallResStatusWith(204);
			});
			describe(`with multiple fields update`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					updates = {
						address: 'some address',
						formattedAddress:  'some formatted address',
					};

					requestOptions.body = updates;
					requestOptions.session.user.role = roleTypes.ADMIN;

					req = mockReq(requestOptions);
					res = mockRes(responseOptions);
					next = sinon.spy();

					req.reorPandemicMode = true;
			
					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.updateBasicInfos`
				itShouldCallPlaceManagerUpdateBasicInfosNormally();

				// `placeManager.getPlaceById`
				itShouldNotCallPlaceManagerGetPlaceById();

				// `placeManager.removeChildrenFromParents`
				itShouldNotCallPlaceManagerRemoveChildrenFromParents();

				// `placeManager.addChildrenToParents`
				itShouldNotCallPlaceManagerAddChildrenFromParents();

				// `auditManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormallyOnce();

				// `directionService.deleteDirections`
				itShouldCallDirectionServiceDeleteDirectionsOnce();

				// `directionService.deleteStaticMaps`
				itShouldCallDirectionServiceDeleteStaticMapsOnce();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `res.send`
				itShouldCallResSendNormally();

				// `res.status`
				itShouldCallResStatusWith(204);
			});
		});
	});


	function stubDependencies() {
		idClinic = '01';
		updates = {
			supportPandemic: false
		};
		originalPlace = { placeId: idClinic, parentPlaces: ['05'] };
		requestOptions = {
			params: { idClinic: idClinic },
			body: updates,
			session: {
				user: {
					lieuPratique: userLieuPratique,
					role: roleTypes.ADMIN
				}
			},
		};
		responseOptions = {
			locals: {
				reorInstance: 'NA'
			}
		}

		sinon.stub(placeManager, 'updateBasicInfos').callsFake((idClinic, updates, i18, callback) => callback(null, null));
		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
		sinon.stub(placeManager,'getPlaceById').callsFake((placeId, select, i18n, callback) => callback(null,originalPlace ));
		sinon.stub(placeManager,'removeChildrenFromParents').callsFake((childrenIds, parentPlaceIds, callback) => callback(null, originalPlace));
		sinon.stub(placeManager,'addChildrenToParents').callsFake((childrenIds, parentPlaceIds, callback) => callback(null, originalPlace));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((event, callback) => callback(null, {}));
		sinon.stub(directionService,'deleteDirections').callsFake((placeId, destinationType, callback) => callback(null, {}));
		sinon.stub(directionService,'deleteStaticMaps').callsFake((placeId, destinationType, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		placeManager.updateBasicInfos.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.getPlaceById.restore();
		placeManager.removeChildrenFromParents.restore();
		placeManager.addChildrenToParents.restore();
		auditEventManager.createAuditEvent.restore();
		directionService.deleteDirections.restore();
		directionService.deleteStaticMaps.restore();
	}

	// `placeManager.getPlacesAndDependents`

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it(`should not call 'placeManager.getPlacesAndDependents'`, () => {
			expect(placeManager.getPlacesAndDependents).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesAndDependentsNormally() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with userLieuPratique as first param`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.deep.equal(userLieuPratique);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with callback as second param`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[1]).to.be.a('Function');
		});
	}

// `placeManager.getPlaceById`

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it(`should not call 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlaceByIdNormally() {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with callback as third param`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[3]).to.be.a('Function');
		});
	}

// `placeManager.removeChildrenFromParents`

	function itShouldNotCallPlaceManagerRemoveChildrenFromParents() {
		it(`should not call 'placeManager.removeChildrenFromParents'`, () => {
			expect(placeManager.removeChildrenFromParents).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerRemoveChildrenFromParentsNormally() {
		it(`should call 'placeManager.removeChildrenFromParents' once`, () => {
			expect(placeManager.removeChildrenFromParents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.removeChildrenFromParents' with 3 params`, () => {
			expect(placeManager.removeChildrenFromParents.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.removeChildrenFromParents' with callback as third param`, () => {
			expect(placeManager.removeChildrenFromParents.getCall(0).args[2]).to.be.a('Function');
		});
	}

// `placeManager.addChildrenToParents`

	function itShouldNotCallPlaceManagerAddChildrenFromParents() {
		it(`should not call 'placeManager.addChildrenFromParents'`, () => {
			expect(placeManager.addChildrenToParents).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerAddChildrenFromParentsNormally() {
		it(`should call 'placeManager.addChildrenToParents' once`, () => {
			expect(placeManager.addChildrenToParents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.addChildrenToParents' with 3 params`, () => {
			expect(placeManager.addChildrenToParents.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.addChildrenToParents' with callback as third param`, () => {
			expect(placeManager.addChildrenToParents.getCall(0).args[2]).to.be.a('Function');
		});
	}

	// `placeManager.updateBasicInfos`

	function itShouldCallPlaceManagerUpdateBasicInfosNormally() {
		it(`should call 'placeManager.updateBasicInfos' once`, () => {
			expect(placeManager.updateBasicInfos).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.updateBasicInfos' with 4 params`, () => {
			expect(placeManager.updateBasicInfos.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.updateBasicInfos' with idClinic as first param`, () => {
			expect(placeManager.updateBasicInfos.getCall(0).args[0]).to.deep.equal(idClinic);
		});
		it(`should call 'placeManager.updateBasicInfos' with updates' param as second param`, () => {
			expect(placeManager.updateBasicInfos.getCall(0).args[1]).to.deep.equal(updates);
		});
		it(`should call 'placeManager.updateBasicInfos' with callback as third param`, () => {
			expect(placeManager.updateBasicInfos.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerUpdateBasicInfos() {
		it(`should not call 'placeManager.updateBasicInfos'`, () => {
			expect(placeManager.updateBasicInfos).to.have.not.been.called;
		});
	}

	// `auditEventManager.createAuditEvent`

	function itShouldCallAuditEventManagerCreateAuditEventNormallyOnce() {
		it(`should call 'auditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.PLACE_BASIC_INFOS_UPDATED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.PLACE_BASIC_INFOS_UPDATED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.PLACE}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the clinic id`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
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

	function itShouldCallAuditEventManagerCreateAuditEventNormallyTwice(){
		it(`should call 'auditEventManager.createAuditEvent' twice`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledTwice;
		});
		//first call PLACE_CHILD_REMOVED
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.PLACE_CHILD_REMOVED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.PLACE_CHILD_REMOVED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.PLACE}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having having the property value`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0].properties[0])
				.to.have.property('propertyValue')
				.which.deep.equals(idClinic);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the property type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0].properties[0])
				.to.have.property('propertyType')
				.which.deep.equals('parentPlaces');
		});
		//second call PLACE_BASIC_INFOS_UPDATED
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.PLACE_BASIC_INFOS_UPDATED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.PLACE_BASIC_INFOS_UPDATED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.PLACE}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having having the property value`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0].properties[0])
				.to.have.property('propertyValue')
				.which.deep.equals(updates[Object.keys(updates)[0]]);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the property type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0].properties[0])
				.to.have.property('propertyType')
				.which.deep.equals(Object.keys(updates)[0]);
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}


	// `directionService`
	function itShouldCallDirectionServiceDeleteDirectionsOnce() {
		it(`should call 'directionService.deleteDirections' once`, () => {
			expect(directionService.deleteDirections).to.have.been.calledOnce;
		});
	}

	function itShouldCallDirectionServiceDeleteStaticMapsOnce() {
		it(`should call 'directionService.deleteStaticMaps' once`, () => {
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


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithPlacesMsgPrefix();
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

	function _itShouldCallLoggerLogWithPlacesMsgPrefix() {
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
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
