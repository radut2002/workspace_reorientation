'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const utils = require('../../../../lib/utils');
const placeManager = require('../../../../lib/placeManager');
const ipLocationService = require('../../../../lib/ipLocationService');
const administrativeRegionManager = require('../../../../lib/administrativeRegionManager');
const placeTypes = require('../../../../lib/placeTypes');
const sut = require('../../../../routes/pages').auth;

describe('routes/pages.js .auth()', () => {
	//region test setup
	var originalRecaptchaKey, originalIpStackKey;
	before(() => {
		originalRecaptchaKey = process.env.RECAPTCHA_SITE_KEY;
		originalIpStackKey = process.env.IPSTACK_API_KEY;
		process.env.RECAPTCHA_SITE_KEY = 'test_recaptcha_key';
		process.env.IPSTACK_API_KEY = 'IPSTACK_API_KEY';
		loggerHelper.stub();
	});

	after(() => {
		if (originalRecaptchaKey === undefined) {
			delete process.env.RECAPTCHA_SITE_KEY;
		} else {
			process.env.RECAPTCHA_SITE_KEY = originalRecaptchaKey;

		}
		if (originalIpStackKey === undefined) {
			delete process.env.IPSTACK_API_KEY;
		} else {
			process.env.IPSTACK_API_KEY = originalIpStackKey;
		}
		loggerHelper.restore();
	});
	//endregion

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let clinic, hospital, ipLocation, regions, currentRegion;
	const csrfToken = 'CSRF-TOKEN';
	let stub, req, res, next, error, requestOptions;

	//region failed request
	describe(`when 'ipLocationService.getLocation' raises an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();
			currentRegion = null;
			// Arrange
			error = new Error('some error');
			ipLocationService.getLocation.callsFake((ip, fields, callback) => callback(error));
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `ipLocationService.getLocation`
		itShouldCallIpLocationServiceGetLocationNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `administrativeRegionManager.getRegions`
		itShouldCallAdministrativeRegionManagerGetRegionsNormally();

		itShouldNotCallNext();

		itShouldCallResRenderNormally();

	});

	describe(`when 'administrativeRegionManager.getRegions' raises an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();
			regions = [];
			// Arrange
			error = new Error('some error');
			administrativeRegionManager.getRegions.callsFake((countryCode, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `ipLocationService.getLocation`
		itShouldCallIpLocationServiceGetLocationNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `administrativeRegionManager.getRegions`
		itShouldCallAdministrativeRegionManagerGetRegionsNormally();

		itShouldNotCallNext();

		itShouldCallResRenderNormally();

	});

	describe(`when 'placeManager.getRegistrablePlaces' raises an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();
			// Arrange
			error = new Error('some error');
			placeManager.getRegistrablePlaces.callsFake(callback => callback(error));
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `ipLocationService.getLocation`
		itShouldCallIpLocationServiceGetLocationNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `administrativeRegionManager.getRegions`
		itShouldCallAdministrativeRegionManagerGetRegionsNormally();

		itShouldCallNextWithError();

		itShouldNotCallResRender();

	});


	//endregion

	//region successfull request
	describe('usually', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `ipLocationService.getLocation`
		itShouldCallIpLocationServiceGetLocationNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `administrativeRegionManager.getRegions`
		itShouldCallAdministrativeRegionManagerGetRegionsNormally();

		itShouldNotCallNext();

		itShouldCallResRenderNormally();

	});
	//endregion

	function stubDependencies() {
		clinic = { placeId: 'yy', placeType: placeTypes.clinic, name: 'the clinic' };
		hospital = { placeId: 'xx', placeType: placeTypes.hospital, name: 'the hospital' };
		requestOptions = {
			csrfToken: csrfToken
		};

		ipLocation = {
			continent_code:'EU',
			country_code:'FR',
			region_code:'GES'
		};

		currentRegion = {
				continentCode: ipLocation.continent_code,
				countryCode: ipLocation.country_code,
				regionCode: ipLocation.region_code
			};

		regions = [
			{countryCode:'FR', countryName:'France', regionCode:'GES', regionName:'Grand Est'},
			{countryCode:'FR', countryName:'France', regionCode:'NOR', regionName:'Normandie'}
		];

		sinon.stub(ipLocationService, 'getLocation').callsFake((ip, fields, callback) => callback(null, ipLocation));
		sinon.stub(administrativeRegionManager, 'getRegions').callsFake((countryCode, select, sort, callback) => callback(null, regions));
		sinon.stub(placeManager,'getRegistrablePlaces').callsFake((callback) => callback(null, [].concat(clinic, hospital)));
	}

	function restoresAllStubs() {
		ipLocationService.getLocation.restore();
		administrativeRegionManager.getRegions.restore();
		placeManager.getRegistrablePlaces.restore();
	}

	// `ipLocationService.getLocation`

	function itShouldCallIpLocationServiceGetLocationNormally() {
		it(`should call 'ipLocationService.getLocation' once`, () => {
			expect(ipLocationService.getLocation).to.have.been.calledOnce;
		});
		it(`should call 'ipLocationService.getLocation' with 3 params`, () => {
			expect(ipLocationService.getLocation.getCall(0).args).to.have.lengthOf(3);
		});
	}

	// `administrativeRegionManager.getRegions`

	function itShouldCallAdministrativeRegionManagerGetRegionsNormally() {
		it(`should call 'administrativeRegionManager.getRegions' once`, () => {
			expect(administrativeRegionManager.getRegions).to.have.been.calledOnce;
		});
		it(`should call 'administrativeRegionManager.getRegions' with 4 params`, () => {
			expect(administrativeRegionManager.getRegions.getCall(0).args).to.have.lengthOf(4);
		});
	}

	// `placeManager.getRegistrablePlaces`

	function itShouldCallPlaceManagerGetRegistrablePlacesNormally() {
		it(`should call 'placeManager.getRegistrablePlaces' once`, () => {
			expect(placeManager.getRegistrablePlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRegistrablePlaces' with 1 params`, () => {
			expect(placeManager.getRegistrablePlaces.getCall(0).args).to.have.lengthOf(1);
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
		it('should call \'next\' with the error', () => {
			expect(next.getCall(0).args[0]).to.deep.equal(error);
		});
	}

	// `res.render`

	function itShouldCallResRenderNormally() {
		it('renders « auth.pug »', function () {
			expect(res.render).to.be.calledWith('auth.pug');
		});

		it('renders with currentRegion', () => {
			expect(res.render.getCall(0).args[1])
				.to.have.ownProperty('currentRegion').which.deep.equal(currentRegion);
		});

		it('renders with regions', () => {
			expect(res.render.getCall(0).args[1])
				.to.have.ownProperty('regions').which.deep.equal(regions);
		});

		it('renders with clinics', () => {
			expect(res.render.getCall(0).args[1])
				.to.have.ownProperty('places')
				.which.has.ownProperty('clinics').an('Array').of.length(1).which.contains(clinic);
		});

		it('renders with hospitals', () => {
			expect(res.render.getCall(0).args[1])
				.to.have.ownProperty('places')
				.which.has.ownProperty('hospitals').an('Array').of.length(1).which.contains(hospital);
		});

		it('renders with reCAPTCHA site key', () => {
			expect(res.render.getCall(0).args[1])
				.to.have.ownProperty('captchaSiteKey', process.env.RECAPTCHA_SITE_KEY);
		});

		it('renders with email validation regex', () => {
			expect(res.render.getCall(0).args[1])
				.to.have.ownProperty('emailRegEx', utils.emailRegEx);
		});
	}

	function itShouldNotCallResRender() {
		it('should not call \'res.render\'', function () {
			expect(res.render).to.not.be.called;
		});
	}
});
