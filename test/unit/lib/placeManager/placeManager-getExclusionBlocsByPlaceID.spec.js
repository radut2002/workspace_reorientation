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
const Place = require('mongoose').model('Place');
const sut = require('../../../../lib/placeManager').getExclusionBlocksByPlaceID;

describe('lib/placeManager.js .getExclusionBlocksByPlaceID()', () => {

	let placeId, locale;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('usually', () => {
		before(() => {
			stubDependencies();

			sut(
				placeId,
				locale,
				() => {}
			);
		});

		after(restoresAllStubs);

		// `Place.aggregate`
		itShouldCallPlaceAggregateNormally();
	});

	function stubDependencies() {
		placeId = 'aa';
		locale = 'fr';
		const mockAggregate = {
			exec: (callback) => {
				callback(null, 'done');
			}
		}
		sinon.stub(Place, 'aggregate').returns(mockAggregate);
	}

	function restoresAllStubs() {
		Place.aggregate.restore();
	}


	// `Place.aggregate`

	function itShouldCallPlaceAggregateNormally() {
		_itShouldCallPlaceAggregateOnce();
		_itShouldCallPlaceAggregateWithOneParam();
		_itShouldCallPlaceAggregateWithAnArray();
		_itShouldCallPlaceAggregateWithProperty('$match', 0);
		_itShouldCallPlaceAggregateWithProperty('$unwind', 1);
		_itShouldCallPlaceAggregateWithProperty('$lookup', 2);
		_itShouldCallPlaceAggregateWithProperty('$unwind', 3);
		_itShouldCallPlaceAggregateWithProperty('$lookup', 4);
		_itShouldCallPlaceAggregateWithProperty('$unwind', 5);
		_itShouldCallPlaceAggregateWithProperty('$group', 6);
		_itShouldCallPlaceAggregateWithProperty('$sort', 7);
		_itShouldCallPlaceAggregateWithProperty('$project', 8);
		_itShouldCallPlaceAggregateWithTheClinicId();
	}

	function _itShouldCallPlaceAggregateOnce() {
		it('should call `Place.aggregate` once', () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceAggregateWithOneParam() {
		it('should call `Place.aggregate` with one param', () => {
			expect(Place.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
	}

	function _itShouldCallPlaceAggregateWithAnArray() {
		it('should call `Place.aggregate` with an array in param', () => {
			expect(Place.aggregate).to.have.been.calledWith(sinon.match.array);
		});
	}

	function _itShouldCallPlaceAggregateWithProperty(property, arrayPos) {
		it(`should call \`Place.aggregate\` with property \`${property}\` at position \`${arrayPos}\``, () => {
			expect((Place.aggregate.getCall(0).args[0])[arrayPos]).to.have.property(property);
		});
	}

	function _itShouldCallPlaceAggregateWithTheClinicId() {
		it('should call `Place.aggregate` with the clinic id', () => {
			expect((Place.aggregate.getCall(0).args[0])[0].$match)
				.to.have.property('placeId')
				.which.has.property('$eq')
				.which.equals(placeId);
		});
	}

});
