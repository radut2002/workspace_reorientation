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
const placeManager = require('../../../../lib/placeManager');
const userManager = require('../../../../lib/userManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const Rdv = require('mongoose').model('Rdv');
const moment = require('moment-timezone');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);


// System under test
const sut = require('../../../../lib/scheduleManager').getScheduleByClinics;

const clinicsData = require('../clinicsData.json');
const testOwnership = [
	{
		"description": roleTypes.INFTRIAGE,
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
		"description": roleTypes.INFSEARCH,
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.INFSEARCH
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": roleTypes.GESTIONNAIREINSTALLATION,
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.GESTIONNAIREINSTALLATION
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": roleTypes.GESTIONNAIREETABLISSEMENT,
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.GESTIONNAIREETABLISSEMENT
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": roleTypes.ADMIN,
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.ADMIN
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	}
];
const testNoOwnership = [
	{
		"description": roleTypes.AGENTCLINIC,
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.AGENTCLINIC
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
	{
		"description": roleTypes.GESTIONNAIRECLINIC,
		"user": {
			"email": "email@organisation.com",
			"role": roleTypes.GESTIONNAIRECLINIC
		},
		"previewDate": null,
		"nbrDays": 1,
		"clinics": JSON.parse(JSON.stringify(clinicsData)),
		"events": [],
		"tzid": "America/New_York"
	},
];

describe('scheduleManager.getScheduleByClinics() - Events\' ownership test', () => {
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

	testNoOwnership.forEach(item => {
		describe(`no rdv ownership for '${item.description}'`, () => {
			selectedComplaintId = "2020";
			locale = 'fr';
			useSupportPandemicClinics = true;
			checkForTimeslotAvailability = false;

			item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
			item.events.push({
				"_id": {"clinicId": '99'},
				"rdvs": [{
					"clinicId": "99",
					"creatorId": 'wtv',
					"rdvTime": moment(item.weekday).startOf('day').set({hour: 10, minute: 0, second: 0})
				}]
			});
			// set clock to 7:00 AM for current date
			fake7am = moment(item.weekday).set({hour: 7, minute: 0, second: 0});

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
			itShouldResultNormallyForOwnRdv();
			itShouldHaveNoOwnershipRdv();
		});
	});

	testOwnership.forEach(item => {
		describe(`able to see an own rdv for '${item.description}'`, () => {
			selectedComplaintId = "2020";
			locale = 'fr';
			useSupportPandemicClinics = true;
			checkForTimeslotAvailability = false;

			item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
			item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
			item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
			item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
			item.events.push({
				"_id": {"clinicId": '99'},
				"rdvs": [{
					"clinicId": "99",
					"creatorId": item.user.email,
					"rdvTime": moment(item.weekday).startOf('day').set({hour: 10, minute: 0, second: 0})
				}]
			});
			// set clock to 7:00 AM for current date
			fake7am = moment(item.weekday).set({hour: 7, minute: 0, second: 0});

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
			itShouldResultNormallyForOwnRdv();
			itShouldHaveOwnershipRdv();
		});
	});

	describe(`GestEtablissement should see it's infTriage rdv`, () => {
		let item = {
			"description": roleTypes.GESTIONNAIREETABLISSEMENT,
			"user": {
				"email": "email@organisation.com",
				"role": roleTypes.GESTIONNAIREETABLISSEMENT
			},
			"previewDate": null,
			"nbrDays": 1,
			"clinics": JSON.parse(JSON.stringify(clinicsData)),
			"events": [],
			"tzid": "America/New_York"
		};

		selectedComplaintId = "2020";
		locale = 'fr';
		useSupportPandemicClinics = true;
		checkForTimeslotAvailability = false;

		item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
		item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
		item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
		item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
		item.events.push({
			"_id": {"clinicId": '99'},
			"rdvs": [{
				"clinicId": "99",
				"creatorId": "inf.triage@logibec.com",
				"rdvTime": moment(item.weekday).startOf('day').set({hour: 10, minute: 0, second: 0})
			}]
		});
		// set clock to 7:00 AM for current date
		fake7am = moment(item.weekday).set({hour: 7, minute: 0, second: 0});

		before(done => {
			stubDependencies(item);

			userManager.getAllUsers.restore();
			testHelper.stubUserManagerGetAllUsers(userManager, [{email: 'inf.triage@logibec.com'}]);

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
		itShouldResultNormallyForOwnRdv();
		itShouldHaveOwnershipRdv();
	});

	describe(`GestInstallation should see it's infTriage rdv`, () => {
		let item = {
			"description": roleTypes.GESTIONNAIREINSTALLATION,
			"user": {
				"email": "email@organisation.com",
				"role": roleTypes.GESTIONNAIREINSTALLATION
			},
			"previewDate": null,
			"nbrDays": 1,
			"clinics": JSON.parse(JSON.stringify(clinicsData)),
			"events": [],
			"tzid": "America/New_York"
		};

		selectedComplaintId = "2020";
		locale = 'fr';
		useSupportPandemicClinics = true;
		checkForTimeslotAvailability = false;

		item.weekday = (moment.tz(item.tzid).day() === 0 || moment.tz(item.tzid).day() === 6) ? moment.tz(item.tzid).add(2, 'day') : moment.tz(item.tzid);
		item.previewDate = moment(item.weekday).format('YYYY-MM-DD');
		item.clinics[0].schedules[0].dateFrom = moment(item.weekday).startOf('day').toDate();
		item.clinics[0].schedules[0].dateTo = moment(item.weekday).add(1, 'days').endOf('day').toDate();
		item.events.push({
			"_id": {"clinicId": '99'},
			"rdvs": [{
				"clinicId": "99",
				"creatorId": "inf.triage@logibec.com",
				"rdvTime": moment(item.weekday).startOf('day').set({hour: 10, minute: 0, second: 0})
			}]
		});
		// set clock to 7:00 AM for current date
		fake7am = moment(item.weekday).set({hour: 7, minute: 0, second: 0});

		before(done => {
			stubDependencies(item);

			userManager.getAllUsers.restore();
			testHelper.stubUserManagerGetAllUsers(userManager, [{email: 'inf.triage@logibec.com'}]);

			clinicIds = item.clinics.map(x => x.placeId);
			sut(clinicIds, item.user, item.previewDate, item.nbrDays, i18n, item.tzid, selectedComplaintId, useSupportPandemicClinics, checkForTimeslotAvailability, (err, result) => {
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
		itShouldResultNormallyForOwnRdv();
		itShouldHaveOwnershipRdv();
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

	// `resultingResult`

	function itShouldResultNormallyForOwnRdv() {
		itShouldResultWithResult();
		itShouldMatchPlaceIdInResult();
		itIncludesResultArrayWithPropertyThatIsNotEmpty('rdvs');
		itShouldHavePropertyInResult('exclusionBlocs');
		itIncludesResultArrayWithPropertyAndAllKeys('rdvs', ['time', 'status']);
	}


	function itShouldResultWithResult() {
		it(`should result without result`, () => {
			expect(resultingResult).to.exist;
		});
	}

	function itIncludesResultArrayWithPropertyThatIsNotEmpty(property) {
		it(`should have property '${property}' which is an empty array in the result`, () => {
			expect(resultingResult[0]).to.have.ownProperty(property)
				.which.to.be.an('array').that.is.not.empty;
		});
	}

	function itShouldMatchPlaceIdInResult() {
		itShouldHavePropertyInResult('placeId');
		it(`should match placeId in result`, () => {
			expect(resultingResult[0].placeId).to.deep.equal('99');
		});
	}

	function itShouldHaveOwnershipRdv() {
		it(`should have one ownership rdv`, () => {
			let cpt = 0;
			resultingResult[0].rdvs.forEach(rdv => {
				rdv.timeSlots.forEach(item => {
					if (item.ownership) {
						cpt++;
					}
				});
			});
			expect(cpt).to.be.greaterThan(0);
		});
	}

	function itShouldHaveNoOwnershipRdv() {
		it(`should have no ownership rdv`, () => {
			let cpt = 0;
			resultingResult[0].rdvs.forEach(rdv => {
				if (rdv.ownership) {
					cpt++;
				}
			});
			expect(cpt).to.equal(0);
		});
	}

	function itIncludesResultArrayWithPropertyAndAllKeys(property, keys) {
		it(`should have property '${property}' which has key '${keys}' in the result`, () => {
			resultingResult[0].rdvs.forEach(rdv => {
				expect(rdv).to.have.any.keys(keys);
			});
		});
	}

	function itShouldHavePropertyInResult(property) {
		it(`should have property '${property}' in the result`, () => {
			expect(resultingResult[0]).to.have.ownProperty(property)
		});
	}

});
