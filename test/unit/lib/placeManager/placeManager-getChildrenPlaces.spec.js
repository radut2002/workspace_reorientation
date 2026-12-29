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
const Place = require('mongoose').model('Place');

// System under test
const sut = require('../../../../lib/placeManager').getChildrenPlaces;

describe('lib/placeManager.js .getChildrenPlaces()', () => {
	let resultingError, resultingResult, places, parentId, err, expectedResult, mockPlaceAggregateArg;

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

			sut(parentId,(err, result) => {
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

			sut(parentId,(err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceAggregate();

		//should result in places sorted
		itResultsInAnOrderedCollectionOfPlaces();

	});

	function stubDependencies() {
		parentId = 'xx';
		//use accent and caps (sort should not take care of accent and caps)
		places = [{
			placeId: parentId,
			placesHierarchy: [
				{placeId: '21', name: 'some name ABC', description: 'some description ABC'},
				{placeId: '12', name: 'some name XYZ', description: 'some description XYZ'},
				{placeId: '6', name: 'some name EFG', description: 'some Dèscription EFG'}
			]
		}];

		expectedResult = [
			{placeId: '21', name: 'some name ABC', description: 'some description ABC',},
			{placeId: '6', name: 'some name EFG', description: 'some Dèscription EFG',},
			{placeId: '12', name: 'some name XYZ', description: 'some description XYZ',},
		];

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

			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match).to.have.ownProperty('placeId').which.has.ownProperty('$eq');

			let graphLookupStage = aggregations.find(s => s.hasOwnProperty('$graphLookup'));
			expect(graphLookupStage.$graphLookup).to.have.ownProperty('from').which.to.be.a('string').which.equals('places');
			expect(graphLookupStage.$graphLookup).to.have.ownProperty('startWith').which.to.be.a('string').which.equals('$childPlaces');
			expect(graphLookupStage.$graphLookup).to.have.ownProperty('connectFromField').which.to.be.a('string').which.equals('childPlaces');
			expect(graphLookupStage.$graphLookup).to.have.ownProperty('connectToField').which.to.be.a('string').which.equals('placeId');
			expect(graphLookupStage.$graphLookup).to.have.ownProperty('maxDepth').which.to.be.a('number').which.equals(0);
			expect(graphLookupStage.$graphLookup).to.have.ownProperty('as').which.to.be.a('string').which.equals('placesHierarchy');

			let projectStage = aggregations.find(s => s.hasOwnProperty('$project'));
			expect(projectStage.$project).to.have.ownProperty('placesHierarchy.placeId');
			expect(projectStage.$project).to.have.ownProperty('placesHierarchy.name');
			expect(projectStage.$project).to.have.ownProperty('placesHierarchy.description');
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInAnOrderedCollectionOfPlaces() {
		it(`results in an ordered collection of places, ordered by 'dscription'`, () => {
			expect(resultingResult).to.deep.equals(expectedResult);
		});
	}
});