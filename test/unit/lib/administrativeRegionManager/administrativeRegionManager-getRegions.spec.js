'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Librairies
require('../../../../lib/models/administrativeRegion');
const administrativeRegionManager = require('../../../../lib/administrativeRegionManager');
const mongoose = require('mongoose');
const AdministrativeRegion = mongoose.model('Administrative_region');

// System under test
const sut = administrativeRegionManager.getRegions;

describe('administrativeRegionManager.getRegions', () => {
	let countryCode, select, sort, findRes, error, resultingError, resultingAdministrativeRegions;
	let mockFind;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'AdministrativeRegion.find().lean().exec()' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`some 'AdministrativeRegion.find' error`);
			mockFind.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			AdministrativeRegion.find.returns(mockFind);

			sut(countryCode, select, sort,(err, result) => {
					resultingError = err;
					resultingAdministrativeRegions = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `AdministrativeRegion.find`
		itShouldCallAdministrativeRegionFindNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingAdministrativeRegions`
		itShouldNotResultWithAdministrativeRegions();
	});

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(countryCode, select, sort,(err, result) => {
					resultingError = err;
					resultingAdministrativeRegions = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `AdministrativeRegion.find`
		itShouldCallAdministrativeRegionFindNormally();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingAdministrativeRegion`
		itShouldResultWithAdministrativeRegion();
	});

	function stubDependencies() {
		countryCode = 'FR';
		select = {};
		sort = {};
		findRes = [];
		mockFind = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findRes);
					}
				}
			},
			select: function(obj) {
				return {};
			},
			sort: function(obj) {
				return {};
			}
		}

		sinon.stub(AdministrativeRegion, 'find').returns(mockFind);
	}

	function restoresAllStubs() {
		AdministrativeRegion.find.restore();
	}

	// `AdministrativeRegion.find`

	function itShouldCallAdministrativeRegionFindNormally() {
		it(`should call 'AdministrativeRegion.find' once`, () => {
			expect(AdministrativeRegion.find).to.have.been.calledOnce;
		});
		it(`should call 'AdministrativeRegion.find' with 1 arg`, () => {
			expect(AdministrativeRegion.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'AdministrativeRegion.find' with matching args type`, () => {
			expect(AdministrativeRegion.find).to.have.been.calledWith(
				sinon.match.object
			);
		});
	}

	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	// `resultingAdministrativeRegion`

	function itShouldNotResultWithAdministrativeRegions() {
		it(`should not result with a AdministrativeRegion`, () => {
			expect(resultingAdministrativeRegions).to.not.exist;
		});
	}

	function itShouldResultWithAdministrativeRegion() {
		it(`should result with a AdministrativeRegion`, () => {
			expect(resultingAdministrativeRegions).to.exist;
		});
	}
});