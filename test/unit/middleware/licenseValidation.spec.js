'use strict';

// Testing libraries
const expect = require('chai').expect;
const sinon = require('sinon');
const sinonExpressMock = require('sinon-express-mock');
const mockReq = sinonExpressMock.mockReq;
const mockRes = sinonExpressMock.mockRes;
const logger = require('../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../loggerHelper');

// System under test
const ReorientationError = require('../../../lib/ReorientationError');
const errorCodes = require('../../../lib/errorCodes');
const placeManager = require('../../../lib/placeManager');
const sut = require('../../../lib/license').licenseValidation;

describe('LicenseValidation Middleware', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let req, res, next, error;
	let requestOptions, sessionUserLieuPratique, placeResponse, rootPlaceIdRes;

	describe('usually', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextNormally();

		// `req`
		itShouldSetReqLicenseTypeCorrectly();

		// `res`
		itShouldSetResLocalsLicenseTypeCorrectly();

	});

	describe('when `placeManager.getRootPlaceId` returns an error of type ReorientationError', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				errorCodes.Unavailable,
				'some `placeManager.getRootPlaceId` error',
				null,
				379
			);

			placeManager.getRootPlaceId.callsFake((userLieuPratique, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldCallNextWithError();

		// `req`


		// `res`

	});

	describe('when `placeManager.getRootPlaceId` returns an error of type Error', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Expected error
			error = new ReorientationError(
				errorCodes.Unspecified,
				'some `placeManager.getRootPlaceId` error',
				null,
				500
			);

			placeManager.getRootPlaceId.callsFake((userLieuPratique, callback) => callback(new Error('some `placeManager.getRootPlaceId` error')));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldCallNextWithError();

	});

	describe('when the user is `ADMIN`', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.user.lieuPratique = '00'; // Admin's lieu pratique

			// Expected lieuPratique
			sessionUserLieuPratique = '12';	// Defined in the _getRooPlaceId function.

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextNormally();

		// `req`
		itShouldSetReqLicenseTypeCorrectly();

		// `res`
		itShouldSetResLocalsLicenseTypeCorrectly();

	});

	describe('when `placeManager.getPlaceById` returns an error of type ReorientationError', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				errorCodes.Unavailable,
				'some `placeManager.getPlaceById` error',
				null,
				379
			);

			placeManager.getPlaceById.callsFake((rootPlaceId, select, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextWithError();

		// `req`


		// `res`

	});

	describe('when `placeManager.getPlaceById` returns an error of type Error', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			error = new ReorientationError(
				errorCodes.Unspecified,
				'some `placeManager.getPlaceById` error',
				null,
				500
			);

			placeManager.getPlaceById.callsFake((lieuPratique, select, i18n, callback) => callback(new Error('some `placeManager.getPlaceById` error')));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextWithError();

		// `req`


		// `res`

	});

	describe('when `placeManager.getPlaceById` returns an empty `licenseType`', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeResponse.licenseType = null;

			// expected error
			error = new ReorientationError(
				errorCodes.NoLicenseSet,
				'Missing license type for the specified place',
				null,
				400
			);

			placeManager.getPlaceById.callsFake((lieuPratique, select, i18n, callback) => callback(null, placeResponse));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextWithError();

		// `req`

		// `res`

		// `logger.log`
		itShouldCallLoggerLogWithError();

	});

	describe('when `placeManager.getPlaceById` returns a `licenseType` different then `full` and `trial`', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeResponse.licenseType = 'something else';

			// expected error
			error = new ReorientationError(
				errorCodes.NoLicenseSet,
				'Missing license type for the specified place',
				null,
				400
			);

			placeManager.getPlaceById.callsFake((lieuPratique, select, i18n, callback) => callback(null, placeResponse));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextWithError();

		// `req`

		// `res`

		// `logger.log`
		itShouldCallLoggerLogWithError();

	});

	function stubDependencies() {
		sessionUserLieuPratique = '02';

		requestOptions = {
			user: {
				lieuPratique: sessionUserLieuPratique
			}
		};

		rootPlaceIdRes = '01'
		placeResponse = {
			licenseType: 'full',
			placeId: rootPlaceIdRes
		};

		sinon.stub(placeManager, 'getRootPlaceId').callsFake((userLieurPratique, callback) => callback(null, rootPlaceIdRes));
		sinon.stub(placeManager, 'getPlaceById').callsFake((placeIds, select, i18n, callback) => callback(null, placeResponse));
	}

	function restoreDependencies() {
		placeManager.getRootPlaceId.restore();
		placeManager.getPlaceById.restore();
	}


	// `placeManager.getPlaceById`
	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it('should call `placeManager.getRootPlaceId` once', () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it('should call `placeManager.getRootPlaceId` with 2 params', () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.be.lengthOf(2);
		});
		it('should call `placeManager.getRootPlaceId` with the user `lieuPratique`', () => {
			expect(placeManager.getRootPlaceId.getCall(0).args[0]).to.equal(sessionUserLieuPratique);
		});
		it('should call `placeManager.getRootPlaceId` with `callback`', () => {
			expect(placeManager.getRootPlaceId.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlacesByIdNormally() {
		it('should call `placeManager.getPlaceById` once', () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it('should call `placeManager.getPlaceById` with 4 params', () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it('should call `placeManager.getPlaceById` with the user\'s `lieuPratique` as first param', () => {
			expect(placeManager.getPlaceById.getCall(0).args[0]).to.deep.equal(rootPlaceIdRes);
		});
		it('should call `placeManager.getPlaceById` with `select` as second param', () => {
			expect(placeManager.getPlaceById.getCall(0).args[1]).to.have.property('licenseType').which.equals(1);
		});
		it('should call `placeManager.getPlaceById` with `callback` as fourth param', () => {
			expect(placeManager.getPlaceById.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerGetPlacesById() {
		it('should not call `placeManager.getPlaceById` once', () => {
			expect(placeManager.getPlaceById).to.not.have.been.calledOnce;
		});
	}


	// `next`

	function itShouldCallNextNormally() {
		_itShouldCallNextOnce();
		_itShouldCallNextWithoutParams();
	}

	function itShouldCallNextWithError() {
		_itShouldCallNextOnce();
		_itShouldCallNextWithReorientationError();
		_itShouldCallNextWithErrorCode();
		_itShouldCallNextWithErrorMessage();
		_itShouldCallNextWithErrorStatus();
	}

	function _itShouldCallNextOnce() {
		it('should call `next` once', function () {
			expect(next).to.have.been.calledOnce;
		});
	}

	function _itShouldCallNextWithoutParams() {
		it('should call `next` with no params', function () {
			expect(next).to.have.been.calledWith();
		});
	}

	function _itShouldCallNextWithReorientationError() {
		it('should call `next` with a ReorientationError', () => {
			expect(next.getCall(0).args[0]).to.be.instanceOf(ReorientationError);
		});
	}

	function _itShouldCallNextWithErrorCode() {
		it('should call `next` with  error which has property `code` that matches `error.code`', () => {
			expect(next.getCall(0).args[0]).to.have.property('code').which.equals(error.code);
		});
	}

	function _itShouldCallNextWithErrorMessage() {
		it('should call `next` with  error which has property `message` that matches `error.message`', () => {
			expect(next.getCall(0).args[0]).to.have.property('message').which.equals(error.message);
		});
	}

	function _itShouldCallNextWithErrorStatus() {
		it('should call `next` with  error which has property `status` that matches `error.status`', () => {
			expect(next.getCall(0).args[0]).to.have.property('status').which.equals(error.status);
		});
	}


	// `req.licenseType`

	function itShouldSetReqLicenseTypeCorrectly() {
		it('should set `req` with a property `licenseType`', () => {
			expect(req).to.have.property('licenseType');
		});
		it('should set `req.licenseType` with the good value', () => {
			expect(req.licenseType).to.equals(placeResponse.licenseType);
		});
	}


	// `res.locals.licenseType`

	function itShouldSetResLocalsLicenseTypeCorrectly() {
		it('should set `res.locals` with a property `licenseType`', () => {
			expect(res.locals).to.have.property('licenseType');
		});
		it('should set `res.locals.licenseType` with the good value', () => {
			expect(res.locals.licenseType).to.equals(placeResponse.licenseType);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithError() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce
		});
		it('should call `logger.log` with level `error`', () => {
			expect(logger.log).to.have.been.calledWith(
				'error',
				sinon.match.string
			);
		});
		it('should call `logger.log` with authorization prefix', () => {
			expect(logger.log).to.have.been.calledWith(
				'error',
				sinon.match('[Authorization]')
			);
		});
		it('should call `logger.log` with the user `lieuPratique`', () => {
			expect(logger.log).to.have.been.calledWith(
				'error',
				sinon.match(rootPlaceIdRes)
			);
		});
	}

});
