'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const errorCodes = require('../../../../lib/errorCodes');
const tzid = "America/New_York";
var moment = require('moment-timezone');
moment.tz.setDefault(tzid);

// System under test
const placeManager = require('../../../../lib/placeManager');
const mongoose = require('mongoose');
const Place = mongoose.model('Place');
const sut = placeManager.getPlacesByIdWithFilteredDateInterval;

describe('placeManager.getPlacesByIdWithFilteredDateInterval()', () => {
	var checkForMissingSchedule, useSupportPandemicClinics, schedule1, schedule2, place, places, placeId, placeIds, interval, error, resultingError, resultingPlaces;
	var mockPlaceAggreateArg;
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 5 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(5);
	});

	describe('when Place.aggregate returns an error', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some low-level error when calling `Place.aggregate`.');
			mockPlaceAggreateArg = {
				exec: function (callback) {
					callback(error);
				}
			}

			Place.aggregate.returns(mockPlaceAggreateArg);

			sut(
				placeIds,
				interval,
				checkForMissingSchedule,
				useSupportPandemicClinics,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceAggreateCorrectly();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();
	});

	describe('when Place.aggregate with no schedules found returns an error', () => {
		before(done => {
			stubDependencies();
			place.schedules = [];

			mockPlaceAggreateArg = {
				exec: function (callback) {
					callback(null, places);
				}
			}

			Place.aggregate.returns(mockPlaceAggreateArg);

			sut(
				placeIds,
				interval,
				checkForMissingSchedule,
				useSupportPandemicClinics,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceAggreateCorrectly();
		itCallsBackWithTheReorientationError(errorCodes.MissingSchedule);
		itDoesNotResultInPlaces();
	});

	describe('when Place.aggregate with a day in the interval is not covered by the schedules returns an error', () => {
		before(done => {
			stubDependencies();

			place.schedules.pop();

			mockPlaceAggreateArg = {
				exec: function (callback) {
					callback(null, places);
				}
			}

			Place.aggregate.returns(mockPlaceAggreateArg);

			sut(
				placeIds,
				interval,
				checkForMissingSchedule,
				useSupportPandemicClinics,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceAggreateCorrectly();
		itCallsBackWithTheReorientationError(errorCodes.MissingSchedule);
		itDoesNotResultInPlaces();
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			mockPlaceAggreateArg = {
				exec: function (callback) {
					callback(null, places);
				}
			}

			Place.aggregate.returns(mockPlaceAggreateArg);

			sut(
				placeIds,
				interval,
				checkForMissingSchedule,
				useSupportPandemicClinics,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceAggreateCorrectly();
		itDoesNotResultsInAnError();
		itCallsBackWithPlace();
	});

	function stubDependencies() {
		checkForMissingSchedule = true;
		useSupportPandemicClinics = false;
		placeId = '10';
		placeIds = ['10', '20'];
		places =  [];
		interval = {
			dateFrom: moment().startOf('day'),
			dateTo:moment().startOf('day').add(1, 'day')
		}

		// Place
		schedule1 = {
			_id: "5e18882fb5a5b8167d9eb520",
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
			dateFrom: moment('2015-06-01T04:00:00.000Z').startOf('day').toDate(),
			dateTo: moment().endOf('day').toDate(),
			approvalDate: Date.now(),
			approvedFrom: "someuser"
		};
		schedule2 = {
			_id: "5e18882fb5a5b8167d9eb521",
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
			dateFrom: moment().startOf('day').add(1, 'day').toDate(),
			dateTo: new Date(8640000000000000),
			approvalDate: Date.now(),
			approvedFrom: "someuser"
		};
		place = {
			placeId: placeId,
			schedules:[],
			plannedHours: []
		};
		place.schedules.push(schedule1)
		place.schedules.push(schedule2);
		places.push(place);
		var placeDuplicate = JSON.parse(JSON.stringify(place));
		placeDuplicate.id = '20';
		places.push(placeDuplicate);
		sinon.stub(Place, 'aggregate');
	}

	function restoresAllStubs() {
		Place.aggregate.restore();
	}

	function itInvokesPlaceAggreateCorrectly() {
		it('invokes `Place.aggreate` correctly', () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});
	}

	function itDoesNotResultInPlaces() {
		it('does not result in places', () => {
			expect(resultingPlaces).to.not.exist;
		});
	}

	function itCallsBackWithTheReorientationError(error) {
		it('calls back with the error', () => {
			expect(resultingError.code).to.equal(error);
		});
	}

	function itDoesNotResultsInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itCallsBackWithPlace() {
		it('calls back with the place', () => {
			expect(resultingPlaces).to.exist;
		});
	}
});