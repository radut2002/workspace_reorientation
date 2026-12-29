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
const Place = mongoose.model('Place');
const Doctor = mongoose.model('Doctor');
const sut = directionService.getPlaceDetails;

// Test constants
const GoogleMapsApiKey = 'google-maps-api-key';


describe('directionService.getPlaceDetails()', () => {

	var address, fields, formatted_address, placeDetailsResponse, error, resultingError, resultingPlaceDetails;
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

			sut(address, fields, (err, result) => {
				resultingError = err;
				resultingPlaceDetails = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.GMAPS_API_KEY = GoogleMapsApiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingKey);
		itDoesNotResultInPlaceDetails();
	});

	describe('when the google maps API Key is empty', () => {

		before(done => {
			stubDependencies();
			process.env.GMAPS_API_KEY = "";

			sut(address, fields, (err, result) => {
				resultingError = err;
				resultingPlaceDetails = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.GMAPS_API_KEY = GoogleMapsApiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingKey);
		itDoesNotResultInPlaceDetails();
	});

	describe('when `utils.httpsGet` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `utils.httpsGet` low level error');
			utils.httpsGet.callsFake((url, callback) => callback(error));

			sut(address, fields, (err, result) => {
				resultingError = err;
				resultingPlaceDetails = result;
				done();
			});

		});

		after(restoreAllStubs);

		itCallsBackWithTheError();
		itDoesNotResultInPlaceDetails();

	});

	describe('usually', () => {

		before(done => {
			stubDependencies();

			sut(address, fields, (err, result) => {
				resultingError = err;
				resultingPlaceDetails = result;
				done();
			});

		});

		after(restoreAllStubs);

		itProperlyInvokesExternalApi();
		itDoesNotResultInAnError();

		it('responds with processed placeDetails', () => {
			expect(resultingPlaceDetails).to.exist;
			expect(resultingPlaceDetails).to.have.property('candidates').of.length(1);
			expect(resultingPlaceDetails.candidates[0]).to.have.property('formatted_address').which.equals(formatted_address);
			expect(resultingPlaceDetails).to.have.property('status').which.equals("OK");

		});
	});

	function stubDependencies() {
		address = "15 Rue Jean Moulin, Cherbourg-en-Cotentin";
		fields = ["formatted_address"];
		formatted_address =  "15 Rue Jean Moulin, 50120 Cherbourg-en-Cotentin, France";
		placeDetailsResponse = {
			"candidates": [
				{
					"formatted_address": formatted_address
				}
			],
			"status": "OK"
		};

		sinon.stub(utils, 'httpsGet')
			.callsFake((url, callback) => callback(null, Buffer.from(JSON.stringify(placeDetailsResponse))));
	}

	function restoreAllStubs() {
		utils.httpsGet.restore();
	}

	// `utils.httpsGet`

	function itDidNotInvokeExternalApi() {
		it('did not invoke external API', () => {
			expect(utils.httpsGet).to.not.have.been.called;
		});
	}

	function itProperlyInvokesExternalApi() {
		it('properly invokes external API', () => {
			expect(utils.httpsGet).to.have.been.calledOnce;

			let url = utils.httpsGet.getCall(0).args[0];

			expect(url).to.contain('input=' + encodeURIComponent(address));
			expect(url).to.contain('inputtype=textquery');
			expect(url).to.contain('fields=' + fields.join(','));
			expect(url).to.contain('key=' + encodeURIComponent(GoogleMapsApiKey));

		});
	}

	// `Error`

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});
	}

	function itResultsInErrorCode(code) {
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	// `Result`

	function itDoesNotResultInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	function itDoesNotResultInPlaceDetails() {
		it('does not result in placeDetails', () => {
			expect(resultingPlaceDetails).not.to.exist;
		});
	}
});
