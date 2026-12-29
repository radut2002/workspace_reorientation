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
const Place = require('mongoose').model('Place');

// System under test
const sut = require('../../../../lib/placeManager').applyPlannedHours;

describe('lib/placeManager.js .applyPlannedHours()', () => {
	let schedule, plannedHours, place, placeId, effectiveDate, userEmail;
	let error, resultingError, resultingPlaces;
	let mockPlaceFindOneArg, mockPlaceFindOneAndUpdateFirstCallArg, mockPlaceFindOneAndUpdateSecondCallArg;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 6 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(6);
	});

	describe('when Place.findOne returns an error', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some low-level error when calling `Place.findOne`.');
			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(error);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itDoesNotInvokePlaceFindOneAndUpdate();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOne with no plannedHours found returns an error', () => {
		before(done => {
			stubDependencies();
			place.plannedHours = [];

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itDoesNotInvokePlaceFindOneAndUpdate();
		itCallsBackWithTheReorientationError(errorCodes.MissingPlannedHours);
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOne with no schedules found returns an error', () => {
		before(done => {
			stubDependencies();
			place.schedules = [];

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itDoesNotInvokePlaceFindOneAndUpdate();
		itCallsBackWithTheReorientationError(errorCodes.ConflictWithSchedules);
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOne with more than one schedule found returns an error', () => {
		before(done => {
			stubDependencies();
			place.schedules.push(JSON.parse(JSON.stringify(place.schedules[0])));
			place.schedules[1]._id = "5e18882fb5a5b8167d9eb521";

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itDoesNotInvokePlaceFindOneAndUpdate();
		itCallsBackWithTheReorientationError(errorCodes.ConflictWithSchedules);
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOne with no schedule and plannedHours returns an error', () => {
		before(done => {
			stubDependencies();
			place.schedules = null;
			place.plannedHours = null;

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itDoesNotInvokePlaceFindOneAndUpdate();
		itCallsBackWithTheReorientationError(errorCodes.MissingPlannedHoursOrSchedule);
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOne with an empty schedule and an empty plannedHours returns an error', () => {
		before(done => {
			stubDependencies();
			place.schedules = [];
			place.plannedHours = [];

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itDoesNotInvokePlaceFindOneAndUpdate();
		itCallsBackWithTheReorientationError(errorCodes.MissingPlannedHoursOrSchedule);
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOneAndUpdate returns an error on first call', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some low-level error on first call of `Place.findOneAndUpdate`.');

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateFirstCallArg = {
				exec: function (callback) {
					callback(error);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);
			Place.findOneAndUpdate.onCall(0).returns(mockPlaceFindOneAndUpdateFirstCallArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itInvokePlaceFindOneAndUpdateOnce();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOneAndUpdate returns an error on second call', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some low-level error on second call of \'Place.findOneAndUpdate\'.');

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateFirstCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateSecondCallArg = {
				exec: function (callback) {
					callback(error, null);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);
			Place.findOneAndUpdate.onCall(0).returns(mockPlaceFindOneAndUpdateFirstCallArg);
			Place.findOneAndUpdate.onCall(1).returns(mockPlaceFindOneAndUpdateSecondCallArg);

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itInvokePlaceFindOneAndUpdateTwice();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOneAndUpdate returns an error on third call', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some low-level error on third call of \'Place.findOneAndUpdate\'.');

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateFirstCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateSecondCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);
			Place.findOneAndUpdate.onCall(0).returns(mockPlaceFindOneAndUpdateFirstCallArg);
			Place.findOneAndUpdate.onCall(1).returns(mockPlaceFindOneAndUpdateSecondCallArg);
			Place.findOneAndUpdate.onCall(2).callsFake((match, update, callback) => callback(error));

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itInvokePlaceFindOneAndUpdateThrice();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();
	});

	describe('when Place.findOneAndUpdate returns an error on fourth call', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some low-level error on fourth call of \'Place.findOneAndUpdate\'.');

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateFirstCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateSecondCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);
			Place.findOneAndUpdate.onCall(0).returns(mockPlaceFindOneAndUpdateFirstCallArg);
			Place.findOneAndUpdate.onCall(1).returns(mockPlaceFindOneAndUpdateSecondCallArg);
			Place.findOneAndUpdate.onCall(2).callsFake((match, update, callback) => callback(null, place));
			Place.findOneAndUpdate.onCall(3).callsFake((match, update, callback) => callback(error));

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itInvokePlaceFindOneAndUpdateFourTimes();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			mockPlaceFindOneArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateFirstCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			mockPlaceFindOneAndUpdateSecondCallArg = {
				exec: function (callback) {
					callback(null, place);
				}
			}

			Place.findOne.returns(mockPlaceFindOneArg);
			Place.findOneAndUpdate.onCall(0).returns(mockPlaceFindOneAndUpdateFirstCallArg);
			Place.findOneAndUpdate.onCall(1).returns(mockPlaceFindOneAndUpdateSecondCallArg);
			Place.findOneAndUpdate.onCall(2).callsFake((match, update, callback) => callback(null, place));
			Place.findOneAndUpdate.onCall(3).callsFake((match, update, callback) => callback(null, place));

			sut(
				placeId,
				userEmail,
				effectiveDate,
				tzid,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itInvokesPlaceFindOneCorrectly();
		itInvokePlaceFindOneAndUpdateFourTimes();
		itDoesNotResultsInAnError();
		itCallsBackWithPlace();
	});

	function stubDependencies() {
		placeId = '10';
		userEmail = 'someEmail';
		effectiveDate = moment().startOf('day').add(3, 'day').toDate();

		// Place
		schedule = {
			_id: mongoose.Types.ObjectId("5e18882fb5a5b8167d9eb520"),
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
			patientLimit: {
				sun: 0,
				sat: 0,
				fri: 0,
				thu: 0,
				wed: 0,
				tue: 0,
				mon: 0,
				holiday: 0
			},
			orpahnPatientLimit: {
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
			dateTo: moment.tz().year(9998).endOf("year").toDate(),
			approvalDate: Date.now(),
			approvedFrom: "someuser"
		};
		plannedHours = {
			_id: mongoose.Types.ObjectId("5e18882fb5a5b8167d9eb520"),
			hours: {
				mon: {
					open: 480,
					close: 600
				},
				tue: {
					open: 480,
					close: 600
				},
				wed: {
					open: 480,
					close: 600
				},
				thu: {
					open: 480,
					close: 600
				},
				fri: {
					open: 480,
					close: 600
				},
				sat: {
					open: 480,
					close: 600
				},
				sun: {
					open: 480,
					close: 600
				},
				holiday: {
					open: 360,
					close: 360
				}
			},
			blockedHours: {
				mon: [510],
				tue: [],
				wed: [],
				thu: [],
				fri: [],
				sat: [],
				sun: [],
				holiday: []
			},
			modificationApplied: false,
			openSlotAgreementAmount: {
				mon: 1,
				tue: 1,
				wed: 1,
				thu: 1,
				fri: 1,
				sat: 1,
				sun: 1,
				holiday: 1
			},
			patientLimit: {
				mon: 1,
				tue: 1,
				wed: 1,
				thu: 1,
				fri: 1,
				sat: 1,
				sun: 1,
				holiday: 1
			},
			unknownPatientLimit: {
				mon: 1,
				tue: 1,
				wed: 1,
				thu: 1,
				fri: 1,
				sat: 1,
				sun: 1,
				holiday: 1
			},
			timeSlotsChangesCount: {
				mon: 1,
				tue: 0,
				wed: 0,
				thu: 0,
				fri: 0,
				sat: 0,
				sun: 0,
				holiday: 0
			},
			effectiveDate: effectiveDate,
			modifiedAt: "2020-01-10T14:20:31.142Z",
			modifiedBy: "donald.vear@logibec.com"
		};
		place = {
			placeId: '10',
			schedules: [],
			plannedHours: []
		};
		place.schedules.push(schedule);
		place.plannedHours.push(plannedHours);

		sinon.stub(Place, 'findOne');
		sinon.stub(Place, 'findOneAndUpdate');
	}

	function restoresAllStubs() {
		Place.findOne.restore();
		Place.findOneAndUpdate.restore();
	}

	function itInvokesPlaceFindOneCorrectly() {
		it('invokes \'Place.findOne\' correctly', () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
	}

	function itInvokePlaceFindOneAndUpdateOnce() {
		it('invokes \'Place.findOneAndUpdate\' once', () => {
			expect(Place.findOneAndUpdate).to.have.been.calledOnce;
		});
	}

	function itInvokePlaceFindOneAndUpdateTwice() {
		it('invokes \'Place.findOneAndUpdate\' twice', () => {
			expect(Place.findOneAndUpdate).to.have.callCount(2);
		});
	}

	function itInvokePlaceFindOneAndUpdateThrice() {
		it('invokes \'Place.findOneAndUpdate\' thrice', () => {
			expect(Place.findOneAndUpdate).to.have.callCount(3);
		});
	}

	function itInvokePlaceFindOneAndUpdateFourTimes() {
		it('invokes \'Place.findOneAndUpdate\' four times', () => {
			expect(Place.findOneAndUpdate).to.have.callCount(4);
		});
	}

	function itDoesNotInvokePlaceFindOneAndUpdate() {
		it('does not invoke \'Place.findOneAndUpdate\'', () => {
			expect(Place.findOneAndUpdate).to.not.have.been.called;
		});
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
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

});