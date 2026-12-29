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
const Rdv = require('mongoose').model('Rdv');
const userManager = require('../../../../lib/userManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const moment = require('moment-timezone');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);
const i18n = require('../../../translationHelper').i18n;

// System under test
const sut = require('../../../../lib/scheduleManager').getScheduleByClinics;

const clinicsData = require('../clinicsData.json');
clinicsData[0].ownPatientOnly = false;
const testDataUnknownPatientLimit = [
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
	{
		"description": "ownPatientOnly set to false, patientLimit set to 0 for each day, unknownPatientLimit set to 2, 0 taken rdv",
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
		"description": "ownPatientOnly set to false, patientLimit set to 0 for each day, unknownPatientLimit set to 2, 1 taken rdv",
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
		"description": "ownPatientOnly set to false, patientLimit set to 0 for each day, unknownPatientLimit set to 2, 2 taken rdv",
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
		"description": "ownPatientOnly set to false, patientLimit set to 0 for each day, unknownPatientLimit set to 2, 2 taken rdv on each day",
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
		"description": "ownPatientOnly set to false, patientLimit set to 2 for each day, unknownPatientLimit set to 2, 2 taken rdv",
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
		"description": "ownPatientOnly set to false, patientLimit set to 2 for each day, unknownPatientLimit set to 2, 2 taken rdv on each day",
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
testDataUnknownPatientLimit[1].clinics[0].schedules[0].unknownPatientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[2].clinics[0].schedules[0].unknownPatientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[3].clinics[0].schedules[0].unknownPatientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[4].clinics[0].schedules[0].unknownPatientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[5].clinics[0].schedules[0].patientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[5].clinics[0].schedules[0].unknownPatientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[6].clinics[0].schedules[0].patientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };
testDataUnknownPatientLimit[6].clinics[0].schedules[0].unknownPatientLimit = { sun: 2, sat: 2, fri: 2, thu: 2, wed: 2, tue: 2, mon: 2, holiday: 2 };

describe('scheduleManager.getScheduleByClinics() - unknownPatientLimit', () => {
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
	let sectorId, selectedComplaintId = "2020", useSupportPandemicClinics = true, locale;
	let checkForTimeslotAvailability = false;

	testDataUnknownPatientLimit.forEach((item, i) => {
		describe(`on a successfull request for ${item.description} in timezone ${item.tzid}`, () => {
			sectorId = '66';
			selectedComplaintId = "2020";
			locale = 'fr';

			item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
			switch (i) { // Adding appointment events
				case 2:
					item.events.push({
						_id: { "clinicId": '99' },
						rdvs: [
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 10, minute: 0, second: 0 })
							}
						]
					});
					break;
				case 3:
				case 5:
					item.events.push({
						_id: { "clinicId": '99' },
						rdvs: [
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 10, minute: 0, second: 0 })
							},
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 11, minute: 0, second: 0 })
							}
						]
					});
					break;
				case 4:
				case 6:
					item.events.push({
						_id: { "clinicId": '99' },
						rdvs: [
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 10, minute: 0, second: 0 })
							},
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 11, minute: 0, second: 0 })
							},
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 10, minute: 0, second: 0 }).add(1, 'day')
							},
							{
								clinicId: "99",
								rdvStatus: "taken",
								rdvTime: moment(item.weekday).startOf('day').set({ hour: 11, minute: 0, second: 0 }).add(1, 'day')
							}
						]
					});
					break;
			}

			before(done => {
				stubDependencies(item);

				clinicIds = item.clinics.map(x => x.placeId);

				sut(clinicIds, item.user, item.previewDate, item.nbrDays, i18n, item.tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability, (err, result) => {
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

			// `resultingresult`

			switch (i) {
				case 0:
					itShouldHaveNumberOfRdvWithStatus(0, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(14, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					itShouldHaveNumberOfRdvWithStatus(0, 'taken');
					break;
				case 1:
					itShouldHaveNumberOfRdvWithStatus(0, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(14, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					itShouldHaveNumberOfRdvWithStatus(0, 'taken');
					break;
				case 2:
					itShouldHaveNumberOfRdvWithStatus(0, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(13, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					itShouldHaveNumberOfRdvWithStatus(1, 'taken');
					break;
				case 3:
					itShouldHaveNumberOfRdvWithStatus(12, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(0, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					itShouldHaveNumberOfRdvWithStatus(2, 'taken');
					break;
				case 4:
					itShouldHaveNumberOfRdvWithStatus(12, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(0, 'available');
					itShouldHaveNumberOfRdvWithStatus(0, 'locked');
					itShouldHaveNumberOfRdvWithStatus(2, 'taken');
					break;
				case 5:
					itShouldHaveNumberOfRdvWithStatus(0, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(0, 'available');
					itShouldHaveNumberOfRdvWithStatus(12, 'locked');
					itShouldHaveNumberOfRdvWithStatus(2, 'taken');
					break;
				case 6:
					itShouldHaveNumberOfRdvWithStatus(0, 'softLocked');
					itShouldHaveNumberOfRdvWithStatus(0, 'available');
					itShouldHaveNumberOfRdvWithStatus(12, 'locked');
					itShouldHaveNumberOfRdvWithStatus(2, 'taken');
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

	function itIncludesResultArrayWithPropertyAndAtleastOneWithKeys(index, property, keys) {
		it(`includes appointments calculation based on schedule result in ${property} collection with at least one item with keys ${keys} for clinic no. "${index + 1}"`, () => {
			expect(resultingResult[index][property])
				.to.contains.something.deep.keys(keys);
		});
	}

	function itShouldHaveNumberOfRdvWithStatus(nbr, status) {
		it(`should have '${nbr}' rdv(s) with status '${status}'`, () => {
			let cpt = 0;
			resultingResult[0].rdvs.forEach(rdv => {
				rdv.timeSlots.forEach(item => {
					if (item.status === status) {
						cpt++;
					}
				});
			});
			expect(cpt).to.be.equal(Number(nbr));
		});
	}
});
