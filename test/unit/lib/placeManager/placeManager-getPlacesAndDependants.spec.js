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
const sut = placeManager.getPlacesAndDependents;

const PLACE_FIND_SELECT_RESULT = [
	{ sisterClinics: [], placeId: '01' },
	{ sisterClinics: ['03'], placeId: '02' },
	{ sisterClinics: ['02'], placeId: '03' }
];
const PLACE_AGGREGATE_RESULT = [
	{ placeId: '01', sisterClinics: [], placesHierarchy: [{ sisterClinics: ['03'], placeId: '02' }, { sisterClinics: ['02'], placeId: '03' }] }
];
const PLACE_EXPECTED_RESULT = ['01', '02', '03','02', '03'];

describe('lib/placeManager.js .getPlacesAndDependents()', () => {
	let resultingPlaces, resultingError, placeId, error, mockAggregate = {}, mockFind = {};

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	describe(`when 'Place.find' results with an error`, () => {
		before((done) => {
			stubDependencies();

			placeId = '00';

			error = new Error('some error');
			mockFind = { select: (sel) => { return { exec: (callback) => callback(error) } } };
			Place.find.returns(mockFind);

			sut(
				placeId,
				(err, result) => {
					resultingError = err,
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.aggregate`
		itShouldNotCallPlaceAggregate();

		// `Place.find`
		itShouldCallPlaceFindNormally();

		// `resultingPlaces`
		itShouldNotResultWithPlaces();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`when 'Place.aggregate' results with an error`, () => {
		before((done) => {
			stubDependencies();

			placeId = '99';

			error = new Error('some error');
			mockAggregate.exec = (callback) => callback(error, null)
			Place.aggregate.returns(mockAggregate);

			sut(
				placeId,
				(err, result) => {
					resultingError = err,
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.aggregate`
		itShouldCallPlaceAggregateNormally();

		// `Place.find`
		itShouldNotCallPlaceFind();

		// `resultingPlaces`
		itShouldNotResultWithPlaces();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`usually`, () => {
		describe(`for placeID being '00'`, () => {
			before((done) => {
				stubDependencies();

				placeId = '00';

				sut(
					placeId,
					(err, result) => {
						resultingError = err,
						resultingPlaces = result;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `Place.aggregate`
			itShouldNotCallPlaceAggregate();

			// `Place.find`
			itShouldCallPlaceFindNormally();

			// `resultingPlaces`
			itShouldResultWithPlaces();

			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`for placeID other than '00'`, () => {
			before((done) => {
				stubDependencies();

				placeId = '99';

				sut(
					placeId,
					(err, result) => {
						resultingError = err,
						resultingPlaces = result;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `Place.aggregate`
			itShouldCallPlaceAggregateNormally();

			// `Place.find`
			itShouldNotCallPlaceFind();

			// `resultingPlaces`
			itShouldResultWithPlaces();

			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	function stubDependencies() {
		placeId = '00';
		
		mockAggregate = {
			exec: (callback) => callback(null, PLACE_AGGREGATE_RESULT)
		};
		mockFind = {
			select: (sel) => { return { exec: (callback) => callback(null, PLACE_FIND_SELECT_RESULT) } },
		};
		sinon.stub(Place, 'aggregate').returns(mockAggregate);
		sinon.stub(Place, 'find').returns(mockFind);
	}

	function restoresAllStubs() {
		Place.aggregate.restore();
		Place.find.restore();
	}


	// `Place.find`

	function itShouldNotCallPlaceFind() {
		it(`should not call 'Place.find'`, () => {
			expect(Place.find).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceFindNormally() {
		it(`should call 'Place.find' once`, () => {
			expect(Place.find).to.have.been.calledOnce;
		});
	}


	// `Place.aggregate`

	function itShouldNotCallPlaceAggregate() {
		it(`should not call 'Place.aggregate'`, () => {
			expect(Place.aggregate).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceAggregateNormally() {
		it(`should call 'Place.aggregate' once`, () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Place.aggregate' with 1 argument`, () => {
			expect(Place.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.aggregate' with matching type argument`, () => {
			expect(Place.aggregate).to.have.been.calledWith(sinon.match.array);
		});
		it(`should call 'Place.aggregate' with 3 stages`, () => {
			expect(Place.aggregate.getCall(0).args[0]).to.have.lengthOf(3);
		});
	}


	// `resultingResult`

	function itShouldResultWithPlaces() {
		it(`should result with something`, () => {
			expect(resultingPlaces).to.exist;
		});
		it(`should result with places`, () => {
			expect(resultingPlaces).to.include.members(PLACE_EXPECTED_RESULT);
		});
	}

	function itShouldNotResultWithPlaces() {
		it(`should result with nothing`, () => {
			expect(resultingPlaces).to.be.null;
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
