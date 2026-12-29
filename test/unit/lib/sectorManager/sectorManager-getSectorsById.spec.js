'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Librairies
const sectorManager = require('../../../../lib/sectorManager');
const mongoose = require('mongoose');
const Sector = mongoose.model('Sector');

// System under test
require('../../../../lib/db');
const sut = sectorManager.getSectorsById;

describe('sectorManager.getSectorsById()', () => {
	let sectorIds, select, sort, findRes, error, resultingError, resultingSectors;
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

	describe(`when 'Sector.find().lean().exec()' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`some 'Sector.find' error`);
			mockFind.lean = function () {
				return {
					exec: function (callback) {
						callback(error);
					}
				}
			}
			Sector.find.returns(mockFind);

			sut(sectorIds, select, sort, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			}
			);
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingSectors`
		itShouldNotResultWithSector();
	});

	describe(`usually`, () => {
		describe(`with select and with sort`, () => {
			before(done => {
				stubDependencies();
	
				sut(sectorIds, select, sort, (err, result) => {
					resultingError = err;
					resultingSectors = result;
					done();
				}
				);
			});
	
			after(restoresAllStubs);
	
			// `Sector.find`
			itShouldCallSectorFindNormally();
	
			// `resultingError`
			itShouldNotResultWithError();
	
			// `resultingDoctor`
			itShouldResultWithSector();
		});
		describe(`without select and without sort`, () => {
			before(done => {
				stubDependencies();

				select = null;
				sort = null;
	
				sut(sectorIds, select, sort, (err, result) => {
					resultingError = err;
					resultingSectors = result;
					done();
				}
				);
			});
	
			after(restoresAllStubs);
	
			// `Sector.find`
			itShouldCallSectorFindNormally();
	
			// `resultingError`
			itShouldNotResultWithError();
	
			// `resultingDoctor`
			itShouldResultWithSector();
		});
	});

	function stubDependencies() {
		select = {};
		sort = {};
		sectorIds = [1, 2];
		findRes = {};
		mockFind = {
			lean: function () {
				return {
					exec: function (callback) {
						callback(null, findRes);
					}
				}
			},
			sort: function (sort) {
				return this;
			},
			select: function (obj) {
				return {};
			}
		}

		sinon.stub(Sector, 'find').returns(mockFind);
	}

	function restoresAllStubs() {
		Sector.find.restore();
	}


	// `Sector.findOne`

	function itShouldCallSectorFindNormally() {
		it(`should call 'Sector.find' once`, () => {
			expect(Sector.find).to.have.been.calledOnce;
		});
		it(`should call 'Sector.find' with 1 arg`, () => {
			expect(Sector.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Sector.find' with matching args type`, () => {
			expect(Sector.find).to.have.been.calledWith(
				sinon.match.object
			);
		});
		it(`should call 'Sector.find' with the place's ids`, () => {
			expect(Sector.find.getCall(0).args[0]).to.have.property('sectorId')
				.to.have.property('$in')
				.which.deep.equals(sectorIds);
		});
	}


	// `resultingError`

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	// `resultingSectors`

	function itShouldNotResultWithSector() {
		it(`should not result with a sector`, () => {
			expect(resultingSectors).to.not.exist;
		});
	}

	function itShouldResultWithSector() {
		it(`should result with a sector`, () => {
			expect(resultingSectors).to.exist;
		});
	}
});
