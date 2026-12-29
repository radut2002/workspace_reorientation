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
const sut = placeManager.usesExternalSystems;

describe('lib/placeManager.js .usesExternalSystems()', () => {
	let resultingResult, resultingError, hospitalIds, placeFindResult, error;

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	describe(`when 'Place.find' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.find.callsFake((match, callback) => callback(error, null));

			sut(
				hospitalIds,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

    describe(`usualy- all places are using external systems`, () => {
		before((done) => {
			stubDependencies();

            placeFindResult = [{useExternalSystems: true}, {useExternalSystems: true}]
			Place.find.callsFake((match, callback) => callback(null, placeFindResult));

			sut(
				hospitalIds,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally();

		// `resultingResult`
        itShouldResultWith(true)

		// `resultingError`
        itShouldNotResultWithError();
	});

    describe(`usualy- some places are using external systems`, () => {
		before((done) => {
			stubDependencies();

			sut(
				hospitalIds,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally();

		// `resultingResult`
        itShouldResultWith(true);

		// `resultingError`
        itShouldNotResultWithError();
	});

    describe(`usualy- no places are using external systems`, () => {
		before((done) => {
			stubDependencies();

            placeFindResult = [{useExternalSystems: false}, {useExternalSystems: false}]
			Place.find.callsFake((match, callback) => callback(null, placeFindResult));

			sut(
				hospitalIds,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally();

		// `resultingResult`
        itShouldResultWith(false)

		// `resultingError`
        itShouldNotResultWithError();
	});

	function stubDependencies() {
		hospitalIds = ['01', '02'];
        placeFindResult = [{useExternalSystems: true}, {useExternalSystems: false}]
		sinon.stub(Place, 'find').callsFake((match, callback) => callback(null, placeFindResult));
	}

	function restoresAllStubs() {
		Place.find.restore();
	}


	// `Place.find`

	function itShouldCallPlaceFindNormally() {
		it(`should call 'Place.find' once`, () => {
			expect(Place.find).to.have.been.calledOnce;
		});
		it(`should call 'Place.find' with 2 argument`, () => {
			expect(Place.find.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Place.find' with matching type argument`, () => {
			expect(Place.find).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
            );
		});
	}


	// `resultingResult`

	function itShouldResultWith(expectedOutput) {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
        it(`should result with ${expectedOutput}`, () => {
			expect(resultingResult).to.equal(expectedOutput);
		});
	}
    

	function itShouldNotResultWithResult() {
		it(`should not result with something`, () => {
			expect(resultingResult).to.not.exist;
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
