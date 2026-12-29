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
const sut = placeManager.getPendingPlaces;

const PLACE_AGGREGATE_RESULT = [
	{ placeId: '01', sisterClinics: [], placesHierarchy: [{ sisterClinics: ['03'], placeId: '02' }, { sisterClinics: ['02'], placeId: '03' }] }
];
const PLACE_EXPECTED_AGGREGATE_RESULT = ['01', '02', '03', '02', '03'];

describe('lib/placeManager.js .getPendingPlaces()', () => {
	let resultingPlaces, resultingError, placeId, mockAggregate = {}, mockFind = {};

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
		describe(`when placeID is other than '00'`, () => {
			before((done) => {
				stubDependencies();

				placeId = '99';

				sut(
					placeId,
					{},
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
			itShouldCallPlaceFindOnceNormally();

			// `resultingPlaces`
			itShouldResultWithPlaces();

			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`when placeID is other than '00' - without any select argument`, () => {
			before((done) => {
				stubDependencies();

				placeId = '99';

				sut(
					placeId,
					null,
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
			itShouldCallPlaceFindOnceNormally();

			// `resultingPlaces`
			itShouldResultWithPlaces();

			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`when placeID is '00' - without a null select`, () => {
			before((done) => {
				stubDependencies();

				placeId = '00';

				sut(
					placeId,
					null,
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
			itShouldCallPlaceFindTwiceNormally();

			// `resultingPlaces`
			itShouldResultWithPlaces();

			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`when placeID is '00' - with a select object`, () => {
			before((done) => {
				stubDependencies();

				placeId = '00';

				sut(
					placeId,
					{},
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
			itShouldCallPlaceFindTwiceNormally();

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
			select: (sel) => { return { exec: (callback) => callback(null, []) } },
			lean: () => { return { exec: (callback) => callback(null, []) } }
		};
		sinon.stub(Place, 'aggregate').returns(mockAggregate);
		sinon.stub(Place, 'find').returns(mockFind);
	}

	function restoresAllStubs() {
		Place.aggregate.restore();
		Place.find.restore();
	}


	// `Place.find`

	function itShouldCallPlaceFindOnceNormally() {
		it(`should call 'Place.find' once`, () => {
			expect(Place.find).to.have.been.calledOnce;
		});
		it(`should call 'Place.find' with 1 argument`, () => {
			expect(Place.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.find' with matching type argument`, () => {
			expect(Place.find).to.have.been.calledWith(sinon.match.object);
		});
		it(`should call 'Place.find' with the result of the 'Place.aggregate' call`, () => {
			expect(Place.find.getCall(0).args[0])
				.to.have.property('placeId')
				.which.has.property('$in')
				.which.includes.members(PLACE_EXPECTED_AGGREGATE_RESULT);
		});
	}

	function itShouldCallPlaceFindTwiceNormally() {
		it(`should call 'Place.find' twice`, () => {
			expect(Place.find).to.have.been.calledTwice;
		});
		it(`should call 'Place.find' with 1 argument on first call`, () => {
			expect(Place.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.find' with 1 argument on second call`, () => {
			expect(Place.find.getCall(1).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.find' with matching type argument`, () => {
			expect(Place.find).to.have.been.calledWith(sinon.match.object);
		});
		it(`should call the second 'Place.find' with the result of the first 'Place.find'`, () => {
			expect(Place.find.getCall(1).args[0])
				.to.have.property('placeId')
				.which.has.property('$in')
				.which.deep.equals([]);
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
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.be.null;
		});
	}
});
