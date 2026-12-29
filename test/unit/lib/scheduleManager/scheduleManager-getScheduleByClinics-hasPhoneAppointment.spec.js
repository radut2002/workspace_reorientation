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
const i18n = require('../../../translationHelper').i18n;

// Librairies
require('../../../../lib/db');
const roleTypes = require('../../../../lib/roles').roleTypes;
const userManager = require('../../../../lib/userManager');
const placeManager = require('../../../../lib/placeManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const Rdv = require('mongoose').model('Rdv');
const moment = require('moment-timezone');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);
const rdvTypes = require('../../../../lib/rdvTypes').RDV_TYPES;

// System under test
const sut = require('../../../../lib/scheduleManager').getScheduleByClinics;

const clinicsData = require('../clinicsData.json');
const testDataAppointmentType = [
	{
		"description": "appointmentType set to regular",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "appointmentType set to phoneAfterAppointementIsSchedule",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "appointmentType set to phoneAtTimeOfAppointement",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": "appointmentType set to others",
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFTRIAGE
		},
		"previewDate": null,
		"nbrDays": 2,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	}
];
testDataAppointmentType[0].clinics[0].appointmentType = rdvTypes.REGULAR;
testDataAppointmentType[1].clinics[0].appointmentType = rdvTypes.PHONE_AFTER_APPOINTMENT_IS_SCHEDULE;
testDataAppointmentType[2].clinics[0].appointmentType = rdvTypes.PHONE_AT_TIME_OF_APPOINTMENT;
testDataAppointmentType[3].clinics[0].appointmentType = rdvTypes.OTHERS;

describe('scheduleManager.getScheduleByClinics() - return payload for phone appointment', () => {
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

	testDataAppointmentType.forEach((item, i) => {
		describe('on a successfull request for ' + item.description + ' in timezone ' + item.tzid, () => {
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

			// `resultingError`
			itDoesNotReturnAnError();

			// `resultingresult`
			itShouldResultNormallyForRdv();

			//specific
			switch(i) {
				case 0:
					itShouldHavePropertySetToInResult('hasPhoneAppointment', false);
					itShouldHaveNumberOfRdvWithStatus(30, 'available');
					break;
				case 1:
					itShouldHavePropertySetToInResult('hasPhoneAppointment', true);
					itShouldHaveNumberOfRdvWithStatus(30, 'available');
					itShouldHaveNumberOfRdvWithStatusAndPropertySetTo(30, 'available','isPhoneAppointment', true);
					break;
				case 2:
					itShouldHavePropertySetToInResult('hasPhoneAppointment', true);
					itShouldHaveNumberOfRdvWithStatus(30, 'available');
					itShouldHaveNumberOfRdvWithStatusAndPropertySetTo(30, 'available','isPhoneAppointment', true);
					break;
				case 3:
					itShouldHavePropertySetToInResult('hasPhoneAppointment', false);
					itShouldHaveNumberOfRdvWithStatus(30, 'available');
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

	function itShouldResultNormallyForRdv() {
		itShouldResultWithResult();
		itShouldMatchPlaceIdInResult();
		itIncludesResultArrayWithPropertyThatIsNotEmpty('rdvs');
		itShouldHavePropertyInResult('exclusionBlocs');
		itShouldHavePropertyInResult('hasPhoneAppointment');
		itIncludesResultArrayWithPropertyAndAllKeys('rdvs', ['time', 'status']);
	}

	function itShouldResultWithResult() {
		it(`should result without result`, () => {
			expect(resultingResult).to.exist;
		});
	}

	function itShouldMatchPlaceIdInResult() {
		itShouldHavePropertyInResult('placeId');
		it(`should match placeId in result`, () => {
			expect(resultingResult[0].placeId).to.deep.equal('99');
		});
	}

	function itIncludesResultArrayWithPropertyThatIsNotEmpty(property) {
		it(`should have property '${property}' which is an empty array in the result`, () => {
			expect(resultingResult[0]).to.have.ownProperty(property)
				.which.to.be.an('array').that.is.not.empty;
		});
	}

	function itShouldHavePropertyInResult(property) {
		it(`should have property '${property}' in the result`, () => {
			expect(resultingResult[0]).to.have.ownProperty(property)
		});
	}

	function itIncludesResultArrayWithPropertyAndAllKeys(property, keys) {
		it(`should have property '${property}' which has key '${keys}' in the result`, () => {
			resultingResult[0].rdvs.forEach(rdv => {
				expect(rdv).to.have.any.keys(keys);
			});
		});
	}

	function itShouldHavePropertySetToInResult(property, value) {
		it(`should have property '${property}' to equal '${value}' in the result`, () => {
			expect(resultingResult[0]).to.have.ownProperty(property).to.equal(value);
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

	function itShouldHaveNumberOfRdvWithStatusAndPropertySetTo(nbr, status, property, value) {
		it(`should have '${nbr}' rdv(s) with status '${status}' and property '${property}' set to '${value}'`, () => {
			let cpt = 0;
			var filteredResult = resultingResult[0].rdvs.filter(function (item) {
				return item.status === status;
			});

			resultingResult[0].rdvs.forEach(rdv => {
				rdv.timeSlots.forEach(item => {
					if (item.status === status){
						cpt++;
					}
				});
			});
			expect(cpt).to.be.equal(Number(nbr));


			expect(filteredResult).to.all.satisfy(function (item) {
				return item.hasOwnProperty(property) && item[property] === value;
			});
		});
	}
});
