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
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const RDV_STATUSES = require('../../../../lib/rdvManager').RDV_STATUSES;
const searchManager = require('../../../../lib/searchManager');
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const complaintManager = require('../../../../lib/complaintManager');

// System under test
const sut = searchManager.getComplaintStatsBySearch;

describe('searchManager.getComplaintStatsBySearch', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let resultingError, resultingStats, aggregateResult, complaintsResult,
		dateFrom, dateTo, places, rdvStatuses, isTrialMode, error, caseType, externalAppoinment;
	const tzid = "America/New_York";

	describe('when first \'Rdv.aggregate\' raises an error', () => {
		before(done => {
			stubDependencies();

			error = new Error('\'Rdv.aggregate\' error');
			Rdv.aggregate.onCall(0).callsFake((aggregations, callback) => callback(error, null));

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				places,
				rdvStatuses,
				isTrialMode,
				caseType,
				externalAppoinment,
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

		// `complaintManager.getLocalizedComplaintNames`
		itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();

		// `resultingError`
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});

		// `resultingStats`
		itShouldNotResultInStatistics();
	});

	describe('when \'complaintManager.getLocalizedComplaintNames\' raises an error', () => {
		before(done => {
			stubDependencies();

			error = new Error('`complaintManager.getLocalizedComplaintNames` error');
			complaintManager.getLocalizedComplaintNames.callsFake((locale, callback) => callback(error));

			sut(
				{
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				places,
				rdvStatuses,
				isTrialMode,
				caseType,
				externalAppoinment,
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

		// `complaintManager.getLocalizedComplaintNames`
		itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();

		// `resultingError`
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});

		// `resultingStats`
		itShouldNotResultInStatistics();
	});

	describe(`when a function argument is wrong`, () => {
		describe('when called with a null \'places\'', () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					null, // places is null.
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itShouldNotCallRdvAggregate();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldNotCallComplaintManagerGetLocalizedComplaintNames();
	
			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/places/);
	
			// `resultingStats`
			itShouldNotResultInStatistics();
		});
	
		describe('when called with a null \'status\'', () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					null, // status is null.
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itShouldNotCallRdvAggregate();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldNotCallComplaintManagerGetLocalizedComplaintNames();
	
			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/status/);
	
			// `resultingStats`
			itShouldNotResultInStatistics();
		});
	
		describe('when \'caseType\' is null', () => {
			before(done => {
				stubDependencies();

				caseType = null;
	
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itShouldNotCallRdvAggregate();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldNotCallComplaintManagerGetLocalizedComplaintNames();
	
			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/caseType/);
	
			// `resultingStats`
			itShouldNotResultInStatistics();
		});
	
		describe('when \'caseType\' has a random value', () => {
			before(done => {
				stubDependencies();

				caseType = 'a random string';
	
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itShouldNotCallRdvAggregate();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldNotCallComplaintManagerGetLocalizedComplaintNames();
	
			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/caseType/);
	
			// `resultingStats`
			itShouldNotResultInStatistics();
		});
	
		describe('when invoked with \'null\' dates', () => {
			before(done => {
				stubDependencies();
	
				sut(
					null, // null dates
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itUsesADefaultDateFrom();
			itUsesADefaultDateTo();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();
	
			// `resultingError`
			itDoesNotResultInAnError();
		});
	
		describe('when invoked with missing \'dateFrom\'', () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						// missing dateFrom
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itUsesADefaultDateFrom();
			itMatchesRendezVousThatOccursBeforeDateTo();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();
	
			// `resultingError`
			itDoesNotResultInAnError();
		});
	
		describe('when invoked with missing \'dateTo\'', () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						dateFrom: dateFrom
						// missing dateTo
					},
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itUsesADefaultDateTo();
			itMatchesRendezVousThatOccursAfterDateFrom();
	
			// `complaintManager.getLocalizedComplaintNames`
			itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();
	
			// `resultingError`
			itDoesNotResultInAnError();
		});
	});

	describe('when invoked with a valid payload', () => {
		describe('with externalAppointment set to true', () => {
			before(done => {
				stubDependencies();

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itMatchesRendezVousThatOccursAfterDateFrom();
			itMatchesRendezVousThatOccursBeforeDateTo();
			itMatchesRendezVousForTheSpecifiedChs();
			itMatchesRendezVousForTheSpecifiedClinics();
			itMatchesSpecifiedRendezVousStatuses();

			// `complaintManager.getLocalizedComplaintNames`
			itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();

			// `resultingError`
			itDoesNotResultInAnError();
		});
		describe('with externalAppointment set to false', () => {
			before(done => {
				stubDependencies();
				externalAppoinment = false;
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					isTrialMode,
					caseType,
					externalAppoinment,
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
			itMatchesRendezVousThatOccursAfterDateFrom();
			itMatchesRendezVousThatOccursBeforeDateTo();
			itMatchesRendezVousForTheSpecifiedChs();
			itMatchesRendezVousForTheSpecifiedClinics();
			itMatchesSpecifiedRendezVousStatuses();

			// `complaintManager.getLocalizedComplaintNames`
			itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally();

			// `resultingError`
			itDoesNotResultInAnError();
		});
	});

	function stubDependencies() {
		isTrialMode = false;
		dateFrom = '2019-01-01T12:00:00';
		dateTo = '2019-12-31T12:00:00';
		rdvStatuses = [RDV_STATUSES.RETURNED, RDV_STATUSES.CANCELED ];
		places = {chs:[ '01', '02', '03' ], clinics: ['21', '22'], ciusss: ['10']} ;
		caseType = CASE_TYPES.ALL;
		externalAppoinment = false;

		aggregateResult = [
			{
				total:2,
				returned:0,
				cancelled:0,
				complaint: "some complaint",
				complaintId: 100
			},
			{
				total:4,
				returned:1,
				cancelled:1,
				complaint: "another complaint",
				complaintId: 200
			}
		];

		complaintsResult = [
			{
				name: "some complaint",
				complaintId: 100
			},
			{
				name: "another complaint",
				complaintId: 200
			},
			{
				name: "yet another complaint",
				complaintId: 300
			}
		]

		sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, aggregateResult));
		sinon.stub(complaintManager, 'getLocalizedComplaintNames').callsFake((local, callback) => callback(null, complaintsResult));
	}

	function restoreAllStubs() {
		Rdv.aggregate.restore();
		complaintManager.getLocalizedComplaintNames.restore();
	}


	// `resultingError`

	function itResultsInErrorCode(errorCode) {
		it(`results in a "${ errorCode }" error`, () => {
			expect(resultingError).to.be.instanceof(ReorientationError)
				.and.to.have.ownProperty('code').which.equals(errorCode);
		});
	}

	function itResultsInErrorMessage(regex) {
		it(`results in an error with a message that matches "${ regex }"`, () => {
			expect(resultingError).to.have.ownProperty('message').which.matches(regex);
		});
	}

	function itDoesNotResultInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}


	// `resultingStats`

	function itShouldNotResultInStatistics() {
		it('should not result in statistics', () => {
			expect(resultingStats).not.to.exist;
		});
	}


	// `complaintManager.getLocalizedNames`
	
	function itShouldNotCallComplaintManagerGetLocalizedComplaintNames() {
		it(`should not call 'complaintManager.getLocalizedNames'`, () => {
			expect(complaintManager.getLocalizedComplaintNames).to.have.not.been.called;
		});
	}
	
	function itShouldCallComplaintManagerGetLocalizedComplaintNamesNormally() {
		it(`should call 'complaintManager.getLocalizedNames' once`, () => {
			expect(complaintManager.getLocalizedComplaintNames).to.have.been.calledOnce;
		});
		it(`should call 'complaintManager.getLocalizedNames' with 2 arguments`, () => {
			expect(complaintManager.getLocalizedComplaintNames.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'complaintManager.getLocalizedNames' with matching type arguments`, () => {
			expect(complaintManager.getLocalizedComplaintNames).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `Rdv.aggregate`

	function itShouldNotCallRdvAggregate() {
		it('should not call \'Rdv.aggregate\'', () => {
			expect(Rdv.aggregate).to.not.have.been.called;
		});
	}

	function itShouldCallRdvAggregateNormally() {
		it(`should call 'Rdv.aggregate' twice`, () => {
			expect(Rdv.aggregate).to.have.been.calledTwice;
		});
		it(`should call 'Rdv.aggregate' with 2 arguments in first call`, () => {
			expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Rdv.aggregate' with matching type arguments`, () => {
			expect(Rdv.aggregate).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.func
			);
		});
	}

	function itUsesADefaultDateFrom() {
		it('uses a default "date from"', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.rdvTime).to.have.ownProperty('$gte').which.exist;
		});
	}

	function itUsesADefaultDateTo() {
		it('uses a default "date to"', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.rdvTime).to.have.ownProperty('$lte').which.exist;
		});
	}

	function itMatchesRendezVousThatOccursAfterDateFrom() {
		it('matches rendez-vous that occurs after "date from" (start of day)', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvTime')
				.which.has.ownProperty('$gte')
				.equalTime(moment(dateFrom).startOf('day').toDate());

			// TODO : REMOVE TEMPORARY ASSERTION, TO REMOVE AFTER REFACTOR FOR OBSOLETE COMPLAINT
			expect(Rdv.aggregate).callCount(2);
		});
	}

	function itMatchesRendezVousThatOccursBeforeDateTo() {
		it('matches rendez-vous that occurs before "date to" (end of day)', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvTime')
				.which.has.ownProperty('$lte')
				.equalTime(moment(dateTo).endOf('day').toDate());

			// TODO : REMOVE TEMPORARY ASSERTION, TO REMOVE AFTER REFACTOR FOR OBSOLETE COMPLAINT
			expect(Rdv.aggregate).callCount(2);
		});
	}

	function itMatchesRendezVousForTheSpecifiedChs() {
		it('matches rendez-vous for the specified chs', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('idPlaceCreator')
				.which.has.ownProperty('$in').which.deep.equals(places.chs.concat(places.ciusss));

			//TODO REMOVE TEMPORARY ASSERTION, TO REMOVE AFTER REFACTOR FOR OBSOLETE COMPLAINT
			expect(Rdv.aggregate).callCount(2);
		});
	}

	function itMatchesRendezVousForTheSpecifiedClinics() {
		it('matches rendez-vous for the specified clinics', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('idClinic')
				.which.has.ownProperty('$in').equals(places.clinics);

			//TODO REMOVE TEMPORARY ASSERTION, TO REMOVE AFTER REFACTOR FOR OBSOLETE COMPLAINT
			expect(Rdv.aggregate).callCount(2);
		});
	}

	function itMatchesSpecifiedRendezVousStatuses() {
		it('group specified rendez-vous statuses', () => {
			let aggregations = Rdv.aggregate.getCall(0).args[0];
			let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

			rdvStatuses.forEach(s => {
				let sumOperation = { $sum : { $cond: {
							if: { $eq: [ '$rdvStatus', s] },
							then: 1,
							else: 0
						} } };

				expect(groupStage.$group).to.have.ownProperty(s).which.deep.equals(sumOperation);
			});

			let sumOperation = { $sum : { $cond: {
						if: {  $ne: [ '$rdvStatus', RDV_STATUSES.REMOVED]  },
						then: 1,
						else: 0
					} } };

			expect(groupStage.$group).to.have.ownProperty('total').which.deep.equals(sumOperation);

			expect(groupStage.$group).to.have.ownProperty('_id')
				.equals('$rdvComplaintId');

			//TODO REMOVE TEMPORARY ASSERTION, TO REMOVE AFTER REFACTOR FOR OBSOLETE COMPLAINT
			expect(Rdv.aggregate).callCount(2);
		});
	}
});
