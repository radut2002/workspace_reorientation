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
const AUTOMATIC_CLOSURE_DELAY_VALUES = require('../../../../lib/utils').AUTOMATIC_CLOSURE_DELAY_VALUES;

// Librairies
require('../../../../lib/db');
const roleTypes = require('../../../../lib/roles').roleTypes;
const placeManager = require('../../../../lib/placeManager');
const userManager = require('../../../../lib/userManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const Rdv = require('mongoose').model('Rdv');
const moment = require('moment-timezone');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);
const i18n = require('../../../translationHelper').i18n;

// System under test
const sut = require('../../../../lib/scheduleManager').getScheduleByClinics;

const clinicsData = require('../clinicsData.json');
const testData = {
	"description": "schedule for day with automatic closure delay",
	"user": {
		"email": "email@organisation.com",
		"role": roleTypes.INFTRIAGE
	},
	"previewDate": null,
	"nbrDays": 1,
	"clinics": JSON.parse(JSON.stringify(clinicsData)),
	"events": [],
	"tzid": tzid
};
//first, no blockedHours for each day
testData.clinics[0].schedules[0].blockedHours.mon = [];
testData.clinics[0].schedules[0].blockedHours.tue = [];
testData.clinics[0].schedules[0].blockedHours.wed = [];
testData.clinics[0].schedules[0].blockedHours.thu = [];
testData.clinics[0].schedules[0].blockedHours.fri = [];
testData.clinics[0].schedules[0].blockedHours.sun = [];
testData.clinics[0].schedules[0].blockedHours.sat = [];
//second, same opening/closing for each day
testData.clinics[0].schedules[0].hours.mon = {"open": 420, "close": 1140};
testData.clinics[0].schedules[0].hours.tue = {"open": 420, "close": 1140};
testData.clinics[0].schedules[0].hours.wed = {"open": 420, "close": 1140};
testData.clinics[0].schedules[0].hours.thu = {"open": 420, "close": 1140};
testData.clinics[0].schedules[0].hours.fri = {"open": 420, "close": 1140};
testData.clinics[0].schedules[0].hours.sun = {"open": 420, "close": 1140};
testData.clinics[0].schedules[0].hours.sat = {"open": 420, "close": 1140};
//dates
testData.previewDate = moment.tz(testData.tzid);
testData.clinics[0].schedules[0].dateFrom = testData.previewDate.clone().add(-1, 'days').startOf('day').toDate();
testData.clinics[0].schedules[0].dateTo = testData.previewDate.clone().add(1, 'days').endOf('day').toDate();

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

	AUTOMATIC_CLOSURE_DELAY_VALUES.forEach((item, i) => {
		describe(`on a successfull request for ${item} min delay in timezone ${testData.tzid}`, () => {
			selectedComplaintId = "2020";
			useSupportPandemicClinics = true;

			let toTest = JSON.parse(JSON.stringify(testData));
			toTest.clinics[0].automaticClosureDelay = item;
			let timeSlotClosedBegin = moment.tz(toTest.tzid).set({hour: 7, minute: 0, second: 0});
			let timeSlotClosedEnd = moment.tz(toTest.tzid).set({hour: 7, minute: 0, second: 0}).add(item, 'minutes');

			before(done => {
				//arrange
				stubDependencies(toTest);

				clinicIds = toTest.clinics.map(x => x.placeId);
				toTest.clinics[0].ownPatientOnly = false;

				sut(clinicIds, toTest.user, toTest.previewDate, toTest.nbrDays, i18n, toTest.tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability,(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});

			after(restoreAllStubs);

			// `placeManager.getPlacesByIdWithFilteredDateInterval`
			testHelper.itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly(placeManager);

			// `exclusionBlocManager.getAllExclusionBlocDetails`
			testHelper.itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsCorrectly(exclusionBlocManager);

			// `userManager.getAllUsers`
			testHelper.itShouldCallUserManagerGetAllUsersNormally(userManager);

			// `Rdv.aggregate`
			testHelper.itShouldCallRdvAggregateCorrectly(Rdv);

			// `resultingResult`
			itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'rdvs');
			itIncludesResultArrayWithPropertyAndAtleastOneWithKeys(0, 'rdvs', ["time", "timeSlots"]);
			it('includes appointments calculation based on schedule result in rdvs collection with closed timeslot based on automaticClosureDelayValues', () => {
				expect(resultingResult[0].rdvs).to.all.satisfy((item) => {
					const tocheck = moment(item.time);
					return tocheck.isBetween(timeSlotClosedBegin, timeSlotClosedEnd, 'minutes', '[)') ? item.timeSlots[0].status === 'closed' : item.timeSlots[0].status === 'available';
				});
			});

			itDoesNotReturnAnError();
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
		//arrange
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
		it(`includes appointments calculation based on schedule result in ${property} collection with items for clinic no. "${ index + 1 }"`, () => {
			expect(resultingResult[index])
				.to.have.ownProperty(property)
				.which.to.be.an('array').that.is.not.empty;
		});
	}

	function itIncludesResultArrayWithPropertyAndAtleastOneWithKeys(index, property, keys) {
		it(`includes appointments calculation based on schedule result in ${property} collection with at least one item with keys ${keys} for clinic no. "${ index + 1 }"`, () => {
			expect(resultingResult[index][property])
				.to.contains.something.deep.keys(keys);
		});
	}
});
