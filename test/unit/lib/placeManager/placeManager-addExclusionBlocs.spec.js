'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Libraries
const moment = require('moment-timezone');

// System under test
require('../../../../lib/db');
const mongoose = require('mongoose');
const Place = mongoose.model('Place');
const placeManager = require('../../../../lib/placeManager');
const sut = placeManager.addExclusionBlocs;

let clinicId, exclusionBlocs, clinicToUpdate, updateResult;
let error, resultingError, resultingObject;

describe('placeManager.addExclusionBlocs', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('when `Place.findOne` raises an error', () => {
		before((done) => {
			stubDependencies();
			error = new Error('Some Place.findOne low level error');
			Place.findOne.callsFake((query, select, callback) => callback(error, null));
			sut(
				clinicId,
				exclusionBlocs,
				(err, result) => {
					resultingError = err;
					resultingObject = result;
					done();
				}
			);
		});

		after(restoresAllStubs);
		itShouldHaveCalledFindOneOnce();
		itShouldNotHaveCalledUpdateOneOnce();
		itShouldReturnAnError();
		itResultsInErrorMessage('Some Place.findOne low level error');
	});

	describe('when `Place.UpdateOne` raises an error', () => {
		before((done) => {
			stubDependencies();
			error = new Error('Some Place.updateOne low level error');
			Place.updateOne.callsFake((query, doc, callback) => callback(error, null));
			sut(
				clinicId,
				exclusionBlocs,
				(err, result) => {
					resultingError = err;
					resultingObject = result;
					done();
				}
			);
		});

		after(restoresAllStubs);
		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledUpdateOneOnce();
		itShouldReturnAnError();
		itResultsInErrorMessage('Some Place.updateOne low level error');
	});

	describe('normally', () => {
		before((done) => {
			stubDependencies();

			sut(
				clinicId,
				exclusionBlocs,
				(err, result) => {
					resultingError = err;
					resultingObject = result;
					done();
				}
			);
		});

		after(restoresAllStubs);
		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledUpdateOneOnce();
		itShouldReturnAResult();
		itShouldReturnPropertiesInResponse(["n", "nModified", "ok"]);

	});

	function stubDependencies() {
		let today = moment().startOf('day').toDate();
		exclusionBlocs = [
			{
				blocId: 1,
				pathologyId: 101,
				active: true,
				effectiveDate: today
			},
			{
				blocId: 1,
				pathologyId: 102,
				active: true,
				effectiveDate: today
			},
			{
				blocId: 2,
				pathologyId: 201,
				active: true,
				effectiveDate: today
			}
		];
		clinicId = "11";
		clinicToUpdate = {
			placeId: clinicId,
			excludedPathologies: [
				{
					blocId: 2,
					pathologyId: 201,
					active: true,
					effectiveDate: today
				}
			]
		};
		updateResult = {n: 1, nModified: 0, ok: 1};

		sinon.stub(Place, 'findOne').callsFake((query, select, callback) => callback(null, clinicToUpdate));
		sinon.stub(Place, 'updateOne').callsFake((query, doc, callback) => callback(null, updateResult));
	}

	function restoresAllStubs() {
		Place.findOne.restore();
		Place.updateOne.restore();
	}
	function itShouldHaveCalledFindOneOnce() {
		it('should have called findOne once', () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
	}
	function itShouldHaveCalledUpdateOneOnce() {
		it('should have called updateOne once', () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		});
	}
	function itShouldNotHaveCalledUpdateOneOnce() {
		it('should not have called updateOne once', () => {
			expect(Place.updateOne).to.not.have.been.called;
		});
	}
	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.not.be.null;
		});
	}
	function itShouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}
	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}
	function itShouldReturnAResult() {
		it('should return a result', () => {
			expect(resultingObject).to.not.be.null;
		});
	}
	function itShouldReturnPropertiesInResponse(properties) {
		properties.forEach((prop) => {
			it(`should return "${prop}" property in the response`, () => {
				expect(resultingObject).to.have.property(prop);
			});
		});
	}
});