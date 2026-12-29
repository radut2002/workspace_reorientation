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
var clinicsData = require('../clinicsData.json');

// Duplicate clinics
const clinicsDataCopy = JSON.parse(JSON.stringify(clinicsData));
let clinicCopy = clinicsDataCopy[0];
clinicsDataCopy.push(JSON.parse(JSON.stringify(clinicCopy)));
clinicsDataCopy.push(JSON.parse(JSON.stringify(clinicCopy)));
clinicsDataCopy[1].placeId = '100';
clinicsDataCopy[2].placeId = '101';

const testData = [
	{
		"description": "first day is open, second is closed",
		"user": {},
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsDataCopy)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "first day is closed, second is opened",
		"user": {},
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsDataCopy)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "both days are closed",
		"user": {},
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsDataCopy)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "first day is open, second is closed",
		"user": {},
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsDataCopy)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": "first day is closed, second is opened",
		"user": {},
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsDataCopy)),
		"events": [],
		"tzid": "Europe/Paris"
	},
	{
		"description": "both days are closed",
		"user": {},
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsDataCopy)),
		"events": [],
		"tzid": "Europe/Paris"
	}
];

describe('rdvManager.getScheduleByClinics()', () => {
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

	describe('on downstream error from `placeManager.getPlacesByIdWithFilteredDateInterval`', () => {
		const clinicIds = ['99'];
		const user = {};
		const previewDate = '2019-01-01';
		const nbrDays = 2;
		const error = new Error('some error');
		const tzid = "America/New_York";
		const interval = {
			dateFrom: moment.tz(previewDate, tzid).startOf('day'),
			dateTo: moment.tz(previewDate, tzid).add(nbrDays - 1, 'day').endOf('day')
		};

		before(done => {
			let item = { weekDay: interval.dateFrom };
			stubClock(item);
			sinon.stub(placeManager, 'getPlacesByIdWithFilteredDateInterval')
				.callsFake((clinicIds, interval, checkForMissingSchedule, useSupportPandemicClinics, callback) => callback(error));
			sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, rdvs));
			sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails');
			sinon.stub(userManager, 'getAllUsers');

			sut(clinicIds, user, previewDate, nbrDays, i18n, tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability,(err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoreAllStubs);

		testHelper.itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly(placeManager);
		itShouldNotCallRdvAggregate();
		itResultsInErrorMessage('some error');
	});

	testData.forEach((item, i) => {
		describe('on a successfull request for ' + item.description + ' in timezone ' + item.tzid, () => {
			let weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.weekday = weekday;
			item.previewDate = moment(weekday).seconds(0).milliseconds(0).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(weekday).add(-10, 'days').startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(weekday).add(10, 'days').endOf('day').toDate();
			item.clinics[1].schedules[0].dateFrom = moment(weekday).add(-10, 'days').startOf('day').toDate();
			item.clinics[1].schedules[0].dateTo = moment(weekday).add(10, 'days').endOf('day').toDate();
			item.clinics[2].schedules[0].dateFrom = moment(weekday).add(-10, 'days').startOf('day').toDate();
			item.clinics[2].schedules[0].dateTo = moment(weekday).add(10, 'days').endOf('day').toDate();
			//set item holidays collection value base on test description
			switch (i) {
				case 0:
				case 3://first day is open, second is closed
					item.clinics[0].holidays.push(moment(weekday).add(1, 'day').startOf('day').toISOString());
					item.clinics[1].holidays.push(moment(weekday).add(1, 'day').startOf('day').toISOString());
					item.clinics[2].holidays.push(moment(weekday).add(1, 'day').startOf('day').toISOString());
					break;
				case 1:
				case 4:
					//first day is closed, second is opened
					item.clinics[0].holidays.push(moment(weekday).startOf('day').toISOString());
					item.clinics[1].holidays.push(moment(weekday).startOf('day').toISOString());
					item.clinics[2].holidays.push(moment(weekday).startOf('day').toISOString());
					break;
				case 2:
				case 5:
					//both are closed
					item.clinics[0].holidays.push(moment(weekday).startOf('day').toISOString());
					item.clinics[0].holidays.push(moment(weekday).add(1, 'day').startOf('day').toISOString());
					item.clinics[1].holidays.push(moment(weekday).startOf('day').toISOString());
					item.clinics[1].holidays.push(moment(weekday).add(1, 'day').startOf('day').toISOString());
					item.clinics[2].holidays.push(moment(weekday).startOf('day').toISOString());
					item.clinics[2].holidays.push(moment(weekday).add(1, 'day').startOf('day').toISOString());
					break;
				default:
					break;
			}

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
			itShouldReturnPropertiesInResponse(0, ['nbTimeSlotOpenNormally', 'nbPunctualOpenings', 'nbPunctualClosures', 'rdvs']);
			itShouldReturnPropertiesInResponse(1, ['nbTimeSlotOpenNormally', 'nbPunctualOpenings', 'nbPunctualClosures', 'rdvs']);
			itShouldReturnPropertiesInResponse(2, ['nbTimeSlotOpenNormally', 'nbPunctualOpenings', 'nbPunctualClosures', 'rdvs']);

			switch (i) {
				case 0: //first day is open, second is closed
					itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'rdvs');
					itIncludesResultArrayWithPropertyAndAllKeys(0, 'rdvs', ['time', 'timeSlots']);
					itIncludesResultArrayWithPropertyThatIsNotEmpty(1, 'rdvs');
					itIncludesResultArrayWithPropertyAndAllKeys(1, 'rdvs', ['time', 'timeSlots']);
					itIncludesResultArrayWithPropertyThatIsNotEmpty(2, 'rdvs');
					itIncludesResultArrayWithPropertyAndAllKeys(2, 'rdvs', ['time', 'timeSlots']);

					for (let index = 0; index < 3; index++) {
						it(`includes appointments calculation based on schedule result in rdvs collection that does not include second day dates for clinic no. ${index + 1}`, () => {
							expect(resultingResult[index].rdvs)
								.to.all.satisfy(function (item) {
									var tocheck = moment(item.time);
									var begin = moment(item.previewDate).startOf('day');
									var end = moment(item.previewDate).endOf('day');
									return tocheck.isBetween(begin, end);
								});
						});
					}

					break;
				case 1: //first day is closed, second is opened
					itIncludesResultArrayWithPropertyThatIsNotEmpty(0, 'rdvs');
					itIncludesResultArrayWithPropertyAndAllKeys(0, 'rdvs', ['time', 'timeSlots']);
					itIncludesResultArrayWithPropertyThatIsNotEmpty(1, 'rdvs');
					itIncludesResultArrayWithPropertyAndAllKeys(1, 'rdvs', ['time', 'timeSlots']);
					itIncludesResultArrayWithPropertyThatIsNotEmpty(2, 'rdvs');
					itIncludesResultArrayWithPropertyAndAllKeys(2, 'rdvs', ['time', 'timeSlots']);

					for (let index = 0; index < 3; index++) {
						it(`includes appointments calculation based on schedule result in rdvs collection that does not include first day dates for clinic no. ${index + 1}`, () => {
							expect(resultingResult[index].rdvs)
								.to.all.satisfy(function (item) {
									var tocheck = moment(item.time);
									var begin = moment(item.previewDate).add(1, 'day').startOf('day');
									var end = moment(item.previewDate).add(1, 'day').endOf('day');
									return tocheck.isBetween(begin, end);
								});
						});
					}

					break;
				case 2: //both are closed
					itIncludesResultArrayWithPropertyThatIsEmpty(0, 'rdvs');
					itIncludesResultArrayWithPropertyThatIsEmpty(1, 'rdvs');
					itIncludesResultArrayWithPropertyThatIsEmpty(2, 'rdvs');
					break;
				default:
					break;
			}
		});
	});

	function stubClock(item) {
		// set clock to 7:00 AM for current date
		fake7am = moment(item.weekday).set({ hour: 7, minute: 0, second: 0 });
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

	function itShouldNotCallRdvAggregate() {
		it('did not invoke `Rdv.aggregate`', () => {
			expect(Rdv.aggregate).not.to.have.been.called;
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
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

	function itIncludesResultArrayWithPropertyThatIsEmpty(index, property) {
		it(`includes appointments calculation based on schedule result in ${property} empty collection for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index])
				.to.have.ownProperty(property)
				.which.to.be.an('array').that.is.empty;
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

});
