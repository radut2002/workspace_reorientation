'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// System under test
const mongoose = require('mongoose');
const Place = mongoose.model('Place');
const placeManager = require('../../../../lib/placeManager');
const sut = placeManager.removeExclusionBlocs;

let clinicId, exclusionBlocs;
let error, resultingError, resultingResult;

describe('placeManager.removeExclusionBlocs', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('normally', () => {
		before((done) => {
			stubDependencies();

			sut(
				clinicId,
				exclusionBlocs,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldHaveCalledUpdateOneNormally();

		// `resultingError`
		itShouldNotReturnAnError();

		// `resultingResult`
		itShouldReturnAResult();
	});

	describe(`when 'Place.updateOne' throws an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error(`some 'Place.updateOne' error`);
			Place.updateOne.callsFake((query, doc, callback) => callback(error, null));

			sut(
				clinicId,
				exclusionBlocs,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldHaveCalledUpdateOneNormally();

		// `resultingError`
		itShouldReturnAnError();

		// `resultingResult`
		itShouldNotReturnAResult();
	});

	function stubDependencies() {
		clinicId = '01';
		exclusionBlocs = ['02'];

		sinon.stub(Place, 'updateOne').callsFake((query, doc, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		Place.updateOne.restore();
	}

	// `Place.updateOne`
	function itShouldHaveCalledUpdateOneNormally() {
		it(`should have called 'Place.updateOne' once`, () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		});
		it(`should have called 'Place.updateOne' with 3 params`, () => {
			expect(Place.updateOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should have called 'Place.updateOne' with 'placeId' in first arg`, () => {
			expect(Place.updateOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(clinicId);
		});
		it(`should have called 'Place.updateOne' with the block IDs in second arg`, () => {
			expect(Place.updateOne.getCall(0).args[1]).to.have.property('$pull')
				.which.has.property('excludedPathologies')
				.which.has.property('blocId')
				.which.has.property('$in').which.deep.equals(exclusionBlocs);
		});
		it(`should have called 'Place.updateOne' with a callback in third arg`, () => {
			expect(Place.updateOne.getCall(0).args[2]).to.be.a('Function');
		});
	}

	// `resultingError`
	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.not.be.null;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equals(error.message);
		});
	}

	function itShouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	// `resultingResult`
	function itShouldReturnAResult() {
		it('should return a result', () => {
			expect(resultingResult).to.exist;
		});
	}
	function itShouldNotReturnAResult() {
		it('should not return a result', () => {
			expect(resultingResult).to.be.null;
		});
	}
});