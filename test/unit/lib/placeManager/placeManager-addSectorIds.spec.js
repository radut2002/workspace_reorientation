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
require('../../../../lib/db');
const Place = require('mongoose').model('Place');
const placeManager = require('../../../../lib/placeManager')

// System under test
const sut = placeManager.addSectorIds;

describe('lib/placeManager.js .addSectorIds()', () => {
	let resultingResult, resultingError, placeId, sectorId, sectorIds, error, placeResult;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'Place.findOneAndUpdate' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.findOneAndUpdate.callsFake((match, update, options, callback) => callback(error, null));

			sut(
				placeId,
				sectorId,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOneAndUpdate`
		itShouldCallPlaceFindOneAndUpdateNormally();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`usually with a single sectorId`, () => {

		before((done) => {
			stubDependencies();

			sut(
				placeId,
				sectorId,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceFindOneAndUpdateNormally();

		// `resultingResult`
		itShouldResultWithExpectedResult();

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually with multiple sectorIds`, () => {

		before((done) => {
			stubDependencies();

			sectorIds = [1,2,3];
			placeResult.sectorIds = sectorIds;

			sut(
				placeId,
				sectorIds,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceFindOneAndUpdateNormally();

		// `resultingResult`
		itShouldResultWithExpectedResult();

		// `resultingError`
		itShouldNotResultWithError();
	});

	function stubDependencies() {
		placeId = '99';
		sectorId = 2;
		placeResult = { placeId: placeId, sectorIds: [sectorId] };

		sinon.stub(Place, 'findOneAndUpdate').callsFake((match, update, options, callback) => callback(null, placeResult));
	}

	function restoresAllStubs() {
		Place.findOneAndUpdate.restore();
	}

	// `Place.findOneAndUpdate`

	function itShouldCallPlaceFindOneAndUpdateNormally() {
		it(`should call 'Place.findOneAndUpdate' once`, () => {
			expect(Place.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should call 'Place.findOneAndUpdate' with 4 argument`, () => {
			expect(Place.findOneAndUpdate.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'Place.findOneAndUpdate' with matching type argument`, () => {
			expect(Place.findOneAndUpdate).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// `resultingResult`

	function itShouldResultWithExpectedResult() {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
		it(`should result with expectedResult`, () => {
			expect(resultingResult).to.deep.equal(placeResult);
		});
	}

	function itShouldNotResultWithResult() {
		it(`should not result with something`, () => {
			expect(resultingResult).to.be.null;
		});
	}

	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldResultWithError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with an error type`, () => {
			expect(resultingError).to.be.an('Error');
		});
	}
});