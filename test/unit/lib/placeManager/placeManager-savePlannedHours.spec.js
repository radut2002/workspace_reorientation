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
const sut = require('../../../../lib/placeManager').savePlannedHours;

describe('lib/placeManager.js .savePlannedHours()', () => {
	let placeId, plannedHours;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('when we need to update planned hours', () => {
		before(() => {
			stubDependencies();

			Place.findOneAndUpdate.onCall(0).callsFake((a, b, callback) => callback({}, null));

			sut(
				placeId,
				plannedHours,
				() => {}
			);
		});

		after(restoresAllStubs);

		itShouldCallFindOneAndUpdateForUpdatePlannedHours();

	});

	describe('when update planned hours returns an error', () => {
		before(() => {
			stubDependencies();

			Place.findOneAndUpdate.onCall(0).callsFake((a, b, callback) => callback(null, new Error('some error')));

			sut(
				placeId,
				plannedHours,
				() => {}
			);
		});

		after(restoresAllStubs);

		itShouldCallFindOneAndUpdateForUpdatePlannedHours();

	});

	describe('when we need to insert planned hours', () => {
		before(() => {
			stubDependencies();

			Place.findOneAndUpdate.onCall(0).callsFake((a, b, callback) => callback(null, null));

			sut(
				placeId,
				plannedHours,
				() => {}
			);
		});

		after(restoresAllStubs);

		itShouldCallFindOneAndUpdateForInsertPlannedHours();

	});

	describe('when insert planned hours returns an error', () => {
		before(() => {
			stubDependencies();

			Place.findOneAndUpdate.onCall(0).callsFake((a, b, callback) => callback(null, null));

			sut(
				placeId,
				plannedHours,
				() => {}
			);
		});

		after(restoresAllStubs);

		itShouldCallFindOneAndUpdateForInsertPlannedHours();

	});

	function stubDependencies() {
		placeId = '00';
		plannedHours = {
			"sun": {"open": 600, "close": 630 },
			"sat": {"open": null, "close": null },
			"fri": {"open": null, "close": null },
			"thu": {"open": null, "close": null },
			"wed": {"open": null, "close": null },
			"tue": {"open": null, "close": null },
			"mon": {"open": null, "close": null },
			"holiday": {"open": null, "close": null }
		};

		sinon.stub(Place, 'findOneAndUpdate');
	}

	function restoresAllStubs() {
		Place.findOneAndUpdate.restore();
	}


	function itShouldCallFindOneAndUpdateForUpdatePlannedHours() {
		_itShouldCallFindOneAndUpdateOnce();
		_itShouldCallFindOneAndUpdateWith3ParamsOnCall(0);
		_itShouldCallFindOneAndUpdateWithPropertyInFirstArgOnCall('placeId', 0);
		_itShouldCallFindOneAndUpdateWithPropertyInFirstArgOnCall('plannedHours.modificationApplied', 0);
		_itShouldCallFindOneAndUpdateWithMatchingPlaceIdOnCall(0);
		_itShouldCallFindOneAndUpdateWithPropertyInSecondArgOnCall('$set', 0);
		_itShouldCallFindOneAndUpdateWithPropertyPlannedHoursInsideSecondArgOnCall('$set', 0);
		_itShouldCallFindOneAndUpdateWithCallbackInThirdArgOnCall(0);
	}

	function itShouldCallFindOneAndUpdateForInsertPlannedHours() {
		_itShouldCallFindOneAndUpdateTwice();
		_itShouldCallFindOneAndUpdateWith3ParamsOnCall(0);
		_itShouldCallFindOneAndUpdateWith3ParamsOnCall(1);
		_itShouldCallFindOneAndUpdateWithPropertyInFirstArgOnCall('placeId', 0);
		_itShouldCallFindOneAndUpdateWithPropertyInFirstArgOnCall('plannedHours.modificationApplied', 0);
		_itShouldCallFindOneAndUpdateWithPropertyInFirstArgOnCall('placeId', 1);
		_itShouldCallFindOneAndUpdateWithMatchingPlaceIdOnCall(0);
		_itShouldCallFindOneAndUpdateWithMatchingPlaceIdOnCall(1);
		_itShouldCallFindOneAndUpdateWithPropertyInSecondArgOnCall('$set', 0);
		_itShouldCallFindOneAndUpdateWithPropertyInSecondArgOnCall('$addToSet', 1);
		_itShouldCallFindOneAndUpdateWithPropertyPlannedHoursInsideSecondArgOnCall('$set', 0);
		_itShouldCallFindOneAndUpdateWithPropertyPlannedHoursInsideSecondArgOnCall('$addToSet', 1);
		_itShouldCallFindOneAndUpdateWithCallbackInThirdArgOnCall(0);
		_itShouldCallFindOneAndUpdateWithCallbackInThirdArgOnCall(1);
	}

	function _itShouldCallFindOneAndUpdateOnce() {
		it('should call `findOneAndUpdate` once', () => {
			expect(Place.findOneAndUpdate).to.have.been.calledOnce;
		});
	}

	function _itShouldCallFindOneAndUpdateTwice() {
		it('should call `findOneAndUpdate` twice', () => {
			expect(Place.findOneAndUpdate).to.have.been.calledTwice;
		});
	}

	function _itShouldCallFindOneAndUpdateWith3ParamsOnCall(callNb) {
		it(`should call \`findOneAndUpdate\` with 3 params on call #${callNb}`, () => {
			expect(Place.findOneAndUpdate.getCall(callNb).args).to.have.lengthOf(3);
		});
	}

	function _itShouldCallFindOneAndUpdateWithPropertyInFirstArgOnCall(property, callNb) {
		it(`should call \`findOneAndUpdate\` with \`${property}\` property in first arg on call #${callNb}`, () => {
			expect(Place.findOneAndUpdate.getCall(callNb).args[0]).to.have.property(property);
		});
	}

	function _itShouldCallFindOneAndUpdateWithMatchingPlaceIdOnCall(callNb) {
		it(`should should call \`findOneAndUpdate\` with matching \`placeId\` on call #${callNb}`, () => {
			expect(Place.findOneAndUpdate.getCall(callNb).args[0].placeId).to.equal(placeId);
		});
	}

	function _itShouldCallFindOneAndUpdateWithPropertyInSecondArgOnCall(property, callNb) {
		it(`should have call \`findOneAndUpdate\` with ${property} property in second arg on call #${callNb}`, () => {
			expect(Place.findOneAndUpdate.getCall(callNb).args[1]).to.have.property(property);
		});
	}

	function _itShouldCallFindOneAndUpdateWithPropertyPlannedHoursInsideSecondArgOnCall(property, callNb) {
		it(`should have \`plannedHours\` property inside \`${property}\` property in second arg on call #${callNb}`, () => {
			expect(Place.findOneAndUpdate.getCall(callNb).args[1]).to.have.property(property).which.has.property('plannedHours');
		});
	}

	function _itShouldCallFindOneAndUpdateWithCallbackInThirdArgOnCall(callNb) {
		it(`should call \`findOneAndUpdate\` with a \`callback\` in third arg on call #${callNb}`, () => {
			expect(Place.findOneAndUpdate.getCall(callNb).args[2]).to.be.a('Function');
		});
	}
});
