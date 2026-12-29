'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('chai-datetime'));
chai.use(require('sinon-chai'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Librairies
const moment = require('moment');
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
require('../../../../lib/db');
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const RDV_STATUSES = require('../../../../lib/rdvManager').RDV_STATUSES;
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const searchManager = require('../../../../lib/searchManager');
const { roleTypes } = require('../../../../lib/roles');
const APPT_DESTINATION = require('../../../../lib/apptDestination').APPT_DESTINATION;
// System under test
const sut = searchManager.getAppointmentsList;

describe('searchManager.getAppointmentsList', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function of 9 arguments', () => {
		expect(sut).to.be.a('Function').of.lengthOf(9);
	});

	const tzid = "America/New_York";
	let dateFrom, dateTo, clinics, hospitals, institutions, rdvStatuses, caseType, appointmentDestination, role;
	let aggregateResult;
	let resultingError, resultingStats;

	describe(`when 'Rdv.aggregate' raises an error`, () => {
		let error;

		before(done => {
			stubDependencies();

			error = new Error(`'Rdv.aggregate' error`);
			Rdv.aggregate.callsFake((aggregations, callback) => callback(error));

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});

		itDoesNotResultInStatistics();
	});

	describe('when arguments are invalid', () => {
		describe(`when called with a null 'places'`, () => {
			before(done => {
				stubDependencies();

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					null, // places is null.
					rdvStatuses,
					caseType,
					appointmentDestination,
					role,
					i18n,
					tzid,
					(err, result) => {
						resultingError = err;
						resultingStats = result;
						done();
					}
				);
			});

			after(restoreAllStubs);

			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/places/);
			itDoesNotResultInStatistics();
			itShouldNotCallRdvAggregate();
		});

		describe(`when called with a null 'status'`, () => {
			before(done => {
				stubDependencies();

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						clinics: clinics,
						chs: hospitals,
						ciusss: institutions
					},
					null, // status is null.
					caseType,
					appointmentDestination,
					role,
					i18n,
					tzid,
					(err, result) => {
						resultingError = err;
						resultingStats = result;
						done();
					}
				);
			});

			after(restoreAllStubs);

			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/status/);
			itDoesNotResultInStatistics();
			itShouldNotCallRdvAggregate();
		});

		describe(`when invoked with 'null' dates`, () => {
			before(done => {
				stubDependencies();

				sut(
					null, // null dates
					{
						clinics: clinics,
						chs: hospitals,
						ciusss: institutions
					},
					rdvStatuses,
					caseType,
					appointmentDestination,
					role,
					i18n,
					tzid,
					(err, result) => {
						resultingError = err;
						resultingStats = result;
						done();
					}
				);
			});

			after(restoreAllStubs);

			itDoesNotResultInAnError();
			itShouldCallRdvAggregateUsingDefaultDateFrom();
			itShouldCallRdvAggregateUsingDefaultDateTo();
		});

		describe(`when invoked with missing 'dateFrom'`, () => {
			before(done => {
				stubDependencies();

				sut(
					{
						// missing dateFrom
						dateTo: dateTo
					},
					{
						clinics: clinics,
						chs: hospitals,
						ciusss: institutions
					},
					rdvStatuses,
					caseType,
					appointmentDestination,
					role,
					i18n,
					tzid,
					(err, result) => {
						resultingError = err;
						resultingStats = result;
						done();
					}
				);
			});

			after(restoreAllStubs);

			itDoesNotResultInAnError();
			itShouldCallRdvAggregateUsingDefaultDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
		});

		describe(`when invoked with missing 'date to'`, () => {
			before(done => {
				stubDependencies();

				sut(
					{
						dateFrom: dateFrom
						// missing dateTo
					},
					{
						clinics: clinics,
						chs: hospitals,
						ciusss: institutions
					},
					rdvStatuses,
					caseType,
					appointmentDestination,
					role,
					i18n,
					tzid,
					(err, result) => {
						resultingError = err;
						resultingStats = result;
						done();
					}
				);
			});

			after(restoreAllStubs);

			itDoesNotResultInAnError();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateUsingDefaultDateTo();
		});
	});

	describe(`when 'externalAppointment' is invalid`, () => {
		before(done => {
			stubDependencies();

			appointmentDestination = 'Something that does not exist';

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});
	
		after(restoreAllStubs);

		// `Rdv.aggregate`
		itResultsInErrorCode(errorCodes.InvalidParameter);
		itResultsInErrorMessage(/appointmentDestination/);
		itDoesNotResultInStatistics();
		itShouldNotCallRdvAggregate();		
	});

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		itShouldCallRdvAggregateUsingDefaultDateFrom();
		itShouldCallRdvAggregateUsingDefaultDateTo();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
		itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
		itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
		itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses();
	});

	describe(`usually - for 'gestClinic'`, () => {
		before(done => {
			stubDependencies();

			role = roleTypes.GESTIONNAIRECLINIC;

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		itShouldCallRdvAggregateUsingDefaultDateFrom();
		itShouldCallRdvAggregateUsingDefaultDateTo();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
		itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
		itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
		itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses();
	});

	describe(`usually - when 'appointmentDestination' is 'externalSystem'`, () => {
		before(done => {
			stubDependencies();

			appointmentDestination = APPT_DESTINATION.EXTERNAL_SYSTEM;

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		itShouldCallRdvAggregateUsingDefaultDateFrom();
		itShouldCallRdvAggregateUsingDefaultDateTo();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
		itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
		itShouldNotHaveSpecifiedPropertyInResultingStats('idClinic');
		itShouldNotHaveSpecifiedPropertyInResultingStats('clinicName');

	});

	describe(`usually - when 'appointmentDestination' is 'partnerProfessional'`, () => {
		before(done => {
			stubDependencies();

			appointmentDestination = APPT_DESTINATION.PARTNER_PROFESSIONAL;

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		itShouldCallRdvAggregateUsingDefaultDateFrom();
		itShouldCallRdvAggregateUsingDefaultDateTo();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
		itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
		itShouldNotHaveSpecifiedPropertyInResultingStats('idClinic');
		itShouldNotHaveSpecifiedPropertyInResultingStats('clinicName');

	});

	describe(`usually - when 'appointmentDestination' is 'partnerClinic'`, () => {
		before(done => {
			stubDependencies();

			appointmentDestination = APPT_DESTINATION.PARTNER_CLINICS;

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				{
					clinics: clinics,
					chs: hospitals,
					ciusss: institutions
				},
				rdvStatuses,
				caseType,
				appointmentDestination,
				role,
				i18n,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		itShouldCallRdvAggregateUsingDefaultDateFrom();
		itShouldCallRdvAggregateUsingDefaultDateTo();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
		itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
		itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
		itShouldNotHaveSpecifiedPropertyInResultingStats('doctorName');

	});

	function stubDependencies() {
		dateFrom = '2019-01-01T12:00:00';
		dateTo = '2019-12-31T12:00:00';
		clinics = [ 'c1', 'c2', 'c3' ];
		hospitals = [ 'h1', 'h2' ];
		institutions = [ 'i0' ];
		rdvStatuses = [ RDV_STATUSES.TAKEN, RDV_STATUSES.SEEN, RDV_STATUSES.LEFT ];
		caseType = CASE_TYPES.ALL;
		appointmentDestination = APPT_DESTINATION.PARTNER_CLINICS;
		role = roleTypes.GESTIONNAIREETABLISSEMENT;

		aggregateResult = [
			{
				idPatient: "435245",
				rdvTime: "2019-06-18T18:00:00.000Z",
				rdvStatus: RDV_STATUSES.TAKEN,
				complaintName:'Some localized complaint name 1',
				rdvComplaintId: 101
			},
			{
				idPatient: "543533",
				rdvTime: "2019-06-18T21:00:00.000Z",
				rdvStatus: RDV_STATUSES.TAKEN,
				complaintName:'Some localized complaint name 2',
				rdvComplaintId: 102
			}
		];

		sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, aggregateResult));
	}

	function restoreAllStubs() {
		Rdv.aggregate.restore();
	}

	// `Rdv.aggregate`

	function itShouldNotCallRdvAggregate() {
		it(`should not call 'Rdv.aggregate'`, () => {
			expect(Rdv.aggregate).to.not.have.been.called;
		});
	}

	function itShouldCallRdvAggregateNormally() {
		it(`should call 'Rdv.aggregate' once`, () => {
			expect(Rdv.aggregate).to.have.been.calledOnce;
		});
	}

	function itShouldCallRdvAggregateUsingDefaultDateFrom() {
		it(`should call 'Rdv.aggregate' with a default 'dateFrom'`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.rdvTime).to.have.ownProperty('$gte').which.exist;
		});
	}

	function itShouldCallRdvAggregateUsingDefaultDateTo() {
		it(`should call 'Rdv.aggregate' with a default 'dateTo'`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.rdvTime).to.have.ownProperty('$lte').which.exist;
		});
	}

	function itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom() {
		it(`should call 'Rdv.aggregate' matching rendez-vous that occurs after 'date from' (start of day)`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvTime')
				.which.has.ownProperty('$gte')
				.equalTime(moment(dateFrom).startOf('day').toDate());
		});
	}

	function itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo() {
		it(`should call 'Rdv.aggregate' matching rendez-vous that occurs before 'dateTo' (end of day)`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvTime')
				.which.has.ownProperty('$lte')
				.equalTime(moment(dateTo).endOf('day').toDate());
		});
	}

	function itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics() {
		it(`should call 'Rdv.aggregate' matching rendez-vous for the specified clinics`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('idClinic')
				.which.has.ownProperty('$in').equals(clinics);
		});
	}

	function itShouldCallRdvAggregateMatchingRendezVousForClinicIdEqNull() {
		it(`should call 'Rdv.aggregate' matching rendez-vous for the specified clinics`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('idClinic')
				.which.has.ownProperty('$eq').equals(null);
		});
	}

	function itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations() {
		it(`should call 'Rdv.aggregate' matching rendez-vous referred by the specified installations (hospitals) and institutions (CIUSSS)`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('idPlaceCreator')
				.which.has.ownProperty('$in').deep.equals(hospitals.concat(institutions));
		});
	}

	function itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses() {
		it(`should call 'Rdv.aggregate' matching specified rendez-vous statuses`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvStatus')
				.which.has.ownProperty('$in').equals(rdvStatuses);
		});
	}

	// `resultingError`

	function itDoesNotResultInAnError() {
		it('should not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itResultsInErrorCode(errorCode) {
		it(`should result in a '${ errorCode }' error`, () => {
			expect(resultingError).to.be.instanceof(ReorientationError)
				.and.to.have.ownProperty('code').which.equals(errorCode);
		});
	}

	function itResultsInErrorMessage(regex) {
		it(`results in an error with a message that matches "${ regex }"`, () => {
			expect(resultingError).to.have.ownProperty('message').which.matches(regex);
		});
	}

	// `resultingStats`

	function itDoesNotResultInStatistics() {
		it('does not result in statistics', () => {
			expect(resultingStats).not.to.exist;
		});
	}

	function itShouldNotHaveSpecifiedPropertyInResultingStats(property) {
		it(`does not have property ${property} in resultingStats`, () => {
			expect(resultingStats).to.not.haveOwnProperty(property);
		});
	}
});
