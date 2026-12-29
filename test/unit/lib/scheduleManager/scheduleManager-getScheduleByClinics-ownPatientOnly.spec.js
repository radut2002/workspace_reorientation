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
const testDataPatientLimit = [
	{
		"description": "ownPatientOnly set to true, patientLimit set to 0, unknownPatientLimit set to 0",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "ownPatientOnly set to false, patientLimit set to 0, unknownPatientLimit set to 0",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
];
testDataPatientLimit[0].clinics[0].ownPatientOnly = true;
testDataPatientLimit[1].clinics[0].ownPatientOnly = false;

describe('scheduleManager.getScheduleByClinics() - ownPatientOnly', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let clinicIds = [];
	let resultingError, resultingResult;
	let clock, fake7am;
	let selectedComplaintId, locale, useSupportPandemicClinics, checkForTimeslotAvailability;

	testDataPatientLimit.forEach((item, i) => {
		describe(`on a successfull request for '${item.description}'`, () => {
			selectedComplaintId = "2020";
			locale = 'fr';
			useSupportPandemicClinics = true;
			checkForTimeslotAvailability = false;

			item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();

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

			// `placeManager.getPlacesByIdWithFilteredDateInterval`
			testHelper.itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly(placeManager);

			// `exclusionBlocManager.getAllExclusionBlocDetails`
			testHelper.itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsCorrectly(exclusionBlocManager);

			// `userManager.getAllUsers`
			testHelper.itShouldCallUserManagerGetAllUsersNormally(userManager);

			// `Rdv.aggregate`
			testHelper.itShouldCallRdvAggregateCorrectly(Rdv);

			itDoesNotReturnAnError();
			itIncludesResultArrayWithPropertyThatIsNotEmpty(0,'rdvs');
			itIncludesResultArrayWithPropertyAndAtleastOneWithKeys(0,'rdvs', ["time", "timeSlots"]);

			// `resultingError`
			itDoesNotReturnAnError();

			// `resultingresult`
			switch(i) {
				case 0:
					itShouldHaveNumberOfRdvWithStatus(14, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(0, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					break;
				case 1:
					itShouldHaveNumberOfRdvWithStatus(0, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(14, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					break;
			}
		});
	});

	function stubClock(item) {
		// set clock to 7:00 AM for current date
		fake7am = moment.tz(item.tzid).set({hour: 7, minute: 0, second: 0});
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

	function itShouldHaveNumberOfRdvWithStatus(nbr, status) {
		it(`should have '${nbr}' rdv(s) with status '${status}'`, () => {
			let cpt = 0;
			resultingResult[0].rdvs.forEach(rdv => {
				rdv.timeSlots.forEach(item => {
					if (item.status === status){
						cpt++;
					}
				});
			});
			expect(cpt).to.be.equal(Number(nbr));
		});
	}

});
