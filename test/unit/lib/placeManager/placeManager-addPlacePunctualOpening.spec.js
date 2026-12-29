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
const Place = require('mongoose').model('Place');
const sut = require('../../../../lib/placeManager').addPlacePunctualOpening;

describe('lib/placeManager.js .addPlacePunctualOpening()', () => {

	let placeId, date;

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('with a clinic id and date', () => {
		before(() => {
			placeId = '00';
			date = moment().toDate();

			stubDependencies();

			sut(
				placeId,
				date,
				() => {}
			);
		});

		after(restoresAllStubs);

		itShouldCallUpdateOneOnce();

		itShouldHavePlaceIdPropertyInFirstArg();
		itShouldMatchThePlaceId();

		itShouldHaveAddToSetPropertyInSecondArg();
		itShouldHavePropertyPunctualOpeningsInsideSecondArg();
		itShouldMatchDateToAdd();
	});

	function stubDependencies() {
		sinon.stub(Place, 'updateOne');
	}

	function restoresAllStubs() {
		Place.updateOne.restore();
	}

	function itShouldCallUpdateOneOnce() {
		it('should call `updateOne` once', () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		})
	}

	function itShouldHavePlaceIdPropertyInFirstArg() {
		it('should have a placeId property in first arg', () => {
			expect(Place.updateOne.getCall(0).args[0]).to.have.property('placeId');
		});
	}

	function itShouldMatchThePlaceId() {
		it('should match the placeId', () => {
			expect(Place.updateOne.getCall(0).args[0].placeId).to.equal(placeId);
		});
	}

	function itShouldHaveAddToSetPropertyInSecondArg() {
		it('should have $addToSet property in second arg', () => {
			expect(Place.updateOne.getCall(0).args[1]).to.have.property('$push');
		});
	}

	function itShouldHavePropertyPunctualOpeningsInsideSecondArg() {
		it('should have `punctualOpenings` property inside `$push` property in second arg', () => {
			expect(Place.updateOne.getCall(0).args[1].$push).to.have.property('punctualOpenings');
		});
	}

	function itShouldMatchDateToAdd() {
		it('should match `DateToAdd`', () => {
			expect(Place.updateOne.getCall(0).args[1].$push.punctualOpenings).to.equal(date);
		});
	}
});
