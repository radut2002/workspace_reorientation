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
const sut = placeManager.resetSchedule;

describe('lib/placeManager.js .resetSchedule()', () => {
	let resultingResult, resultingError, idClinic, documents;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`usually`, () => {
		before((done) => {
			stubDependencies();

			sut(
				idClinic,
				documents,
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
		documents = {
			punctualOpenings: [],
			punctualClosures: [],
			holidays: []
		};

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


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.be.null;
		});
	}
});
