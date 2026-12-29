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
const mongoose = require('mongoose');
const Place = mongoose.model('Place');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const sut = require('../../../../lib/placeManager').getBlockedSchedules;

describe('lib/placeManager.js .getBlockedSchedules()', () =>  {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	let error;
	let targetPlaceId, dates, aggregateResult, mockPlaceAg;
	let resultingError, resultingBlockedSchedules;
	//should match those dates
	let tzid = "America/New_York";
	let datesToMatch = {
		dateFrom: moment.tz('2019-05-10T04:00:00.000Z', tzid).startOf('day').toDate(),
		dateTo: moment.tz('2019-07-10T04:00:00.000Z', tzid).endOf('day').toDate()
	};
	let dateBeginningToMatch = moment.tz(['2015'], tzid).startOf('year').toDate();
	let dateEndingToMatch =  moment.tz(tzid).endOf('year').add(10, 'year').toDate();

	describe('usually', () => {

		before(done => {
			stubDependencies();

			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();
		itShouldCallPlaceAggregateWithPlaceId();
		itShouldCallPlaceAggregateWithPlacesProperty();
		itShouldMatchDateInterval(datesToMatch.dateFrom, datesToMatch.dateTo);

		itShouldNotReturnAnError();
		itShouldReturnBlockedSchedules();
	});

	describe('when calling `getBlockedSchedules` without `dateFrom`', () => {

		before(done => {
			stubDependencies();
			dates = {
				dateTo: moment('2019-07-10T04:00:00.000Z')
			};
			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();
		itShouldCallPlaceAggregateWithPlaceId();
		itShouldCallPlaceAggregateWithPlacesProperty();
		itShouldMatchDateInterval(dateBeginningToMatch, datesToMatch.dateTo);

		itShouldNotReturnAnError();
		itShouldReturnBlockedSchedules();
	});

	describe('when calling `getBlockedSchedules` without `dateTo`', () => {

		before(done => {
			stubDependencies();
			dates = {
				dateFrom: moment('2019-05-10T04:00:00.000Z')
			};
			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();
		itShouldCallPlaceAggregateWithPlaceId();
		itShouldCallPlaceAggregateWithPlacesProperty();
		itShouldMatchDateInterval(datesToMatch.dateFrom, dateEndingToMatch);

		itShouldNotReturnAnError();
		itShouldReturnBlockedSchedules();
	});

	describe('when `getPlacesByIdWithFilteredDateInterval` returns no `holidays` property', () => {

		before(done => {
			stubDependencies();

			delete aggregateResult[0].holidays;

			mockPlaceAg = {
				exec: function(callback) {
					callback(null, aggregateResult);
				}
			}

			Place.aggregate.returns(mockPlaceAg)

			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();
		itShouldCallPlaceAggregateWithPlaceId();
		itShouldCallPlaceAggregateWithPlacesProperty();
		itShouldMatchDateInterval(datesToMatch.dateFrom, datesToMatch.dateTo);

		itShouldNotReturnAnError();
		itShouldReturnBlockedSchedulesWithEmptyHolidays();
	});

	describe('when `getPlacesByIdWithFilteredDateInterval` returns no `punctualOpenings` property', () => {

		before(done => {
			stubDependencies();

			delete aggregateResult[0].punctualOpenings;

			mockPlaceAg = {
				exec: function(callback) {
					callback(null, aggregateResult);
				}
			}

			Place.aggregate.returns(mockPlaceAg);

			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();
		itShouldCallPlaceAggregateWithPlaceId();
		itShouldCallPlaceAggregateWithPlacesProperty();
		itShouldMatchDateInterval(datesToMatch.dateFrom, datesToMatch.dateTo);

		itShouldNotReturnAnError();
		itShouldReturnBlockedSchedulesWithEmptyPunctualOpenings();
	});

	describe('when `getPlacesByIdWithFilteredDateInterval` returns no `punctualClosures` property', () => {

		before(done => {
			stubDependencies();

			delete aggregateResult[0].punctualClosures;

			mockPlaceAg = {
				exec: function(callback) {
					callback(null, aggregateResult);
				}
			}

			Place.aggregate.returns(mockPlaceAg);

			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();
		itShouldCallPlaceAggregateWithPlaceId();
		itShouldCallPlaceAggregateWithPlacesProperty();
		itShouldMatchDateInterval(datesToMatch.dateFrom, datesToMatch.dateTo);

		itShouldNotReturnAnError();
		itShouldReturnBlockedSchedulesWithEmptyPunctualClosures();
	});

	describe('when `PlacegetPlacesByIdWithFilteredDateInterval` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('some error');

			mockPlaceAg = {
				exec: function (callback) {
					callback(error, null);
				}
			}
			Place.aggregate.returns(mockPlaceAg);

			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();

		itShouldReturnAnError();
	});

	describe('when `PlacegetPlacesByIdWithFilteredDateInterval` raises an ReorientationError', () => {

		before(done => {
			stubDependencies();

			// expected error
			error = new ReorientationError(
				errorCodes.MissingSchedule,
				'Can not find a schedule for specified date interval',
				null,
				404
			);

			mockPlaceAg = {
				exec: function (callback) {
					callback(error, null);
				}
			}
			Place.aggregate.returns(mockPlaceAg);

			sut(targetPlaceId, dates, tzid, (err, res) => {
				resultingError = err;
				resultingBlockedSchedules = res;
				done();
			});
		});

		after(restoreAllStubs);

		itShouldInvokePlaceAggregate();

		itShouldReturnAReorientationError();
	});

	function stubDependencies() {
		targetPlaceId = 'xx';
		dates = {
			dateFrom: moment.tz('2019-05-10T04:00:00.000Z', tzid),
			dateTo: moment.tz('2019-07-10T04:00:00.000Z', tzid)
		};
		aggregateResult = [{
			holidays: [
				"2019-07-05T04:00:00.000Z",
				"2019-07-06T04:00:00.000Z"
			],
			punctualClosures: [
				"2019-06-25T18:30:00.000Z",
				"2019-06-25T19:00:00.000Z",
			],
			punctualOpenings: [
				"2019-06-25T21:00:00.000Z",
				"2019-06-25T22:00:00.000Z",
			],
			schedules: [{
				blockedHours: {
					sun: [],
					sat: [],
					fri: [
						450,
						510,
						570,
						690,
						810,
						930,
						990,
						1050
					],
					thu: [
						450,
						510,
						570,
						690,
						810,
						930,
						990,
						1050
					],
					wed: [
						450,
						510,
						570,
						690,
						810,
						930,
						990,
						1050
					],
					tue: [
						450,
						510,
						570,
						690,
						810,
						930,
						990,
						1050
					],
					mon: [
						450,
						510,
						570,
						690,
						810,
						930,
						990,
						1050
					],
					holiday: []
				},
				hours: {
					sun: {
						open: 360,
						close: 360
					},
					sat: {
						open: 540,
						close: 1020
					},
					fri: {
						open: 420,
						close: 1140
					},
					thu: {
						open: 420,
						close: 1140
					},
					wed: {
						open: 420,
						close: 1140
					},
					tue: {
						open: 420,
						close: 1140
					},
					mon: {
						open: 420,
						close: 1140
					},
					holiday: {
						open: 360,
						close: 360
					}
				},
				openSlotAgreementAmount: {
					sun: 0,
					sat: 0,
					fri: 0,
					thu: 0,
					wed: 0,
					tue: 0,
					mon: 0,
					holiday: 0
				},
				dateFrom: moment.tz('2015-06-01T04:00:00.000Z', tzid).startOf('day').toDate(),
				dateTo: moment.tz('20019-12-31T04:00:00.000Z', tzid).endOf('day').toDate(),
				approvalDate: null,
				approvedFrom: ""
			}],
		}];

		mockPlaceAg = {
			exec: function(callback) {
				callback(null, aggregateResult);
			}
		}
		sinon.stub(Place, 'aggregate').returns(mockPlaceAg)
	}

	function restoreAllStubs() {
		Place.aggregate.restore();
	}

	function itShouldInvokePlaceAggregate() {
		it('should invoke `Place.aggregate` once', () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
	}

	function itShouldMatchDateInterval(dateFrom, dateTo) {
		it('should match the good date interval when calling `Place.aggregate`', () => {
			const aggregations = Place.aggregate.getCall(0).args[0];

			const intervalCondition = {
				$and: [
					{ $gte: ['$$item', dateFrom] },
					{ $lte: ['$$item', dateTo] }
				]
			};

			const projectStage = aggregations.find(a => a.hasOwnProperty('$project'));

			expect(projectStage.$project)
				.to.have.property('punctualClosures')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(intervalCondition);
			expect(projectStage.$project)
				.to.have.property('punctualOpenings')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(intervalCondition);
			expect(projectStage.$project)
				.to.have.property('holidays')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(intervalCondition);
		});
	}

	function itShouldCallPlaceAggregateWithPlacesProperty() {
		it('should call `Place.aggregate` and return `holidays`, `punctualClosures` and `punctualOpenings`', () => {
			const aggregations = Place.aggregate.getCall(0).args[0];

			const projectStage = aggregations.find(a => a.hasOwnProperty('$project'));
			expect(projectStage).to.exist;

			expect(projectStage.$project)
				.to.have.property('punctualClosures');
			expect(projectStage.$project)
				.to.have.property('punctualOpenings');
			expect(projectStage.$project)
				.to.have.property('holidays');
		});
	}

	function itShouldCallPlaceAggregateWithPlaceId() {
		it('should call `Place.aggregate` with the good placeId', () => {
			const aggregations = Place.aggregate.getCall(0).args[0];

			const matchStage = aggregations.find(a => a.hasOwnProperty('$match'));
			expect(matchStage).to.exist;
			expect(matchStage.$match)
				.to.have.property('placeId')
				.which.has.property('$in').which.deep.equals([targetPlaceId]);
		})
	}

	function itShouldReturnBlockedSchedules() {
		it('should return a result', () => {
			expect(resultingBlockedSchedules).to.exist;
		});
		it('should match the punctual openings', () => {
			expect(resultingBlockedSchedules.punctualOpenings).to.deep.equal(aggregateResult[0].punctualOpenings);
		});
		it('should match the punctual closures', () => {
			expect(resultingBlockedSchedules.punctualClosures).to.deep.equal(aggregateResult[0].punctualClosures);
		});
		it('should match the holidays', () => {
			expect(resultingBlockedSchedules.holidays).to.deep.equal(aggregateResult[0].holidays);
		});
	}

	function itShouldReturnBlockedSchedulesWithEmptyHolidays() {
		it('should return a result and match the blockedSchedules including an empty `holidays` property', () => {
			expect(resultingBlockedSchedules).to.exist;
			expect(resultingBlockedSchedules).to.have.property('holidays')
				.which.is.an('Array').of.length(0);
			expect(resultingBlockedSchedules).to.have.property('punctualOpenings')
				.which.is.an('Array').of.length(aggregateResult[0].punctualOpenings.length)
				.which.deep.equals(aggregateResult[0].punctualOpenings);
			expect(resultingBlockedSchedules).to.have.property('punctualClosures')
				.which.is.an('Array').of.length(aggregateResult[0].punctualClosures.length)
				.which.deep.equals(aggregateResult[0].punctualClosures);
		});
	}

	function itShouldReturnBlockedSchedulesWithEmptyPunctualOpenings() {
		it('should return a result and match the blockedSchedules including an empty `punctualOpenings` property', () => {
			expect(resultingBlockedSchedules).to.exist;
			expect(resultingBlockedSchedules).to.have.property('holidays')
				.which.is.an('Array').of.length(aggregateResult[0].holidays.length)
				.which.deep.equals(aggregateResult[0].holidays);
			expect(resultingBlockedSchedules).to.have.property('punctualOpenings')
				.which.is.an('Array').of.length(0);
			expect(resultingBlockedSchedules).to.have.property('punctualClosures')
				.which.is.an('Array').of.length(aggregateResult[0].punctualClosures.length)
				.which.deep.equals(aggregateResult[0].punctualClosures);
		});
	}

	function itShouldReturnBlockedSchedulesWithEmptyPunctualClosures() {
		it('should return a result and match the blockedSchedules including an empty `punctualClosures` property', () => {
			expect(resultingBlockedSchedules).to.exist;
			expect(resultingBlockedSchedules).to.have.property('holidays')
				.which.is.an('Array').of.length(aggregateResult[0].holidays.length);
			expect(resultingBlockedSchedules).to.have.property('punctualOpenings')
				.which.is.an('Array').of.length(aggregateResult[0].punctualOpenings.length)
				.which.deep.equals(aggregateResult[0].punctualOpenings);
			expect(resultingBlockedSchedules).to.have.property('punctualClosures')
				.which.is.an('Array').of.length(0);
		});
	}

	function itShouldNotReturnAnError() {
		it('should not return an error', () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.exist;
			expect(resultingError).to.be.an('Error');
			expect(resultingError.message).to.equal(error.message);
		});
	}

	function itShouldReturnAReorientationError() {
		it('should return an ReorientationError', () => {
			expect(resultingError).to.exist;
			expect(resultingError).to.be.instanceOf(ReorientationError);
			expect(resultingError.message).to.equal(error.message);
			expect(resultingError.code).to.equal(error.code);
			expect(resultingError.status).to.equal(error.status);
		});
	}

});
