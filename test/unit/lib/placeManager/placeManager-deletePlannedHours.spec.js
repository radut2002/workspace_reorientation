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
const tzid = "America/New_York";
const moment = require('moment-timezone');
moment.tz.setDefault(tzid);
const errorCodes = require('../../../../lib/errorCodes');
const mongoose = require('mongoose');
const ReorientationError = require('../../../../lib/ReorientationError');
const Place = require('mongoose').model('Place');

// System under test
const sut = require('../../../../lib/placeManager').deletePlannedHours;

describe('lib/placeManager.js .deletePlannedHours()', () => {
	let placeId, plannedHoursId,
		error, resultingError, resultingUpdateResult, resultingDeletedPlannedHours, resultingModifiedSchedule, 
		mockPlaceFindOne, placeFindOneRes;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'Place.findOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(error, null) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));

			sut(placeId, plannedHoursId, i18n, (err, result, deletedPlannedHourd) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingDeletedPlannedHours = deletedPlannedHourd;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneCorrectly();

		// `Place.updateOne`
		itShouldNotCallPlaceUpdateOne();

		// `resultingError`
		itShouldResultWithError();

		// `resultingDeletedSchedule`
		itShouldNotReturnDeletedPlannedHours();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.findOne' returns no result - No Such Place`, () => {
		before((done) => {
			stubDependencies();

			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(null, null) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));
			
			// Expected error
			error = new ReorientationError(
				errorCodes.NoSuchPlace,
				`Can't find a place with specified placeId, "${placeId}".`
			);

			sut(placeId, plannedHoursId, i18n, (err, result, deletedPlannedHourd) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingDeletedPlannedHours = deletedPlannedHourd;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneCorrectly();

		// `Place.updateOne`
		itShouldNotCallPlaceUpdateOne();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingDeletedSchedule`
		itShouldNotReturnDeletedPlannedHours();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.findOne' returns no matching planned hours - MissingPlannedHours error`, () => {
		before((done) => {
			stubDependencies();

			placeFindOneRes = {
				plannedHours: [ ]
			};
			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(null, placeFindOneRes) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));
			
			// Expected error
			error = new ReorientationError(
				errorCodes.MissingPlannedHours,
				`Clinic having ID "${ placeId }" has no plannedHours defined`,
				null, 
				404
			);

			sut(placeId, plannedHoursId, i18n, (err, result, deletedPlannedHourd) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingDeletedPlannedHours = deletedPlannedHourd;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneCorrectly();

		// `Place.updateOne`
		itShouldNotCallPlaceUpdateOne();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingDeletedSchedule`
		itShouldNotReturnDeletedPlannedHours();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.updateOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			Place.findOne.returns(mockPlaceFindOne);
			error = new Error('some error');
			Place.updateOne.callsFake((match, update, callback) => callback(error, null));

			sut(placeId, plannedHoursId, i18n, (err, result, deletedPlannedHourd) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingDeletedPlannedHours = deletedPlannedHourd;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneCorrectly();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneCorrectly();

		// `resultingError`
		itShouldResultWithError();

		// `resultingDeletedSchedule`
		itShouldNotReturnDeletedPlannedHours();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`usually`, () => {
		before((done) => {
			stubDependencies();

			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));

			sut(placeId, plannedHoursId, i18n, (err, result, deletedPlannedHourd) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingDeletedPlannedHours = deletedPlannedHourd;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneCorrectly();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneCorrectly();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDeletedSchedule`
		itShouldReturnDeletedPlannedHours();

		// `resultingUpdateResult`
		itShouldResultWithUpdateRes();
	});

	function stubDependencies() {
		placeId = 'xx';
		plannedHoursId = '333333333333333333333333';

		sinon.stub(Place, 'findOne');
		sinon.stub(Place, 'updateOne');

		placeFindOneRes = {
			plannedHours: [
				{
					_id: mongoose.Types.ObjectId("111111111111111111111111"),
				},
				{
					_id: mongoose.Types.ObjectId("222222222222222222222222"),
				},
				{
					_id: mongoose.Types.ObjectId("333333333333333333333333"),
				},
			]
		};
		mockPlaceFindOne = {
			select: () => this,
			lean: () => { return { exec: (callback) => callback(null, placeFindOneRes) } }
		};
	}

	function restoresAllStubs() {
		Place.findOne.restore();
		Place.updateOne.restore();
	}
	

	// `Place.findOne`

	function itShouldCallPlaceFindOneCorrectly() {
		it(`should call 'Place.findOne' once`, () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.findOne' with 1 argument`, () => {
			expect(Place.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.findOne' with matching type argument`, () => {
			expect(Place.findOne).to.have.been.calledWith(
				sinon.match.object
			);
		});
		it(`should call 'Place.findOne' with property placeId`, () => {
			expect(Place.findOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(placeId);
		});
	}


	// `Place.updateOne`

	function itShouldNotCallPlaceUpdateOne() {
		it(`should not call 'Place.updateOne'`, () => {
			expect(Place.updateOne).to.have.not.been.calledOnce;
		});
	}

	function itShouldCallPlaceUpdateOneCorrectly() {
		it(`should call 'Place.updateOne' once`, () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.updateOne' with 3 arguments`, () => {
			expect(Place.updateOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'Place.updateOne' with matching type arguments`, () => {
			expect(Place.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Place.updateOne' with property placeId`, () => {
			expect(Place.updateOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(placeId);
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldResultWithReorError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with REOR error`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with error code`, () => {
			expect(resultingError).to.have.property('code').which.deep.equals(error.code);
		});
	}
	

	// `resultingDeletedPlannedHours`

	function itShouldNotReturnDeletedPlannedHours() {
		it(`should not result with the deletedPlannedHours`, () => {
			expect(resultingDeletedPlannedHours).to.not.exist;
		});
	}

	function itShouldReturnDeletedPlannedHours() {
		it(`should result with the deletedplannedHours`, () => {
			expect(resultingDeletedPlannedHours).to.exist;
		});
		it(`should result with the plannedHours having asked _id`, () => {
			expect(resultingDeletedPlannedHours._id.toString()).to.deep.equal(plannedHoursId.toString());
		});
	}


	// `resultingUpdateResult`

	function itShouldNotResultWithUpdateRes() {
		it(`should not result with the result of the update`, () => {
			expect(resultingUpdateResult).to.not.exist;
		});
	}

	function itShouldResultWithUpdateRes() {
		it(`should result with the result of the update`, () => {
			expect(resultingUpdateResult).to.exist;
		});
	}
});