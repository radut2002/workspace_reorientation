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
const sut = require('../../../../lib/placeManager').removePlacePunctualOpening;

describe('lib/placeManager.js .removePlacePunctualOpening()', () => {

	let resultingError, resultingResult, placeId, dateToRemove, error;

	before(function () {
		loggerHelper.stub();
	});

	after(function () {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'Place.updateOne' returns an error on first call`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.updateOne.onCall(0).callsFake((filter, projection, options, callback) => callback(error, null));

			sut(
				placeId,
				dateToRemove,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallUpdateOneOnce();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`when 'Place.updateOne' returns an error on second call`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.updateOne.onCall(1).callsFake((filter, projection, options, callback) => callback(error, null));

			sut(
				placeId,
				dateToRemove,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallUpdateOneTwice();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe('usually', () => {
		before((done) => {

			stubDependencies();

			sut(
				placeId,
				dateToRemove,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldCallUpdateOneTwice();

		itShouldCallUpdateOneOnFirstCall();

		itShouldCallUpdateOneOnSecondCall();

		// `resultingResult`
		itShouldResultWithResult();

		// `resultingError`
		itShouldNotResultWithError();
	});

	function stubDependencies() {
		placeId = '00';
		dateToRemove = "2019-06-26T21:00:00.000+00:00";
		sinon.stub(Place, 'updateOne').callsFake((filter, projection, options, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		Place.updateOne.restore();
	}

	function itShouldCallUpdateOneOnce() {
		it('should call `updateOne` once', () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		})
	}

	function itShouldCallUpdateOneTwice() {
		it('should call `updateOne` twice', () => {
			expect(Place.updateOne).to.have.been.calledTwice;
		})
	}

	function itShouldCallUpdateOneOnFirstCall() {
		itShouldHavePropertyInArgsOnCall(0, 0, 'placeId');
		itShouldMatchThePropertyWithvalue(0, 0, 'placeId', '00');
		itShouldHavePropertyInArgsOnCall(0, 0, 'punctualOpenings');
		itShouldMatchThePropertyWithvalue(0, 0, 'punctualOpenings', "2019-06-26T21:00:00.000+00:00");
		itShouldHavePropertyInArgsOnCall(0, 1, '$unset');
		itShouldMatchThePropertyWithChldProperty(0, 1, '$unset', 'punctualOpenings.$');
	}

	function itShouldCallUpdateOneOnSecondCall() {
		itShouldHavePropertyInArgsOnCall(1, 0, 'placeId');
		itShouldMatchThePropertyWithvalue(1, 0, 'placeId', '00');
		itShouldHavePropertyInArgsOnCall(1, 1, '$pull');
		itShouldMatchThePropertyWithChldProperty(1, 1, '$pull', 'punctualOpenings');
		itShouldMatchThePropertyWithChldPropertyWithvalue(1, 1, '$pull', 'punctualOpenings', null);
	}

	function itShouldHavePropertyInArgsOnCall(call, args, property) {
		it(`should have a '${property}' property in arg '${args}' on call # '${call}'`, () => {
			expect(Place.updateOne.getCall(call).args[args]).to.have.property(property);
		});
	}

	function itShouldMatchThePropertyWithChldProperty(call, args, property, subProperty) {
		it(`should match the '${property}' with child property '${subProperty}'`, () => {
			expect(Place.updateOne.getCall(call).args[args][property]).to.have.property(subProperty);
		});
	}

	function itShouldMatchThePropertyWithvalue(call, args, property, value) {
		it(`should match the '${property}' with value '${value}'`, () => {
			expect(Place.updateOne.getCall(call).args[args][property]).to.equal(value);
		});
	}

	function itShouldMatchThePropertyWithChldPropertyWithvalue(call, args, property, subProperty, value) {
		it(`should match the '${property}' with child property '${subProperty}'`, () => {
			expect(Place.updateOne.getCall(call).args[args][property]).to.have.property(subProperty).to.equal(value);
		});
	}

	// `resultingResult`

	function itShouldNotResultWithResult() {
		it(`should result without result`, () => {
			expect(resultingResult).to.not.exist;
		});
	}
	function itShouldResultWithResult() {
		it(`should result without result`, () => {
			expect(resultingResult).to.exist;
		});
	}

	// `resultingError`
	function itShouldNotResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.not.exist;
		});

	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

});
