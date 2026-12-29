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
const sut = placeManager.isPlaceActive;

describe('lib/placeManager.js .isPlaceActive()', () => {
	let resultingResult, resultingError, placeId, dateToRemove, error, placeFindRes;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	describe(`when 'Place.findOne' returns an error`, () => {
		before((done) => {
			stubDependencies();
			
			placeId = '99';

			error = new Error('some error');
			Place.findOne.callsFake((match, callback) => callback(error, null));

			sut(
				placeId,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`usually`, () => {
		describe(`when having a place ID of '00'`, () => {
			before((done) => {
				stubDependencies();

				placeId = '00';

				sut(
					placeId,
					(err, result) => {
						resultingError = err,
							resultingResult = result;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `Place.updateOne`
			itShouldNotCallPlaceFindOne();

			// `resultingResult`
			itShouldResultWithSomething(true);

			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`when having a place ID other then '00'`, () => {
			before((done) => {
				stubDependencies();

				placeId = '99';

				sut(
					placeId,
					(err, result) => {
						resultingError = err,
							resultingResult = result;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `Place.updateOne`
			itShouldCallPlaceFindOneNormally();

			// `resultingResult`
			itShouldResultWithSomething(true);

			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	function stubDependencies() {
		placeId = '00';
		dateToRemove = [];
		placeFindRes = { placeId: '99' };

		sinon.stub(Place, 'findOne').callsFake((match, callback) => callback(null, placeFindRes));
	}

	function restoresAllStubs() {
		Place.findOne.restore();
	}


	// `Place.findOne`

	function itShouldNotCallPlaceFindOne() {
		it(`should not call 'Place.findOne'`, () => {
			expect(Place.findOne).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceFindOneNormally() {
		it(`should call 'Place.findOne' once`, () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.findOne' with 2 argument`, () => {
			expect(Place.findOne.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Place.findOne' with matching type argument`, () => {
			expect(Place.findOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `resultingResult`

	function itShouldResultWithSomething(expectedOutput) {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
		it(`should result with '${expectedOutput}'`, () => {
			expect(resultingResult).to.equal(expectedOutput);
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
