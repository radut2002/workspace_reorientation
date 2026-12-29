'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librairies
const utils = require('../../../../lib/utils');
const exportsRoutes = require('../../../../routes/exports');
const placeManager = require('../../../../lib/placeManager');
const regionManager = require('../../../../lib/administrativeRegionManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').placeManagement;

describe('routes/pages.js .placeManagement()', () => {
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
	let requestOptions, sessionUserLieuPratique, placesRes, userRole, allPlacesRes, usersRes, userEmail;

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getAllPlaces`
		itShouldCallPlaceManagerGetAllPlacesNormally();

		// `regionManager.getRegions`
		itShouldCallRegionManagerGetRegionsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldCallResRenderNormally();
	});

	describe(`when 'placeManager.getAllPlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some random error');
			placeManager.getAllPlaces.callsFake((lieuPratique, b, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getAllPlaces`
		itShouldCallPlaceManagerGetAllPlacesNormally();

		// `regionManager.getRegions`
		itShouldNotCallRegionManagerGetRegions();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	function stubDependencies() {
		sessionUserLieuPratique = 'aa';
		userRole = roleTypes.ADMIN;
		userEmail = 'b@c.d';

		requestOptions = {
			params: {},
			user: {
				role: userRole,
				lieuPratique: sessionUserLieuPratique,
				email: userEmail
			}
		};

		allPlacesRes = [
			{
				name: 'Place 1'
			},
			{
				name: 'Place 2'
			}
		];

		sinon.stub(placeManager, 'getAllPlaces').callsFake((lieuPratique, b, callback) => callback(null, allPlacesRes));
		sinon.stub(regionManager, 'getRegions').callsFake((countryCode, select, sort, callback) => callback(null, allPlacesRes));
		sinon.stub(utils, 'canConfigurePlaces').returns(true);
		sinon.stub(exportsRoutes, 'canProducePdf').returns(true);
	}

	function restoreDependencies() {
		placeManager.getAllPlaces.restore();
		regionManager.getRegions.restore();
		utils.canConfigurePlaces.restore();
		exportsRoutes.canProducePdf.restore();
	}


	// `placeManager.getAllPlaces`

	function itShouldNotCallPlaceManagerGetAllPlaces() {
		it('should not call \'placeManager.getAllPlaces\'', () => {
			expect(placeManager.getAllPlaces).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetAllPlacesNormally() {
		it(`should call 'placeManager.getAllPlaces' once`, () => {
			expect(placeManager.getAllPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getAllPlaces' with 3 arguments`, () => {
			expect(placeManager.getAllPlaces.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.getAllPlaces' with matching type arguments`, () => {
			expect(placeManager.getAllPlaces).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}

	// `regionManager.getRegions

	function itShouldNotCallRegionManagerGetRegions() {
		it(`should not call 'placeManager.getRegions'`, () => {
			expect(regionManager.getRegions).not.to.have.been.called;
		});
	}

	function itShouldCallRegionManagerGetRegionsNormally() {
		it(`should call 'placeManager.getRegions' once`, () => {
			expect(regionManager.getRegions).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRegions' with 3 arguments`, () => {
			expect(regionManager.getRegions.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getRegions' with matching type arguments`, () => {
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

	// `next`

	function itShouldNotCallNext() {
		it('should not call \'next\'', () => {
			expect(next).to.not.have.been.called
		});
	}

	function itShouldCallNextWithError() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call \'next\' with the error', function () {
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
		it('should call \'logger.log\' with \'error\' level', () => {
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
				sinon.match(sessionUserLieuPratique)
			);
		});
	}

	function itShouldNotCallLoggerLog() {
		it('should not call \'logger.log\'', () => {
			expect(logger.log).to.not.have.been.called;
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
			expect(res.render.getCall(0).args[0]).to.deep.equal('placeManagement.pug');
		});
		const props = ['title', 'allPlaces', 'canProducePdf', 'canConfigurePlaces', 'sisterClinicTypes', 'rdvTypes', 'automaticClosureDelayValues'];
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
