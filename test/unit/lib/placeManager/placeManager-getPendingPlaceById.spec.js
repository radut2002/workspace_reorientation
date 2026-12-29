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
const placeManager = require('../../../../lib/placeManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const mongoose = require('mongoose');
const Place = mongoose.model('Place');

// System under test
const sut = placeManager.getPendingPlaceById;

describe('placeManager.getPendingPlaceById()', () => {
	let placeId, findOneRes, error, resultingError, resultingPlace;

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
		before(done => {
			stubDependencies();

			sut(placeId, i18n, (err, result) => {
				resultingError = err;
				resultingPlace = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingPlaces`
		it(`should result`, () => {
			expect(resultingPlace).to.exist;
		});
	});

	describe(`when 'Place.findOne' returns no place`, () => {
		before(done => {
			stubDependencies();

			findOneRes = null;

			Place.findOne.callsFake((placeId, callback) => callback(null, findOneRes));

			sut(placeId, i18n, (err, result) => {
				resultingError = err;
				resultingPlace = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingPlaces`
		itShouldNotResultWithPlace();
	});

	describe(`when 'Place.findOne' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');

			Place.findOne.callsFake((placeId, callback) => callback(error));

			sut(placeId, i18n, (err, result) => {
				resultingError = err;
				resultingPlace = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingPlaces`
		itShouldNotResultWithPlace();
	});


	function stubDependencies() {
		placeId = 'xx';
		findOneRes = {
			name: 'clinique test'
		};

		sinon.stub(Place, 'findOne').callsFake((placeId, callback) => callback(null, findOneRes));
	}

	function restoresAllStubs() {
		Place.findOne.restore();
	}


	// `Place.findOne`

	function itShouldCallPlaceFindOneNormally() {
		it(`should call 'Place.findOne' once`, () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.findOne' with 2 arg`, () => {
			expect(Place.findOne.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Place.findOne' with matching args type`, () => {
			expect(Place.findOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Place.findOne' with the place's id`, () => {
			expect(Place.findOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(placeId);
		});
		it(`should call 'Place.findOne' with the pending field set to true`, () => {
			expect(Place.findOne.getCall(0).args[0]).to.have.property('pending').which.deep.equals(true);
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
		it(`should result with error code '${errorCodes.NoSuchPlace}'`, () => {
			expect(resultingError.code).to.deep.equal(errorCodes.NoSuchPlace);
		});
		it(`should result with error message including the place's ID`, () => {
			expect(resultingError.message).to.include(placeId);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}


	// `resultingPlaces`

	function itShouldNotResultWithPlace() {
		it(`should not result with a place`, () => {
			expect(resultingPlace).to.not.exist;
		});
	}
});
