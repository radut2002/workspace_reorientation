'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
require('../../../../lib/db');
const directionService = require('../../../../lib/directionService');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const utils = require('../../../../lib/utils');
const mongoose = require('mongoose');
const Direction = mongoose.model('Direction');
const StaticMap = mongoose.model('Static_map');
const Place = mongoose.model('Place');
const sut = directionService.getStaticMap;

// Test constants
const fromPlaceId = 'from-place-id';
const fromFormattedAddress = fromPlaceId + ' formatted address, H1H 1H1';
const toPlaceId = 'to-place-id';
const toFormattedAddress = toPlaceId + ' formatted address, H1H 1H1';
const destinationType = 'place';
const language = 'locale';
const GoogleMapsApiKey = 'google-maps-api-key';

describe('directionService.getStaticMap()', () => {

	var staticMapResponse, error, resultingError, resultingStaticMap;

	var originalGoogleApiKey;

	before(() => {

		originalGoogleApiKey = process.env.GMAPS_API_KEY;
		process.env.GMAPS_API_KEY = GoogleMapsApiKey;

		loggerHelper.stub();

	});

	after(() => {

		if (originalGoogleApiKey === undefined) {
			delete process.env.GMAPS_API_KEY;
		} else {
			process.env.GMAPS_API_KEY = originalGoogleApiKey;
		}

		loggerHelper.restore();

	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when the google maps API Key is undefined', () => {

		before(done => {
			stubDependencies();
			delete process.env.GMAPS_API_KEY;

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.GMAPS_API_KEY = GoogleMapsApiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingKey);
		itDoesNotResultInStaticMap();
	});

	describe('when the google maps API Key is empty', () => {

		before(done => {
			stubDependencies();
			process.env.GMAPS_API_KEY = "";

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.GMAPS_API_KEY = GoogleMapsApiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingKey);
		itDoesNotResultInStaticMap();
	});

	describe('when `StaticMap.findOne` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `Direction.findOne` low level error');
			StaticMap.findOne.callsFake((m, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itCallsBackWithTheError();
		itDoesNotResultInStaticMap();

	});

	describe('when `utils.httpsGet` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `utils.httpsGet` low level error');
			utils.httpsGet.callsFake((url, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInStaticMap();
	});

	describe('when `StaticMap.create` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `StaticMap.create` low level error');
			StaticMap.create.callsFake((document, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInStaticMap();

	});

	describe('usually (on cache miss)', () => {

		var testStart;

		before(done => {

			testStart = new Date();

			loggerHelper.reset();
			stubDependencies();

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itProperlyInvokesExternalApi();
		itDoesNotResultInAnError();

		it('saves the static map to the database', () => {
			expect(StaticMap.create).to.have.been.calledOnceWith(resultingStaticMap, sinon.match.func);
		});

		it('responds with processed static map', () => {
			expect(resultingStaticMap).to.exist;

			expect(resultingStaticMap).to.have.property('timestamp')
				.at.least(testStart).and.most(new Date());

			expect(resultingStaticMap).to.have.property('sourceId', fromPlaceId);
			expect(resultingStaticMap).to.have.property('destinationId', toPlaceId);
			expect(resultingStaticMap).to.have.property('destinationType', destinationType);
			expect(resultingStaticMap).to.have.property('language', language);
			expect(resultingStaticMap).to.have.property('map', staticMapResponse);

		});

	});

	describe('usually (on cache hit)', () => {

		var cachedStaticMap;

		before(done => {

			cachedStaticMap = {
				timestamp: new Date(Date.now() - 6000),
				fromPlaceId: 'some-place-id',
				toPlaceId: 'some-place-id',
				language: 'fr',
				map:  new Buffer('some-map-image-cached')
			};

			loggerHelper.reset();
			stubDependencies();

			StaticMap.findOne.callsFake((m, callback) => callback(null, cachedStaticMap));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingStaticMap = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();

		itDidNotInvokeExternalApi();

		it('did not invoke `StaticMap.create`', () => {
			expect(StaticMap.create).to.not.have.been.called;
		});

		itDoesNotResultInAnError();

		it('responds with cached static map', () => {
			expect(resultingStaticMap).to.equal(cachedStaticMap);
		});

	});

	function stubDependencies() {

		var cachedDirection = {
			timestamp: new Date(Date.now() - 6000),
			fromPlaceId: fromPlaceId,
			fromAddress: fromFormattedAddress,
			toPlaceId: toPlaceId,
			toAddress: toFormattedAddress,
			language: language,
			copyrights: 'copyrights text',
			distance: 5500,
			duration: 12 * 60,
			path: 'an encoded points string'
		};
		sinon.stub(Direction,'findOne').callsFake((m, callback) => callback(null, cachedDirection));
		sinon.stub(StaticMap, 'findOne').callsFake((m, callback) => callback(null, null));
		sinon.stub(StaticMap, 'create').callsFake((docs, callback) => callback(null, docs));

		staticMapResponse = new Buffer('some-map-image');

		sinon.stub(utils, 'httpsGet')
			.callsFake((url, callback) => callback(null, staticMapResponse));
	}

	function restoreAllStubs() {
		Direction.findOne.restore();
		StaticMap.findOne.restore();
		StaticMap.create.restore();
		utils.httpsGet.restore();
	}

	function itDidNotInvokeExternalApi() {
		it('did not invoke external API', () => {
			expect(utils.httpsGet).to.not.have.been.called;
		});
	}

	function itResultsInErrorCode(code) {
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	function itDoesNotResultInStaticMap() {
		it('does not result in static map', () => {
			expect(resultingStaticMap).not.to.exist;
		});
	}

	function itLookedInTheCache() {
		it('looked in the cache', () => {
			expect(StaticMap.findOne).to.have.been.calledOnceWith(
				sinon.match({
					sourceId: fromPlaceId,
					destinationId: toPlaceId,
					destinationType: destinationType,
					language: language
				}),
				sinon.match.func
			);
		});
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});
	}

	function itProperlyInvokesExternalApi() {
		it('properly invokes external API', () => {
			expect(utils.httpsGet).to.have.been.calledOnce;

			let url = utils.httpsGet.getCall(0).args[0];

			expect(url).to.contain('key=' + encodeURIComponent(GoogleMapsApiKey));
			expect(url).to.contain('language=' + encodeURIComponent(language))
		});
	}

	function itDoesNotResultInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}
});
