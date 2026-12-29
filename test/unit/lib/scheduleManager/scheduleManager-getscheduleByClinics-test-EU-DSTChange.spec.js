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
const dateHelper = require('../../../dateHelper');
const testHelper = require('../stubHelper');

// System under test
require('../../../../lib/db');
const placeManager = require('../../../../lib/placeManager');
const Rdv = require('mongoose').model('Rdv');
const userManager = require('../../../../lib/userManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const sut = require('../../../../lib/scheduleManager').getScheduleByClinics;
const moment = require('moment-timezone');

const i18n = require('../../../translationHelper').i18n;
const clinicsData = require('../clinicsData.json');
const testDataForDSTChange = [
	{
		"description": " for march DST time change, last sunday of march",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": " for october DST time change, last sunday of october",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": " for march DST time change, last sunday of march",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": " for october DST time change, last sunday of october",
		"user": {},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": " for march DST time change, last sunday of march, all hours blocked",
		"user": {},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": " for october DST time change, last sunday of october, all hours blocked",
		"user": {},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "Europe/Paris"
	}
];
testDataForDSTChange[0].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 1020 };
testDataForDSTChange[1].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 1020 };
testDataForDSTChange[2].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 1020 };
testDataForDSTChange[3].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 1020 };
testDataForDSTChange[4].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 660 };
testDataForDSTChange[4].clinics[0].schedules[0].blockedHours.sun = [540, 570, 600, 630];
testDataForDSTChange[5].clinics[0].schedules[0].hours.sun = { "open": 540, "close": 660 };
testDataForDSTChange[5].clinics[0].schedules[0].blockedHours.sun = [540, 570, 600, 630];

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
	// DST change test, DST happens twice a year (second sunday of march and frist sunday of november)
	testDataForDSTChange.forEach(function (item, i) {
		describe('on a successfull request' + item.description + ' in timezone ' + item.tzid, function () {

			let currentYear = moment().year();
			let sundayOfMarchDSTOpenAt, sundayOfMarchDSTCloseAt, sundayOfOctoberDSTOpenAt, sundayOfOctoberDSTCloseAt;

			switch (i) {
				case 0: //March DST
					item.previewDate = moment.tz(dateHelper.lastSundayOfTheMonth(currentYear, 2), item.tzid); //get last sunday of march

					sundayOfMarchDSTOpenAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[0].clinics[0].schedules[0].hours['sun'].open / 60,
						minute: testDataForDSTChange[0].clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayOfMarchDSTCloseAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[0].clinics[0].schedules[0].hours['sun'].close / 60,
						minute: testDataForDSTChange[0].clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				case 1: //October DST change
					item.previewDate = moment.tz(dateHelper.lastSundayOfTheMonth(currentYear, 9), item.tzid); //get last sunday of october
					sundayOfOctoberDSTOpenAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[1].clinics[0].schedules[0].hours['sun'].open / 60,
						minute: testDataForDSTChange[1].clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayOfOctoberDSTCloseAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[1].clinics[0].schedules[0].hours['sun'].close / 60,
						minute: testDataForDSTChange[1].clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				case 2: //March DST
					item.previewDate = moment.tz(dateHelper.lastSundayOfTheMonth(currentYear, 2), item.tzid); //get last sunday of march
					sundayOfMarchDSTOpenAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[2].clinics[0].schedules[0].hours['sun'].open / 60,
						minute: testDataForDSTChange[2].clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayOfMarchDSTCloseAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[2].clinics[0].schedules[0].hours['sun'].close / 60,
						minute: testDataForDSTChange[2].clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				case 3: //October DST change
					item.previewDate = moment.tz(dateHelper.lastSundayOfTheMonth(currentYear, 9), item.tzid); //get last sunday of october
					sundayOfOctoberDSTOpenAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[3].clinics[0].schedules[0].hours['sun'].open / 60,
						minute: testDataForDSTChange[3].clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayOfOctoberDSTCloseAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[3].clinics[0].schedules[0].hours['sun'].close / 60,
						minute: testDataForDSTChange[3].clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				case 4: //March DST
					item.previewDate = moment.tz(dateHelper.lastSundayOfTheMonth(currentYear, 2), item.tzid);
					sundayOfMarchDSTOpenAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[4].clinics[0].schedules[0].hours['sun'].open / 60,
						minute: testDataForDSTChange[4].clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayOfMarchDSTCloseAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[4].clinics[0].schedules[0].hours['sun'].close / 60,
						minute: testDataForDSTChange[4].clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				case 5: //October DST change
					item.previewDate = moment.tz(dateHelper.lastSundayOfTheMonth(currentYear, 9), item.tzid);
					sundayOfOctoberDSTOpenAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[5].clinics[0].schedules[0].hours['sun'].open / 60,
						minute: testDataForDSTChange[5].clinics[0].schedules[0].hours['sun'].open % 60,
						second: 0,
						millisecond: 0
					});
					sundayOfOctoberDSTCloseAt = moment(item.previewDate).set({
						hour: testDataForDSTChange[5].clinics[0].schedules[0].hours['sun'].close / 60,
						minute: testDataForDSTChange[5].clinics[0].schedules[0].hours['sun'].close % 60,
						second: 0,
						millisecond: 0
					});
					break;
				default:
					break;
			}

			item.clinics[0].schedules[0].dateFrom = item.previewDate.clone().add(-1, 'days').startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = item.previewDate.clone().add(1, 'days').endOf('day').toDate();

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

			switch (i) {
				case 0: //March DST
				case 2: //March DST
					it('includes appointments with rdvs collection within planned schedule', () => {
						//check if result is within opening hours
						expect(resultingResult[0].rdvs)
							.to.all.satisfy(function (item) {
								let tocheck = moment(item.time);
								return tocheck.isBetween(sundayOfMarchDSTOpenAt, sundayOfMarchDSTCloseAt, 'minutes', '[]')
							});
					});
					break;
				case 1: //October DST change
				case 3: //October DST change
					it('includes appointments with rdvs collection within planned schedule', () => {
						//check if result is within opening hours
						expect(resultingResult[0].rdvs)
							.to.all.satisfy(function (item) {
								let tocheck = moment(item.time);
								return tocheck.isBetween(sundayOfOctoberDSTOpenAt, sundayOfOctoberDSTCloseAt, 'minutes', '[]')
							});
					});
					break;
				case 4: //March DST change
					it('includes appointments with rdvs collection within planned schedule with status closed', () => {
						//first filter result of sunday only (resultingResult[0].rdvs includes two days)
						let begin = moment(item.previewDate).startOf('day');
						let end = moment(item.previewDate).endOf('day');
						let filteredResult = resultingResult[0].rdvs.filter(function (item) {
							return moment(item.time).isBetween(begin, end);
						});

						//check if filtered result is within opening hours
						expect(filteredResult)
							.to.all.satisfy(function (item) {
								let tocheck = moment(item.time);
								return tocheck.isBetween(sundayOfMarchDSTOpenAt, sundayOfMarchDSTCloseAt, 'minutes', '[]') && item.timeSlots[0].status === 'closed';
							});
					});
					break;
				case 5: //October DST change default:
					it('includes appointments with rdvs collection within planned schedule with status closed', () => {
						//first filter result of sunday only (resultingResult[0].rdvs includes two days)
						let begin = moment(item.previewDate).startOf('day');
						let end = moment(item.previewDate).endOf('day');
						let filteredResult = resultingResult[0].rdvs.filter(function (item) {
							return moment(item.time).isBetween(begin, end);
						});
						expect(filteredResult)
							.to.all.satisfy(function (item) {
								let tocheck = moment(item.time);
								return tocheck.isBetween(sundayOfOctoberDSTOpenAt, sundayOfOctoberDSTCloseAt, 'minutes', '[]') && item.timeSlots[0].status === 'closed';
							});
					});
					break;
				default:
					break;
			}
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
