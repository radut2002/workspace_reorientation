'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const tzid = "America/New_York";
const moment = require('moment-timezone');
moment.tz.setDefault(tzid);
const errorCodes = require('../../../../lib/errorCodes');
const mongoose = require('mongoose');
const ReorientationError = require('../../../../lib/ReorientationError');
const Place = require('mongoose').model('Place');
const i18n = require('../../../translationHelper').i18n;

// System under test
const sut = require('../../../../lib/placeManager').deleteSchedule;

describe('lib/placeManager.js .deleteSchedule()', () => {
	let placeId, scheduleId,
		error, resultingError, resultingUpdateResult, resultingScheduleToDelete, resultingModifiedSchedule, 
		mockPlaceFindOne, placeFindOneRes;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 5 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(5);
	});

	describe(`when 'Place.findOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(error, null) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));

			sut(placeId, scheduleId, tzid, i18n,(err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldNotReturnDeletedSchedule();

		// `resultingModifiedSchedule`
		itShouldNotReturnModifiedSchedule();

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

			sut(placeId, scheduleId, tzid, i18n, (err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldNotReturnDeletedSchedule();

		// `resultingModifiedSchedule`
		itShouldNotReturnModifiedSchedule();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.findOne' returns plannedHours - AvailablePlannedHours error`, () => {
		before((done) => {
			stubDependencies();

			placeFindOneRes["plannedHours"] = [ { hours: [] } ];
			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(null, placeFindOneRes) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));

			// Expected error
			error = new ReorientationError(
				errorCodes.AvailablePlannedHours,
				`Can't delete the schedule. There is at least one plannedHours available for clinic #${placeId}.`,
				null,
				409
			);

			sut(placeId, scheduleId, tzid, i18n, (err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldNotReturnDeletedSchedule();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.findOne' returns no matching schedule - MissingSchedule error`, () => {
		before((done) => {
			stubDependencies();

			placeFindOneRes = {
				schedules: [ 
					{
						_id: mongoose.Types.ObjectId("111111111111111111111111"),
						dateTo: moment.tz(tzid).subtract(2, 'day').endOf('day')
					},
					{
						_id: mongoose.Types.ObjectId("222222222222222222222222"),
						dateTo: moment.tz(tzid).endOf('day')
					}
				]
			};
			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(null, placeFindOneRes) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));
			
			// Expected error
			error = new ReorientationError(
				errorCodes.MissingSchedule,
				`Clinic having ID "${ placeId }" has no schedules of id ${scheduleId}`,
				null, 
				404
			);

			sut(placeId, scheduleId, tzid, i18n, (err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldNotReturnDeletedSchedule();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.findOne' returns a schedule but is already available - UnableToDelete error`, () => {
		before((done) => {
			stubDependencies();

			placeFindOneRes = {
				schedules: [
					{
						_id: mongoose.Types.ObjectId("111111111111111111111111"),
						dateFrom: moment.tz(tzid).subtract(10, 'day').startOf('day'),
						dateTo: moment.tz(tzid).subtract(3, 'day').endOf('day')
					},
					{
						_id: mongoose.Types.ObjectId("222222222222222222222222"),
						dateFrom: moment.tz(tzid).subtract(2, 'day').startOf('day'),
						dateTo: moment.tz(tzid).endOf('day')
					},
					{
						_id: mongoose.Types.ObjectId("333333333333333333333333"),
						dateFrom: moment.tz(tzid).add(1, 'day').startOf('day'),
						dateTo: moment.tz(tzid).year(9998).endOf('year')
					}
				]
			};
			mockPlaceFindOne.lean =  () => { return { exec: (callback) => callback(null, placeFindOneRes) } };
			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));

			// Expected error
			error = new ReorientationError(
				errorCodes.UnableToDelete,
				`Cannot delete already available schedule with ID "${ scheduleId }" for clinic having ID "${ placeId }"`,
				null,
				400
			);

			sut(placeId, scheduleId, tzid, i18n, (err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldNotReturnDeletedSchedule();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`when 'Place.updateOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			Place.findOne.returns(mockPlaceFindOne);
			error = new Error('some error');
			Place.updateOne.callsFake((match, update, callback) => callback(error, null));

			sut(placeId, scheduleId, tzid, i18n, (err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldNotReturnDeletedSchedule();

		// `resultingModifiedSchedule`
		itShouldNotReturnModifiedSchedule();

		// `resultingUpdateResult`
		itShouldNotResultWithUpdateRes();
	});

	describe(`usually`, () => {
		before((done) => {
			stubDependencies();

			Place.findOne.returns(mockPlaceFindOne);
			Place.updateOne.callsFake((match, update, callback) => callback(null, {}));

			sut(placeId, scheduleId, tzid, i18n, (err, result, scheduleToDelete, modifiedSchedule) => {
				resultingError = err;
				resultingUpdateResult = result;
				resultingScheduleToDelete = scheduleToDelete;
				resultingModifiedSchedule = modifiedSchedule;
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
		itShouldReturnDeletedSchedule();

		// `resultingModifiedSchedule`
		itShouldReturnModifiedSchedule();

		// `resultingUpdateResult`
		itShouldResultWithUpdateRes();
	});

	function stubDependencies() {
		placeId = 'xx';
		scheduleId = '333333333333333333333333';

		sinon.stub(Place, 'findOne');
		sinon.stub(Place, 'updateOne');

		placeFindOneRes = {
			schedules: [
				{
					_id: mongoose.Types.ObjectId("111111111111111111111111"),
					dateFrom: moment.tz(tzid).subtract(10, 'day').startOf('day'),
					dateTo: moment.tz(tzid).subtract(2, 'day').endOf('day')
				},
				{
					_id: mongoose.Types.ObjectId("222222222222222222222222"),
					dateFrom: moment.tz(tzid).subtract(1, 'day').startOf('day'),
					dateTo: moment.tz(tzid).add(1, 'day').endOf('day')
				},
				{
					_id: mongoose.Types.ObjectId("333333333333333333333333"),
					dateFrom: moment.tz(tzid).add(2, 'day').startOf('day'),
					dateTo: moment.tz(tzid).year(9998).endOf('year')
				}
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
		it(`should call 'Place.updateOne' with property schedules`, () => {
			expect(Place.updateOne.getCall(0).args[1])
				.to.have.property('schedules')
				.to.be.an('Array')
				.which.is.lengthOf(2);
			const schedules = Place.updateOne.getCall(0).args[1].schedules;
			expect(schedules[schedules.length - 1]).to.have.property('dateTo');	// Last schedule should have infinite time.
			expect(moment.tz(schedules[schedules.length - 1].dateTo, tzid).diff(moment.tz(tzid).year(9998).endOf('year'), 'day')).to.equal(0);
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
		it(`should result with error code 'NoSuchPlace'`, () => {
			expect(resultingError).to.have.property('code').which.deep.equals(error.code);
		});
	}
	

	// `resultingDeletedSchedule`

	function itShouldNotReturnDeletedSchedule() {
		it(`should not result with the deletedSchedule`, () => {
			expect(resultingScheduleToDelete).to.not.exist;
		});
	}

	function itShouldReturnDeletedSchedule() {
		it(`should result with the deletedSchedule`, () => {
			expect(resultingScheduleToDelete).to.exist;
		});
		it(`should result with the deletedSchedule having infinite time in dateTo`, () => {
			expect(moment.tz(resultingScheduleToDelete.dateTo, tzid).diff(moment.tz(tzid).year(9998).endOf('year'), 'day')).to.equal(0);
		});
		it(`should result with the deletedSchedule having asked _id`, () => {
			expect(resultingScheduleToDelete._id.toString()).to.deep.equal(scheduleId.toString());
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
	

	// `resultingModifiedSchedule`

	function itShouldNotReturnModifiedSchedule() {
		it(`should not result with the modifiedSchedule`, () => {
			expect(resultingModifiedSchedule).to.not.exist;
		});
	}

	function itShouldReturnModifiedSchedule() {
		it(`should result with the modifiedSchedule`, () => {
			expect(resultingModifiedSchedule).to.exist;
		});
		it(`should result with the modifiedSchedule having infinite time in dateTo`, () => {
			expect(moment.tz(resultingModifiedSchedule.dateTo, tzid).diff(moment.tz(tzid).year(9998).endOf('year'), 'day')).to.equal(0);
		});
	}
});