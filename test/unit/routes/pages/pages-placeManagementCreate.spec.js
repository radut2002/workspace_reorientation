'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librairies
const placeManager = require('../../../../lib/placeManager');
const regionManager = require('../../../../lib/administrativeRegionManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').placeManagementCreate;

describe('routes/pages.js .placeManagementCreate()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 paramters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, userLieuPratique, rootPlaceIdRes, pendingPlacesRes, userRole, childrenPlacesRes, userEmail;

	describe(`usually - when user is admin`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.ADMIN;
			requestOptions.user.role = userRole;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldNotCallPlaceManagerGetRootPlaceId();

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `placeManager.getPendingPlaces`
		itShouldCallPlaceManagerGetPendingPlacesNormally();

		// `regionManager.getRegions`
		itShouldCallRegionManagerGetRegionsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldCallResRenderNormally();
	});

	const GEST_ROLES = [
		roleTypes.GESTIONNAIREETABLISSEMENT,
		roleTypes.GESTIONNAIREINSTALLATION
	];
	GEST_ROLES.forEach(gestRole => {
		describe(`usually - when user is ${gestRole}`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				userRole = gestRole;
				requestOptions.user.role = userRole;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreDependencies);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally();

			// `placeManager.getChildrenPlaces`
			itShouldCallPlaceManagerGetChildrenPlacesNormally();

			// `placeManager.getPendingPlaces`
			itShouldCallPlaceManagerGetPendingPlacesNormally();

			// `next`
			itShouldNotCallNext();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.render`
			itShouldCallResRenderNormally();
		});
	});

	describe(`when 'placeManager.getRootPlaceId' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getChildrenPlaces`
		itShouldNotCallPlaceManagerGetChildrenPlaces();

		// `placeManager.getPendingPlaces`
		itShouldNotCallPlaceManagerGetPendingPlaces();

		// `regionManager.getRegions`
		itShouldNotCallRegionManagerGetRegions();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'placeManager.getChildrenPlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getChildrenPlaces.callsFake((rootPlaceId, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `placeManager.getPendingPlaces`
		itShouldNotCallPlaceManagerGetPendingPlaces();

		// `regionManager.getRegions`
		itShouldNotCallRegionManagerGetRegions();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'placeManager.getPendingPlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getPendingPlaces.callsFake((lieuPratique, select, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `placeManager.getPendingPlaces`
		itShouldCallPlaceManagerGetPendingPlacesNormally();

		// `regionManager.getRegions`
		itShouldNotCallRegionManagerGetRegions();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'regionManager.getRegions' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			regionManager.getRegions.callsFake((countryCode, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `placeManager.getPendingPlaces`
		itShouldCallPlaceManagerGetPendingPlacesNormally();

		// `regionManager.getRegions
		itShouldCallRegionManagerGetRegionsNormally();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	function stubDependencies() {
		userLieuPratique = 'aa';
		userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
		userEmail = 'b@c.d';

		requestOptions = {
			params: { },
			user: {
				role: userRole,
				lieuPratique: userLieuPratique,
				email: userEmail
			}
		};
		rootPlaceIdRes = '01';
		childrenPlacesRes = [
			{ name: 'Place 1', description: 'Pending place 1', placeId: 'aa' },
			{ name: 'Place 2' }
		];
		pendingPlacesRes = [
			{ name: 'Pending place 1' },
			{ name: 'Pending place 2' }
		];

		sinon.stub(placeManager, 'getRootPlaceId').callsFake((lieuPratique, callback) => callback(null, rootPlaceIdRes)); // Only called when not admin
		sinon.stub(placeManager, 'getChildrenPlaces').callsFake((rootPlaceId, callback) => callback(null, childrenPlacesRes));
		sinon.stub(placeManager, 'getPendingPlaces').callsFake((lieuPratique, select, callback) => callback(null, pendingPlacesRes));
		sinon.stub(regionManager, 'getRegions').callsFake((countryCode, select, sort, callback) => callback(null, null, null, pendingPlacesRes));

	}

	function restoreDependencies() {
		placeManager.getRootPlaceId.restore();
		placeManager.getChildrenPlaces.restore();
		placeManager.getPendingPlaces.restore();
		regionManager.getRegions.restore();
	}

	// `placeManager.getRootPlaceId`

	function itShouldNotCallPlaceManagerGetRootPlaceId() {
		it(`should not call 'placeManager.getRootPlaceId'`, () => {
			expect(placeManager.getRootPlaceId).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 arguments`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getRootPlaceId' with matching type arguments`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `placeManager.getChildrenPlaces`

	function itShouldNotCallPlaceManagerGetChildrenPlaces() {
		it(`should not call 'placeManager.getChildrenPlaces'`, () => {
			expect(placeManager.getChildrenPlaces).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetChildrenPlacesNormally() {
		it(`should call 'placeManager.getChildrenPlaces' once`, () => {
			expect(placeManager.getChildrenPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getChildrenPlaces' with 2 arguments`, () => {
			expect(placeManager.getChildrenPlaces.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getChildrenPlaces' with matching type arguments`, () => {
			expect(placeManager.getChildrenPlaces).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `placeManager.getPendingPlaces`

	function itShouldNotCallPlaceManagerGetPendingPlaces() {
		it(`should not call 'placeManager.getPendingPlaces'`, () => {
			expect(placeManager.getPendingPlaces).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPendingPlacesNormally() {
		it(`should call 'placeManager.getPendingPlaces' once`, () => {
			expect(placeManager.getPendingPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPendingPlaces' with 3 arguments`, () => {
			expect(placeManager.getPendingPlaces.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.getPendingPlaces' with matching type arguments`, () => {
			expect(placeManager.getPendingPlaces).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// `regionManager.getRegions

	function itShouldNotCallRegionManagerGetRegions() {
		it(`should not call 'regionManager.getRegions'`, () => {
			expect(regionManager.getRegions).not.to.have.been.called;
		});
	}

	function itShouldCallRegionManagerGetRegionsNormally() {
		it(`should call 'regionManager.getRegions' once`, () => {
			expect(regionManager.getRegions).to.have.been.calledOnce;
		});
		it(`should call 'regionManager.getRegions' with 3 arguments`, () => {
			expect(regionManager.getRegions.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'regionManager.getRegions' with matching type arguments`, () => {
			expect(regionManager.getRegions).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match((givenValue, expectedValue) => {
					if (!givenValue || typeof givenValue === 'string')
						return true;
				}),
				sinon.match.func
			);
		});
	}

	function itShouldNotCallNext() {
		it('should not call \'next\'', () => {
			expect(next).to.not.have.been.called
		});
	}

	function itShouldCallNextWithError() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call \'next\' with the error', () => {
			expect(next.getCall(0).args[0]).to.deep.equal(error);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		it('should call \'logger.log\' once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it('should call \'logger.log\' with 2 params', () => {
			expect(logger.log.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'logger.log\' with \'info\' level', () => {
			expect(logger.log).to.have.been.calledWith(
				'info',
				sinon.match.string
			);
		});
		it('should call \'logger.log\' with \'[Places]\' prefix message', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Places]')
			);
		});
		it('should call \'logger.log\' with the user \'email\'', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(userEmail)
			);
		});
		it('should call \'logger.log\' with the user \'lieuPratique\'', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(userLieuPratique)
			);
		});
	}


	// `res.render`

	function itShouldCallResRenderNormally() {
		it('should call \'res.render\' once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call \'res.render\' with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'res.render\' with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('placeManagementCreate.pug');
		});
		const props = [
			'title',
			'hospitals',
			'pendingPlaces',
			'countryRestrictions',
			'canConfigurePlaces',
			'sisterClinicTypes',
			'rdvTypes',
			'automaticClosureDelayValues',
			'canConfigurePatientLimit',
			'phoneNumber',
			'max64RegEx',
			'max256RegEx',
			'gmapsApiKey'
		];
		props.forEach(prop => {
			it(`should call 'res.render' with property '${prop}'`, () => {
				expect(res.render.getCall(0).args[1]).to.have.property(prop).which.exist;
			});
		});
		it('should call \'res.render\' with the according page title', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(req.i18n.__('_PLACEMANAGEMENT_TITLE'));
		});
	}

	function itShouldNotCallResRender() {
		it('should not call \'res.render\'', function () {
			expect(res.render).to.not.be.called;
		});
	}

});
