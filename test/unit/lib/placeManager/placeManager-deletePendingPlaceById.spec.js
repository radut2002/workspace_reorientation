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
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const mongoose = require('mongoose');
const Place = mongoose.model('Place');

// System under test
const sut = require('../../../../lib/placeManager').deletePendingPlaceById;

describe('lib/placeManager.js .deletePendingPlaceById()', () => {
	let resultingError, resultingResult, placeId, updates, err, result;
	const tzid = "America/New_York";

	before(() => {
		loggerHelper.stub();
	});

	after(()=> {
		loggerHelper.restore();
	});


	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'Place.deleteOne' returns no place`, () => {
		before(done => {
			stubDependencies();

			result.deletedCount = 0;

			Place.deleteOne.callsFake((match, callback) => callback(null, result));

			sut(placeId, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceDeleteOneNormally();

		// `resultingError`
		itShouldResultWithReorError();

	});

	describe(`when 'Place.deleteOne' returns an error`, () => {
		before(done => {
			stubDependencies();

			err = new Error(`some 'place.deleteOne' error`);

			Place.deleteOne.callsFake((match, callback) => callback(err));

			sut(placeId, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceDeleteOneNormally();

		// `resultingError`
		itShouldResultWithError();

	});

	describe('usually', () => {
		before((done) => {
			stubDependencies();

			sut(placeId, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceDeleteOneNormally();

		itShouldNotResultWithError();
	});

	function stubDependencies() {
		placeId = 'xx';
		result = {};

		sinon.stub(Place, 'deleteOne').callsFake((match, callback) => callback(null, result));
	}

	function restoresAllStubs() {
		Place.deleteOne.restore();
	}
	

	// `Place.updateOne`

	function itShouldCallPlaceDeleteOneNormally () {
		it(`should call 'Place.deleteOne' once`, () => {
			expect(Place.deleteOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.deleteOne' with 2 arguments`, () => {
			expect(Place.deleteOne.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Place.deleteOne' with matching type arguments`, () => {
			expect(Place.deleteOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Place.deleteOne' with matching placeId`, () => {
			expect(Place.deleteOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(placeId);
		});
		it(`should call 'Place.deleteOne' with active clinics only demand`, () => {
			expect(Place.deleteOne.getCall(0).args[0]).to.have.property('pending').which.is.true;
		});
	}

	// `resultingError`

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(err.message);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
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
});
