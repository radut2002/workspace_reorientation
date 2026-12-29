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
const sut = placeManager.setExcludedComplaintActiveStatus;

describe('lib/placeManager.js .setExcludedComplaintActiveStatus()', () => {
	let resultingResult, resultingError, clinicId, blockId, complaintId, active, result, error;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 5 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(5);
	});

	describe(`when 'Place.findOneAndUpdate' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.findOneAndUpdate.callsFake((filter, update, options, callback) => callback(error, null));

			sut(
				clinicId,
				blockId,
				complaintId,
				active,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOneAndUpdate`
		itShouldCallPlaceFindOneAndUpdateNormally();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`usually`, () => {
		before((done) => {
			stubDependencies();

			sut(
				clinicId,
				blockId,
				complaintId,
				active,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOneAndUpdate`
		itShouldCallPlaceFindOneAndUpdateNormally();

		// `resultingResult`
		itShouldResultWithResult();

		// `resultingError`
		itShouldNotResultWithError();
	});

	function stubDependencies() {
		clinicId = '02';
		blockId = 22;
		complaintId = 102;
		active = true;
		result = {
			placeId: clinicId,
			excludedPathologies: [
				{
					"active": true,
					"pathologyId": 102,
					"blocId": 22
				}
			]
		};
		sinon.stub(Place, 'findOneAndUpdate').callsFake((filter, update, options, callback) => callback(null, result));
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

	function itShouldResultWithResult() {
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
