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
require('../../../../lib/models/ipLocation');
const ipLocationService = require('../../../../lib/ipLocationService');
const mongoose = require('mongoose');
const IpLocation = mongoose.model('IpLocation');
const errorCodes = require('../../../../lib/errorCodes');
const utils = require('../../../../lib/utils');
const sut = ipLocationService.getLocation;

const apiKey = process.env.IPSTACK_API_KEY;

describe('ipLocationService.getLocation()', () => {

	var ip, fields, error, apiError, resultingError, resultingLocation, locationResponse, ipLocationResponse;
	var originalApiKey;

	before(() => {

		originalApiKey = process.env.IPSTACK_API_KEY;
		process.env.IPSTACK_API_KEY = apiKey;

		loggerHelper.stub();

	});

	after(() => {

		if (originalApiKey === undefined) {
			delete process.env.IPSTACK_API_KEY;
		} else {
			process.env.IPSTACK_API_KEY = originalApiKey;
		}

		loggerHelper.restore();

	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when the ip location API Key is undefined', () => {

		before(done => {
			stubDependencies();
			delete process.env.IPSTACK_API_KEY;

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.IPSTACK_API_KEY = apiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorType(errorCodes.MissingKey);
		itDoesNotResultInIpLocation();
	});

	describe('when the ip location API Key is empty', () => {

		before(done => {
			stubDependencies();
			process.env.IPSTACK_API_KEY = "";

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.IPSTACK_API_KEY = apiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorType(errorCodes.MissingKey);
		itDoesNotResultInIpLocation();
	});

	describe('when `IpLocation.findOne` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `IpLocation.findOne` low level error');
			IpLocation.findOne.callsFake((m, callback) => callback(error));

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itCallsBackWithTheError();
		itDoesNotResultInIpLocation();

	});

	describe('when `utils.httpGet` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `utils.httpGet` low level error');
			utils.httpGet.callsFake((url, callback) => callback(error));

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInIpLocation();

	});

	describe('when `IpLocation.create` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `IpLocation.create` low level error');
			IpLocation.create.callsFake((document, callback) => callback(error));

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInIpLocation();

	});

	describe('when `ipStack API` raises an error', () => {

		before(done => {
			stubDependencies();
			error =  {
				code: 999,
				type: "some_error_type",
				info: "some_error_info"
			};
			apiError = {
				success: false,
				error: error
			}

				utils.httpGet.callsFake((url, callback) => callback(null, Buffer.from(JSON.stringify(apiError))));

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInIpLocation();

	});

	describe('usually (on cache miss)', () => {

		var testStart;

		before(done => {

			testStart = new Date();

			loggerHelper.reset();
			stubDependencies();

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itProperlyInvokesExternalApi();
		itDoesNotResultInAnError();
		itDoesResultInResultingIpLocation();

		it('saves the static map to the database', () => {
			expect(IpLocation.create).to.have.been.calledOnce;
		});

		it('responds with processed static map', () => {
			expect(resultingLocation).to.exist;
			expect(resultingLocation).to.have.property('continent_code');
			expect(resultingLocation).to.have.property('country_code');
			expect(resultingLocation).to.have.property('region_code');

		});

	});

	describe('usually (on cache hit)', () => {

		var cachedIpLocation;

		before(done => {

			cachedIpLocation = {
				ipAddress: ip,
				continent_code: locationResponse.continent_code,
				country_code: locationResponse.country_code,
				region_code: locationResponse.region_code
			};

			loggerHelper.reset();
			stubDependencies();

			IpLocation.findOne.callsFake((m, callback) => callback(null, cachedIpLocation));

			sut(ip, fields, (err, result) => {
				resultingError = err;
				resultingLocation = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDoesNotResultInAnError();
		itDoesResultInResultingIpLocation();

		it('did not invoke `IpLocation.create`', () => {
			expect(IpLocation.create).to.not.have.been.called;
		});

		it('responds with cached IpLocation', () => {
			expect(resultingLocation).to.equal(cachedIpLocation);
		});

	});

	function stubDependencies() {
		ip = "134.201.250.155";
		fields = [];
		locationResponse = {
			"ip": ip,
			"type": "ipv4",
			"continent_code": "NA",
			"continent_name": "North America",
			"country_code": "US",
			"country_name": "United States",
			"region_code": "CA",
			"region_name": "California"
		};

		sinon.stub(IpLocation, 'findOne').callsFake((m, callback) => callback(null, null));
		sinon.stub(IpLocation, 'create').callsFake((docs, callback) => callback(null, docs));

		ipLocationResponse = new Buffer.from(JSON.stringify(locationResponse));

		sinon.stub(utils, 'httpGet')
			.callsFake((url, callback) => callback(null, ipLocationResponse));
	}

	function restoreAllStubs() {
		IpLocation.findOne.restore();
		IpLocation.create.restore();
		utils.httpGet.restore();
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.deep.equal(error);
		});
	}

	function itDidNotInvokeExternalApi() {
		it('did not invoke external API', () => {
			expect(utils.httpGet).to.not.have.been.called;
		});
	}

	function itResultsInErrorType(type) {
		it(`results in "${ type }" error type`, () => {
			expect(resultingError).to.have.property('type').which.contains(type);
		});
	}

	function itDoesNotResultInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	function itDoesResultInResultingIpLocation() {
		it('does result in a resultingLocation', () => {
			expect(resultingLocation).to.exist;
		});
	}

	function itDoesNotResultInIpLocation() {
		it('does not result in ipLocation', () => {
			expect(resultingLocation).not.to.exist;
		});
	}

	function itLookedInTheCache() {
		it('looked in the cache', () => {
			expect(IpLocation.findOne).to.have.been.calledOnceWith(
				sinon.match({
					ipAddress: ip
				}),
				sinon.match.func
			);
		});
	}

	function itProperlyInvokesExternalApi() {
		it('properly invokes external API', () => {
			expect(utils.httpGet).to.have.been.calledOnce;

			let url = utils.httpGet.getCall(0).args[0];

			expect(url).to.contain('access_key=' + encodeURIComponent(originalApiKey));
			expect(url).to.contain(ip);
		});
	}

});
