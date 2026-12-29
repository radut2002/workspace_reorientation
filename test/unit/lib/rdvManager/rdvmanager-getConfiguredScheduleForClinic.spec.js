'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
chai.use(require('chai-things'));

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const moment = require('moment-timezone');
const i18n = require('../../../translationHelper').i18n;

// System under test
require('../../../../lib/db');
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../lib/rdvManager').getConfiguredScheduleForClinic;

describe('lib/rdvManager.js .getConfiguredScheduleForClinic()', () => {

	let resultingError, resultingResult, clinicId, scheduleId, place;

	const testData = [
		{ tzid: 'America/New_York' },
		{ tzid: 'Europe/Paris' }
	];

	before(function () {
		loggerHelper.stub();
	});

	after(function () {
		loggerHelper.restore();
	});

	testData.forEach(function (item) {
		describe('on a successfull request for tzid ' + item.tzid, function () {
			beforeEach(done => {
				//arrange
				stubDependencies(item);

				sut(clinicId, scheduleId, item.tzid, i18n, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});

			afterEach(() => {
				restoreAllStubs();
			});

			itInvokesPlaceManagerGetPlaceByIdCorrectly();
			itDoesNotReturnAnError();
			itIncludesResultWithProperty('dayShortName');
			itIncludesResultWithProperty('opensAt');
			itIncludesResultWithProperty('closesAt');
			itIncludesResultWithProperty('openSlotAgreementAmount');
			itIncludesResultWithProperty('patientLimit');
			itIncludesResultWithProperty('unknownPatientLimit');
			itIncludesResultWithProperty('hours');
			itIncludesResultWithProperty('blockedHours');
			itShouldReturnTheSoonestPossibleEffectiveDate(item.tzid);
			itIncludesResultWithPropertyAndAllKeys('schedule', ["placeId", "rdvs"]);
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'sun');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'mon');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'tue');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'wed');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'thu');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'fri');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'sat');
			itIncludesResultWithAnItemWithPropertyAndValue('dayShortName', 'holiday');
		});
	});

	describe('on downstream error from `placeManager.getPlaceById`', () => {

		const error = new Error('some error');

		beforeEach(done => {
			sinon.stub(placeManager, 'getPlaceById')
				.callsFake((clinicId, select, i18n, callback) => {
					callback(error);
				});

			sut(clinicId, scheduleId, 'America/New_York', i18n, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		afterEach(() => {
			restoreAllStubs();
		});

		itInvokesPlaceManagerGetPlaceByIdCorrectly();
		itResultsInErrorMessage('some error');
	});

	describe('when no schedule is found', () => {

		beforeEach(done => {
			//arrange
			const tzid = 'America/New_York';
			stubDependencies({ tzid: tzid });
			scheduleId = 'not_an_existing_id';

			sut(clinicId, scheduleId, tzid, i18n, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		afterEach(() => {
			restoreAllStubs();
		});

		itInvokesPlaceManagerGetPlaceByIdCorrectly();
		itCallsBackWithTheReorientationError(errorCodes.MissingSchedule);
		itDoesNotRetrunAResult();
	});

	function stubDependencies(item) {
		clinicId = '00';
		scheduleId = 'xx';
		place = {
			placeId: clinicId,
			schedules: [{
				_id: 'xx',
				hours: {
					sun: { open: 480, close: 960 },
					sat: { open: 480, close: 960 },
					fri: { open: 480, close: 1200 },
					thu: { open: 480, close: 1200 },
					wed: { open: 480, close: 1200 },
					tue: { open: 480, close: 1200 },
					mon: { open: 480, close: 1200 },
					holiday: { open: 540, close: 900 }
				},
				blockedHours: {
					sun: [360],
					sat: [360],
					fri: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					thu: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					wed: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					tue: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					mon: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					holiday: [570, 630, 690, 810]
				},
				openSlotAgreementAmount: {
					sun: 1,
					sat: 1,
					fri: 3,
					thu: 3,
					wed: 3,
					tue: 3,
					mon: 3,
					holiday: 1
				},
				multipleSlots: {
					mon: [],
					tue: [],
					wed: [],
					thu: [],
					fri: [],
					sat: [],
					sun: [],
					holiday: []
				},
				dateFrom: moment.tz(item.tzid).add(-10, 'days').startOf('day').toDate(),
				dateTo: moment.tz(item.tzid).add(10, 'days').endOf('day').toDate(),
				patientLimit: 0,
				unknownPatientLimit: 0
			}, {
				_id: 'yy',
				hours: {
					sun: { open: 520, close: 960 },
					sat: { open: 480, close: 960 },
					fri: { open: 480, close: 1200 },
					thu: { open: 480, close: 1200 },
					wed: { open: 480, close: 1200 },
					tue: { open: 480, close: 1200 },
					mon: { open: 480, close: 1200 },
					holiday: { open: 540, close: 900 }
				},
				blockedHours: {
					sun: [360],
					sat: [360],
					fri: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					thu: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					wed: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					tue: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					mon: [510, 570, 630, 690, 810, 930, 990, 1050, 1170],
					holiday: [570, 630, 690, 810]
				},
				openSlotAgreementAmount: {
					sun: 1,
					sat: 1,
					fri: 3,
					thu: 3,
					wed: 3,
					tue: 3,
					mon: 3,
					holiday: 1
				},
				dateFrom: moment.tz(item.tzid).add(11, 'days').startOf('day').toDate(),
				dateTo: moment.tz(item.tzid).add(25, 'days').endOf('day').toDate(),
				patientLimit: 0,
				unknownPatientLimit: 0
			}]
		};

		sinon.stub(placeManager, 'getPlaceById').callsFake((clinicId, select, i18n, callback) => callback(null, place));
	}

	function restoreAllStubs() {
		placeManager.getPlaceById.restore();
	}

	function itInvokesPlaceManagerGetPlaceByIdCorrectly() {
		it('invokes `placeManager.getPlaceById` with specified clinicId', () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnceWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itDoesNotReturnAnError() {
		it('does not return an error', () => {
			expect(resultingError).to.be.null;
		});
	}
	function itDoesNotRetrunAResult() {
		it('does not retrun a result', () => {
			expect(resultingResult).to.not.exist;
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itIncludesResultWithPropertyAndAllKeys(property, keys) {
		it(`includes timeslots calculation based on schedule result in ${property} collection with all items with keys ${keys}`, () => {
			expect(resultingResult)
				.to.all.satisfy(function (item) {
					var exist = true;
					keys.forEach(key => {
						item[property].forEach(x => {
							exist &= x.hasOwnProperty(key);
						});
					});
					return exist;
				});
		});
	}

	function itIncludesResultWithProperty(property) {
		it(`includes result with property ${property}`, () => {
			expect(resultingResult).to.all.have.property(property);
		});
	}

	function itIncludesResultWithAnItemWithPropertyAndValue(property, value) {
		it(`includes result with property ${property} set to ${value}`, () => {
			expect(resultingResult.map(item => (item[property]))).to.include(value);
		});
	}

	function itShouldReturnTheSoonestPossibleEffectiveDate(tzid) {
		itIncludesResultWithProperty('soonestPossibleEffectiveDate');
		it('should get the last `dateFrom` in the schedules for the `soonestPossibleEffectiveDate`', () => {
			expect(resultingResult)
				.to.all.satisfy(item => {
					return item.soonestPossibleEffectiveDate.format('YYYY-MM-DD') === moment.tz(place.schedules[place.schedules.length - 1].dateFrom, tzid).format('YYYY-MM-DD');
				});
		})
	}

	function itCallsBackWithTheReorientationError(error) {
		it('calls back with the error', () => {
			expect(resultingError.code).to.equal(error);
		});
	}
});
