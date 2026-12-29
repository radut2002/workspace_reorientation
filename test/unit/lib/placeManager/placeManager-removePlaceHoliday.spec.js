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
const sut = placeManager.removePlaceHoliday;

describe('lib/placeManager.js .removePlaceHoliday()', () => {
	let resultingResult, resultingError, idClinic, dateToRemove, error;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'Place.updateOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.updateOne.callsFake((match, update, callback) => callback(error, null));

			sut(
				idClinic,
				dateToRemove,
				{},
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneNormally();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`usually`, () => {
		before((done) => {
			stubDependencies();

			sut(
				idClinic,
				dateToRemove,
				{},
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneNormally();

		// `resultingResult`
		itShouldResultWithSomething();

		// `resultingError`
		itShouldNotResultWithError();
	});

	function stubDependencies() {
		idClinic = '00';
		dateToRemove = [];

		sinon.stub(Place, 'updateOne').callsFake((match, update, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		Place.updateOne.restore();
	}


	// `Place.updateOne`

	function itShouldNotCallPlaceUpdateOne() {
		it(`should not call 'Place.updateOne'`, () => {
			expect(Place.updateOne).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceUpdateOneNormally() {
		it(`should call 'Place.updateOne' once`, () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.updateOne' with 3 argument`, () => {
			expect(Place.updateOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'Place.updateOne' with matching type argument`, () => {
			expect(Place.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `resultingResult`

	function itShouldResultWithSomething() {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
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
