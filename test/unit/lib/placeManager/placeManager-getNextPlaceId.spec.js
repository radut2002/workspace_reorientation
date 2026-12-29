'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const Place = require('mongoose').model('Place');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
// System under test
const sut = require('../../../../lib/placeManager').getNextPlaceId;

describe('lib/placeManager.js .getNextPlaceId()', () => {
	let resultingError, resultingResult, expectedResult, places, err, mockPlaceAggregateArg;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'Place.aggregate' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'place.aggregate' error`);
			mockPlaceAggregateArg = {
				exec: (callback) => callback(err)
			}
			Place.aggregate.returns(mockPlaceAggregateArg);

			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceAggregate();

		// Error
		itResultsInErrorMessage(`some 'place.aggregate' error`);
	});

	describe(`normally`, () => {
		before(done => {
			stubDependencies();

			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceAggregate();

		//should result in placeId + 1 as string
		itResultsInPlaceIdOfTypeSting();
		itResultsInPlaceIdIncrementedByOne();
	});

	describe(`normally, case of first id assign`, () => {
		before(done => {
			stubDependencies();
			places = [];
			expectedResult = '1';
			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceAggregate();

		//should result in placeId + 1 as string
		itResultsInPlaceIdOfTypeSting();
		itResultsInPlaceIdIncrementedByOne();
	});


	function stubDependencies() {
		places = [{placeId: '7', convertedPlaceId: 7}];
		expectedResult = '8';
		mockPlaceAggregateArg= {
			exec: function (callback) {
				callback(null, places);
			}
		}
		sinon.stub(Place, 'aggregate').returns(mockPlaceAggregateArg);
	}

	function restoresAllStubs() {
		Place.aggregate.restore();
	}

	function itShouldCallPlaceAggregate () {
		it(`should call 'Place.aggregate' once`, () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Place.aggregate' with 1 arguments`, () => {
			expect(Place.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.aggregate' with matching type arguments`, () => {
			let aggregations = Place.aggregate.getCall(0).args[0];

			let projectStage = aggregations.find(s => s.hasOwnProperty('$project'));
			expect(projectStage.$project).to.have.ownProperty('placeId');

			let addFieldsStage = aggregations.find(s => s.hasOwnProperty('$addFields'));
			expect(addFieldsStage.$addFields).to.have.ownProperty('convertedPlaceId')
				.which.has.ownProperty('$toInt');

			let sortStage = aggregations.find(s => s.hasOwnProperty('$sort'));
			expect(sortStage.$sort).to.have.ownProperty('convertedPlaceId');
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInPlaceIdOfTypeSting() {
		it(`results in a placeId of type 'string'`, () => {
			expect(resultingResult).to.be.a('string');
		});
	}

	function itResultsInPlaceIdIncrementedByOne() {
		it(`results in a placeId incrementedByOne`, () => {
			expect(resultingResult).to.eq(expectedResult);
		});
	}
});