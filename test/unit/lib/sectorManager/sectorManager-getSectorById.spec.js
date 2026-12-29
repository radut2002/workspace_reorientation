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

// Librairies
const sectorManager = require('../../../../lib/sectorManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

const mongoose = require('mongoose');
const Sector = mongoose.model('Sector');

// System under test
require('../../../../lib/db');
const sut = sectorManager.getSectorById;

describe('sectorManager.getSectorById()', () => {
	let sectorId, select, findOneRes, error, resultingError, resultingSector;
	let mockFindOne;


	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'Sector.findOne().lean().exec()' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`some 'Sector.findOne' error`);
			mockFindOne.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			Sector.findOne.returns(mockFindOne);

			sut(sectorId, select, i18n,(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindOneNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingSector`
		itShouldNotResultWithSector();
	});

	describe(`when 'Sector.findOne().lean().exec()' returns an empty result`, () => {
		before(done => {
			stubDependencies();

			mockFindOne.lean = function() {
				return {
					exec: function(callback) {
						callback(null, null);
					}
				}
			}
			Sector.findOne.returns(mockFindOne);

			sut(sectorId, select, i18n,(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindOneNormally();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingSector`
		itShouldNotResultWithSector();
	});

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(sectorId, select, i18n,(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindOneNormally();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithSector();
	});

	function stubDependencies() {
		select = { };
		sectorId = 1;
		findOneRes = {

		};
		mockFindOne = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findOneRes);
					}
				}
			},
			select: function(obj) {
				return {};
			}
		}

		sinon.stub(Sector, 'findOne').returns(mockFindOne);
	}

	function restoresAllStubs() {
		Sector.findOne.restore();
	}


	// `Sector.findOne`

	function itShouldCallSectorFindOneNormally() {
		it(`should call 'Sector.findOne' once`, () => {
			expect(Sector.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Sector.findOne' with 1 arg`, () => {
			expect(Sector.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Sector.findOne' with matching args type`, () => {
			expect(Sector.findOne).to.have.been.calledWith(
				sinon.match.object
			);
		});
		it(`should call 'Sector.findOne' with the place's id`, () => {
			expect(Sector.findOne.getCall(0).args[0]).to.have.property('sectorId').which.deep.equals(sectorId);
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

	function itShouldResultWithReorError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type Reorientation`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
		});
		it(`should result with error code '${errorCodes.NoSuchSector}'`, () => {
			expect(resultingError.code).to.deep.equal(errorCodes.NoSuchSector);
		});
		it(`should result with error message including the sector's ID`, () => {
			expect(resultingError.message).to.include(sectorId);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	// `resultingSector`

	function itShouldNotResultWithSector() {
		it(`should not result with a sector`, () => {
			expect(resultingSector).to.not.exist;
		});
	}

	function itShouldResultWithSector() {
		it(`should result with a sector`, () => {
			expect(resultingSector).to.exist;
		});
	}

});