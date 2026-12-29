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

const ShortDayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const testDataPunctualClosures = [
	{
		"description": "schedule for day with a punctual closure",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "schedule for day with a punctual closure",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/Halifax"
	}
];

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

	testDataPunctualClosures.forEach(function (item, i) {
		describe('on a successfull request for ' + item.description, function () {
			item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).add(-10, 'days').startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(10, 'days').endOf('day').toDate();

			const dayName = ShortDayNames[moment(item.previewDate).day()]; //what day?
			const openAt = moment(item.previewDate).startOf('day').add(item.clinics[0].schedules[0].hours[dayName].open, 'minute'); //opening hour
			//openAt hour is a timeslot that is always open whatever weekday according to test data
			const punctualClosure = moment(openAt);
			item.clinics[0].punctualClosures.push(punctualClosure.toISOString());
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).add(-1, 'days').startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();

			before(done => {
				//arrange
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
			itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'rdvs');
			itIncludesResultArrayWithPropertyAndAtleastOneWithKeys(0, 'rdvs', ["time", "timeSlots"]);
			it('includes appointments with rdvs collection that does include a punctual closure', () => {
				expect(resultingResult[0].rdvs)
					.to.all.satisfy(function (item) {
						var tocheck = moment(item.time);
						return (item.timeSlots[0].punctualClosure) ? tocheck.isSame(punctualClosure) : true;
					});
			});
			itShouldReturnPropertiesInResponse(0, ['nbTimeSlotOpenNormally']);
			itShouldReturnNbTimeSlotOpenNormally(0, 16);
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
		it(`includes appointments calculation based on schedule result in ${property} collection with items for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index])
				.to.have.ownProperty(property)
				.which.to.be.an('array').that.is.not.empty;
		});
	}

	function itIncludesResultArrayWithPropertyAndAtleastOneWithKeys(index, property, keys) {
		it(`includes appointments calculation based on schedule result in ${property} collection with at least one item with keys ${keys} for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index][property])
				.to.contains.something.deep.keys(keys);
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
