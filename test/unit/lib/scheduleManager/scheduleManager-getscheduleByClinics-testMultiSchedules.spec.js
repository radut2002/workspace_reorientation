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
const testHelper = require('../stubHelper');

// System under test
require('../../../../lib/db');
const placeManager = require('../../../../lib/placeManager');
const Rdv = require('mongoose').model('Rdv');
const userManager = require('../../../../lib/userManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const sut = require('../../../../lib/scheduleManager').getScheduleByClinics;
var moment = require('moment-timezone');
moment.tz.setDefault("America/New_York");

const i18n = require('../../../translationHelper').i18n;
const clinicsData = require('../clinicsData.json');
const testDataForMultiSchedule = [
	{
		"description": " For schedule change on sunday with all timeslots closed on Saturday and opened on sunday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": " For schedule change on sunday with all timeslots opens on Saturday and closed on sunday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": " For schedule change on sunday with all timeslots closed on Saturday and opened on sunday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": " For schedule change on sunday with all timeslots opens on Saturday and closed on sunday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
];
//Have Fist schedule set
//Duplicate schedules first
testDataForMultiSchedule[0].clinics[0].schedules.push(JSON.parse(JSON.stringify(testDataForMultiSchedule[0].clinics[0].schedules[0])));
testDataForMultiSchedule[1].clinics[0].schedules.push(JSON.parse(JSON.stringify(testDataForMultiSchedule[0].clinics[0].schedules[0])));
testDataForMultiSchedule[2].clinics[0].schedules.push(JSON.parse(JSON.stringify(testDataForMultiSchedule[0].clinics[0].schedules[0])));
testDataForMultiSchedule[3].clinics[0].schedules.push(JSON.parse(JSON.stringify(testDataForMultiSchedule[0].clinics[0].schedules[0])));

testDataForMultiSchedule[0].clinics[0].schedules[0].hours.sat = { "open": 360, "close": 360 };
testDataForMultiSchedule[1].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 1020 };
testDataForMultiSchedule[2].clinics[0].schedules[0].hours.sat = { "open": 540, "close": 1020 };
testDataForMultiSchedule[3].clinics[0].schedules[0].hours.sun = { "open": 360, "close": 360 };

describe('scheduleManager.getScheduleByClinics()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let clinicIds = [], selectedComplaintId = "2020", useSupportPandemicClinics = true, resultingError, resultingResult, clock, fake7am;
	let checkForTimeslotAvailability = false;

	testDataForMultiSchedule.forEach((item, i) => {
		describe('on a successfull request' + item.description + ' in timezone ' + item.tzid, () => {

			var saturdayOpenAt, saturdayCloseAt, sundayOpenAt, sundayCloseAt;

			switch (i) {
				case 0: //Saturday
				case 2:
					item.previewDate = moment.tz(item.tzid).day(6);
					item.clinics[0].schedules[0].dateFrom = item.previewDate.clone().add(-10, 'days').startOf('day').toDate();
					item.clinics[0].schedules[0].dateTo = item.previewDate.clone().endOf('day').toDate();
					item.clinics[0].schedules[1].dateFrom = item.previewDate.clone().add(1, 'days').startOf('day').toDate();
					item.clinics[0].schedules[1].dateTo = item.previewDate.clone().add(10, 'days').endOf('day').toDate();
					saturdayOpenAt = moment(item.previewDate).set({
						hour: item.clinics[0].schedules[0].hours['sat'].open / 60,
						minute: item.clinics[0].schedules[0].hours['sat'].open % 60,
						second: 0,
						millisecond: 0
					});
					saturdayCloseAt = moment(item.previewDate).set({
						hour: item.clinics[0].schedules[0].hours['sat'].close / 60,
						minute: item.clinics[0].schedules[0].hours['sat'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				case 1: //Sunday
				case 3:
					item.previewDate = moment.tz(item.tzid).day(0);
					item.clinics[0].schedules[0].dateFrom = item.previewDate.clone().add(-10, 'days').startOf('day').toDate();
					item.clinics[0].schedules[0].dateTo = item.previewDate.clone().endOf('day').toDate();
					item.clinics[0].schedules[1].dateFrom = item.previewDate.clone().add(1, 'days').startOf('day').toDate();
					item.clinics[0].schedules[1].dateTo = item.previewDate.clone().add(10, 'days').endOf('day').toDate();
					sundayOpenAt = moment(item.previewDate).set({
						hour: item.clinics[0].schedules[0].hours['sun'].open / 60,
						minute: item.clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayCloseAt = moment(item.previewDate).set({
						hour: item.clinics[0].schedules[0].hours['sun'].close / 60,
						minute: item.clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				default:
					break;
			}

			before(done => {
				//arrange
				stubDependencies(item);

				clinicIds = item.clinics.map(x => x.placeId);
				item.clinics[0].ownPatientOnly = false;

				sut(clinicIds, item.user, item.previewDate, item.nbrDays, i18n, item.tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability,(err, result) => {
					resultingError = err;
					resultingResult = result;

					done();
				});
			});

			after(restoreAllStubs);

			testHelper.itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly(placeManager);
			testHelper.itShouldCallRdvAggregateCorrectly(Rdv);
			testHelper.itShouldCallUserManagerGetAllUsersNormally(userManager);
			testHelper.itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsCorrectly(exclusionBlocManager);
			itDoesNotReturnAnError();

			switch (i) {
				case 0: //All timeslots are closed
				case 3:
					it('includes appointments with rdvs collection empty for the saturday or sunday', () => {
						//first filter result of saturday only (resultingResult[0].rdvs includes two days)
						var begin = moment(item.previewDate).startOf('day');
						var end = moment(item.previewDate).endOf('day');
						var filteredResult = resultingResult[0].rdvs.filter(function (item) {
							return moment(item.time).isBetween(begin, end);
						});

						//check if filtered result is empty
						expect(filteredResult)
							.which.to.be.an('array').that.is.empty;
					});
					break;
				case 1: //All timeslots are opened (Sunday)
					it('includes appointments with rdvs collection for the sunday', () => {
						//first filter result of saturday only (resultingResult[0].rdvs includes two days)
						var begin = moment(item.previewDate).startOf('day');
						var end = moment(item.previewDate).endOf('day');
						var filteredResult = resultingResult[0].rdvs.filter(function (item) {
							return moment(item.time).isBetween(begin, end);
						});
						//check if filtered result is within opening hours
						expect(filteredResult)
							.to.all.satisfy(function (item) {
								var tocheck = moment(item.time);
								return tocheck.isBetween(sundayOpenAt, sundayCloseAt, 'minutes', '[]') && item.timeSlots[0].status == 'available';
							});
					});
					break;
				case 2: //All timeslots are opened (Saturday)
					it('includes appointments with rdvs collection for the saturday', () => {
						//first filter result of saturday only (resultingResult[0].rdvs includes two days)
						var begin = moment(item.previewDate).startOf('day');
						var end = moment(item.previewDate).endOf('day');
						var filteredResult = resultingResult[0].rdvs.filter(function (item) {
							return moment(item.time).isBetween(begin, end);
						});
						//check if filtered result is within opening hours
						expect(filteredResult)
							.to.all.satisfy(function (item) {
								var tocheck = moment(item.time);
								return tocheck.isBetween(saturdayOpenAt, saturdayCloseAt, 'minutes', '[]') && item.timeSlots[0].status == 'available';
							});
					});
					break;
				default:
					break;
			}
		});
	});

	function stubClock(item) {
		// set clock to 7:00 AM for current date
		fake7am = moment.tz(item.previewDate, item.tzid).set({ hour: 7, minute: 0, second: 0 });
		clock = sinon.useFakeTimers({
			now: fake7am.toDate(),
			shouldAdvanceTime: true
		});
	}

	function stubDependencies(item) {
		stubClock(item);
		testHelper.stubPlaceManagerGetPlacesByIdWithFilteredDateInterval(placeManager, item.clinics);
		testHelper.stubExclusionBlocManagerGetAllExclusionBlockDetails(exclusionBlocManager, item.clinics[0].excludedPathologies);
		testHelper.stubRdvAggregate(Rdv, item.events);
		testHelper.stubUserManagerGetAllUsers(userManager, []);
	}

	function restoreAllStubs() {
		placeManager.getPlacesByIdWithFilteredDateInterval.restore();
		exclusionBlocManager.getAllExclusionBlockDetails.restore();
		Rdv.aggregate.restore();
		userManager.getAllUsers.restore();
		clock.restore();
	}


	function itDoesNotReturnAnError() {
		it('does not return an error', () => {
			expect(resultingError).to.be.null;
		});
	}
});
