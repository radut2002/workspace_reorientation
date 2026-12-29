'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Libraries
const Sector = require('mongoose').model('Sector');

// System under test
const sut = require('../../../../lib/sectorManager').getNextSectorId;

describe('lib/sectorManager.js .getNextSectorId()', () => {
	let resultingError, resultingResult, mockFindOne, err, lastSector, expectedResult;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'sector.findOne' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'sector.findOne' error`);
			mockFindOne = {
				sort: function (sort) {
					return this;
				},
				exec: (callback) => callback(err)
			}
			Sector.findOne.returns(mockFindOne);

			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindOneNormally();

		// Error
		itResultsInErrorMessage(`some 'sector.findOne' error`);
	});

	describe(`normally`, () => {
		before(done => {
			stubDependencies();

			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindOneNormally();

		//should result in sectorId + 1 as Integer
		itResultsInSectorIdOfTypeNumber();
		itResultsInSectorIdIncrementedByOne();
	});

	describe(`normally, case of first id assign`, () => {
		before(done => {
			stubDependencies();
			lastSector = null;
			expectedResult = 1;
			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldCallSectorFindOneNormally();

		//should result in sectorId + 1 as Integer
		itResultsInSectorIdOfTypeNumber();
		itResultsInSectorIdIncrementedByOne();
	});

	function stubDependencies() {
		lastSector = {sectorId: 8};
		expectedResult = 9;

		mockFindOne = {
			sort: function (sort) {
				return this;
			},
			exec: (callback) => callback(null, lastSector)
		}
		sinon.stub(Sector, 'findOne').returns(mockFindOne);
	}

	function restoresAllStubs() {
		Sector.findOne.restore();
	}


	function itShouldCallSectorFindOneNormally () {
		it(`should call 'Sector.findOne' once`, () => {
			expect(Sector.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Sector.findOne' with no arguments`, () => {
			expect(Sector.findOne.getCall(0).args).to.have.lengthOf(0);
		});

	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInSectorIdOfTypeNumber() {
		it(`results in a sectorId of type 'number'`, () => {
			expect(resultingResult).to.be.a('number');
		});
	}

	function itResultsInSectorIdIncrementedByOne() {
		it(`results in a sectorId incrementedByOne`, () => {
			expect(resultingResult).to.eq(expectedResult);
		});
	}
});