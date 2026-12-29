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
const testCheckForTimeslotAvailability = [
	{
		"description": "complaintId is not in exclusionBlock",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York",
		"complaintId": 101
	},
	{
		"description": "complaintId is in exclusionBlock",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York",
		"complaintId": 102
	}
];

describe('scheduleManager.getScheduleByClinics() - checkForTimeslotAvailability set to true', () => {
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
	let selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability;

	testCheckForTimeslotAvailability.forEach((item, i) => {
		describe(`on a successfull request for ${item.description} in timezone ${item.tzid}`, () => {
			selectedComplaintId = item.complaintId;
			useSupportPandemicClinics = true;
			checkForTimeslotAvailability = true;

			item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
			switch (i) { // Adding appointment events
				case 0:
					item.clinics[0].excludedPathologies = [];
					break;
				case 1:
					item.clinics[0].excludedPathologies = [{
						active: true,
						pathologyId: selectedComplaintId,
						blocId: 99,
						effectiveDate: "2016-01-18T05:00:00.000Z"
					}];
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

			// `placeManager.getPlacesByIdWithFilteredDateInterval`
			testHelper.itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly(placeManager);

			// `exclusionBlocManager.getAllExclusionBlocDetails`
			testHelper.itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsCorrectly(exclusionBlocManager);

			// `userManager.getAllUsers`
			testHelper.itShouldCallUserManagerGetAllUsersNormally(userManager);

			// `Rdv.aggregate`
			testHelper.itShouldCallRdvAggregateCorrectly(Rdv);

			// `resultingError`
			itDoesNotReturnAnError();

			// `resultingResult`
			switch (i) {
				case 0:
					itIncludesResultWithProperty('hasAvailableTimeSlots', true);
					break
				case 1:
					itIncludesResultWithProperty('hasAvailableTimeSlots', false);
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

	function itDoesNotReturnAnError() {
		it('does not return an error', () => {
			expect(resultingError).to.be.null;
		});
	}

	function itIncludesResultWithProperty(property, value) {
		it(`includes result collection with items having key "${ property }" set to "${ value }"`, () => {
			expect(resultingResult[0])
				.to.have.ownProperty(property)
				.which.to.equal(value);
		});
	}

});
