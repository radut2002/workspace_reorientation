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
const moment = require('moment-timezone');
moment.tz.setDefault("America/New_York");

const i18n = require('../../../translationHelper').i18n;
const clinicsData = require('../clinicsData.json');
const testDataHolidays = [
	{
		"description": "schedule for current day",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "schedule for day which is an holiday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "schedule for day which is an holiday in the past",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "schedule for current day",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/Halifax"
	},
	{
		"description": "schedule for day which is an holiday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/Halifax"
	},
	{
		"description": "schedule for day which is an holiday in the past",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/Halifax"
	},
	{
		"description": "schedule for current day",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": "schedule for day which is an holiday",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": "schedule for day which is an holiday in the past",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	}
];
testDataHolidays[0].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[1].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[2].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[3].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[4].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[5].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[6].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[7].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };
testDataHolidays[8].clinics[0].schedules[0].hours.holiday = { "open": 360, "close": 720 };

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

	testDataHolidays.forEach((item, i) => {
		describe(`on a successfull request for ${item.description} in timezone ${item.tzid}`, () => {
			switch (i) {
				case 0: //a holiday on same day
				case 3:
				case 6:
					item.previewDate = moment.tz(item.tzid).format('YYYY-MM-DD');
					item.clinics[0].holidays.push(moment.tz(item.previewDate, item.tzid).startOf('day').toISOString());
					break;
				case 1: //a holiday 5 days later
				case 4:
				case 7:
					item.previewDate = moment.tz(item.tzid).add(5, 'days').format('YYYY-MM-DD')
					item.clinics[0].holidays.push(moment.tz(item.previewDate, item.tzid).startOf('day').toISOString());
					break;
				case 2: //a holiday 5 days before
				case 5:
				case 8:
					item.previewDate = moment.tz(item.tzid).subtract(5, 'days').format('YYYY-MM-DD')
					item.clinics[0].holidays.push(moment.tz(item.previewDate, item.tzid).startOf('day').toISOString());
					break;
				default:
					break;
			}
			item.clinics[0].schedules[0].dateFrom = moment.tz(item.tzid).add(-10, 'days').startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment.tz(item.tzid).add(10, 'days').endOf('day').toDate();

			before(done => {
				stubDependencies(item);
				clinicIds = item.clinics.map(x => x.placeId);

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
			itShouldReturnPropertiesInResponse(0, ['nbTimeSlotOpenNormally']);
			itShouldReturnNbTimeSlotOpenNormally(0, 12);    // Because holiday is open from 8h00 to 12h00

			switch (i) {
				case 0: //schedule on same day
				case 3:
				case 6:
					itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'holidayEvents');
					itIncludesResultArrayWithPropertyAndAllKeys(0, 'holidayEvents', ['date', 'cannotBeAHoliday', 'isAHoliday', 'reason']);
					it('includes holidayEvents collection that does include a reason set to not_possible, date set to preview date and cannotBeAHoliday set to true', () => {
						expect(resultingResult[0].holidayEvents)
							.to.all.satisfy((evt) => {
								return moment.tz(item.previewDate, item.tzid).isSame(evt.date, 'day')
									&& evt.cannotBeAHoliday
									&& evt.reason === i18n.__('_PLACEMANAGEMENT_PREVIEW_TABLE_BTN_CONVERT_TOOLTIP_NOT_POSSIBLE');
							});
					});
					break;
				case 1: //a holiday 5 days later
				case 4:
				case 7:
					itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'holidayEvents');
					itIncludesResultArrayWithPropertyAndAllKeys(0, 'holidayEvents', ['date', 'cannotBeAHoliday', 'isAHoliday', 'reason']);
					it('includes holidayEvents collection that does include a reason set to not_possible, date set to preview date and cannotBeAHoliday set to true', () => {
						expect(resultingResult[0].holidayEvents)
							.to.all.satisfy((evt) => {
								return moment.tz(item.previewDate, item.tzid).isSame(evt.date, 'day')
									&& evt.cannotBeAHoliday
									&& evt.reason === i18n.__('_PLACEMANAGEMENT_PREVIEW_TABLE_BTN_CONVERT_TOOLTIP_ALREADY_CONVERTED');
							});
					});
					break;
				case 2: //a holiday 5 days before
				case 5:
				case 8:
					itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'holidayEvents');
					itIncludesResultArrayWithPropertyAndAllKeys(0, 'holidayEvents', ['date', 'cannotBeAHoliday', 'isAHoliday', 'reason']);
					it('includes holidayEvents collection that does include a reason set to not_possible, date set to preview date and cannotBeAHoliday set to true', () => {
						expect(resultingResult[0].holidayEvents)
							.to.all.satisfy((evt) => {
								return moment.tz(item.previewDate, item.tzid).isSame(evt.date, 'day')
									&& evt.cannotBeAHoliday
									&& evt.reason === i18n.__('_PLACEMANAGEMENT_PREVIEW_TABLE_BTN_CONVERT_TOOLTIP_ALREADY_CONVERTED');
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
		fake7am = moment.tz(item.tzid).set({ hour: 7, minute: 0, second: 0 });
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

	function itIncludesResultArrayWithPropertyThatIsNotEmpty(index, property) {
		it(`includes appointments calculation based on schedule result in ${property} collection with items for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index])
				.to.have.ownProperty(property)
				.which.to.be.an('array').that.is.not.empty;
		});
	}

	function itIncludesResultArrayWithPropertyAndAllKeys(index, property, keys) {
		it(`includes appointments calculation based on schedule result in ${property} collection with all items with keys ${keys} for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index][property])
				.to.have.all.deep.keys(keys);
		});
	}

	function itShouldReturnPropertiesInResponse(index, properties) {
		properties.forEach((prop) => {
			it(`should return "${prop}" property in the response for clinic no. "${index + 1}"`, () => {
				expect(resultingResult[index]).to.have.property(prop);
			});
		});
	}

	function itShouldReturnNbTimeSlotOpenNormally(index, nbOfTimeslot) {
		it(`should return "${nbOfTimeslot}" time slots open normally for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index].nbTimeSlotOpenNormally).to.equal(nbOfTimeslot);
		});
	}
});
