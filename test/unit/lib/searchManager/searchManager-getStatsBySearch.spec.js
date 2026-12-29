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
const RDV_GROUPINGS = require('../../../../lib/rdvGroupings');
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const searchManager = require('../../../../lib/searchManager');

// System under test
const sut = searchManager.getStatsBySearch;

describe('searchManager.getStatsBySearch', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let aggregateResult;
	let resultingError, resultingStats;

	let dateFrom, dateTo, clinics, hospitals, institutions, rdvStatuses, groupBy, caseType, externalAppointment;
	const tzid = "America/New_York";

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
				groupBy,
				caseType,
				externalAppointment,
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
					groupBy,
					caseType,
					externalAppointment,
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
					groupBy,
					caseType,
					externalAppointment,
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

		describe(`when called with a null 'group by'`, () => {
			before(done => {
				stubDependencies();

				groupBy = null;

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
					groupBy,
					caseType,
					externalAppointment,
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
			itResultsInErrorMessage(/groupBy/);
			itDoesNotResultInStatistics();
			itShouldNotCallRdvAggregate();
		});

		describe(`when called with an invalid 'group by'`, () => {
			before(done => {
				stubDependencies();

				groupBy = 'random group by';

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
					groupBy,
					caseType,
					externalAppointment,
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
			itResultsInErrorMessage(/groupBy/);
			itDoesNotResultInStatistics();
			itShouldNotCallRdvAggregate();
		});

		describe(`when called with an invalid 'case type'`, () => {
			before(done => {
				stubDependencies();

				caseType = 'random case type';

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
					groupBy,
					caseType,
					externalAppointment,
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
			itResultsInErrorMessage(/caseType/);
			itDoesNotResultInStatistics();
			itShouldNotCallRdvAggregate();
		});

		describe('when grouping by days with a date interval greater than 3 months', () => {
			before(done => {
				stubDependencies();
				dateFrom = '2019-01-01T00:00:00';
				dateTo = moment(dateFrom).add(3, 'months').toISOString();
				groupBy = RDV_GROUPINGS.DAY;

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
					groupBy,
					caseType,
					externalAppointment,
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

			itResultsInErrorCode(errorCodes.InvalidDateRange);
			itDoesNotResultInStatistics();
			itShouldNotCallRdvAggregate();
		});

		describe('when grouping by weeks with a date interval greater than 13 months', () => {
			before(done => {
				stubDependencies();
				dateFrom = '2019-01-01T00:00:00';
				dateTo = moment(dateFrom).add(13, 'months').toISOString();

				groupBy = RDV_GROUPINGS.WEEK;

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
					groupBy,
					caseType,
					externalAppointment,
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

			itResultsInErrorCode(errorCodes.InvalidDateRange);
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
					groupBy,
					caseType,
					externalAppointment,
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
					groupBy,
					caseType,
					externalAppointment,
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
					groupBy,
					caseType,
					externalAppointment,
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

	describe('usually', () => {

		describe('with regular appointment type', () => {
			before(done => {
				stubDependencies();
				caseType = CASE_TYPES.REGULAR;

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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses();

			it('call match stage with params for regular appointment', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
				expect(matchStage.$match.$and[0]).to.have.ownProperty('rdvTime')
					.which.has.ownProperty('$gte')
					.equalTime(moment(dateFrom).startOf('day').toDate());
				expect(matchStage.$match.$and[0]).to.have.ownProperty('rdvTime')
					.which.has.ownProperty('$lte')
					.equalTime(moment(dateTo).endOf('day').toDate());
				expect(matchStage.$match.$and[0]).to.have.ownProperty('idClinic')
					.which.has.ownProperty('$in').equals(clinics);
				expect(matchStage.$match.$and[0]).to.have.ownProperty('idPlaceCreator')
					.which.has.ownProperty('$in').deep.equals(hospitals.concat(institutions));
				expect(matchStage.$match.$and[1].$or[0]).to.have.ownProperty('suspectedCovid')
					.which.has.ownProperty('$eq').equals(false);
				expect(matchStage.$match.$and[1].$or[1]).to.have.ownProperty('suspectedCovid')
					.which.has.ownProperty('$exists').equals(false);

			});

			it('groups rendez-vous by clinics', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id').which.equals('$idClinic');
			});
			it('counts the number of rendez-vous per group', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('count')
					.which.has.ownProperty('$sum').equals(1);
			});

			// `resultingStats`
			itDoesNotResultInAnError();
			it('adds records for missing clinics', () => {
				expect(resultingStats).to.exist.and.to.have.ownProperty('length').greaterThan(0);

				let c2Stats = resultingStats.find(s => s._id === 'c2');
				expect(c2Stats).to.exist.and.to.have.ownProperty('count').equals(0);
			});
		});

		describe('with suspectedCovid appointment type', () => {
			before(done => {
				stubDependencies();
				caseType = CASE_TYPES.COVID19;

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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
			itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
			itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
			itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses();

			it('call match stage with suspectedCovid set to true', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

				expect(matchStage.$match).to.have.ownProperty('suspectedCovid').to.have.ownProperty('$eq').equals(true);
			});

			it('groups rendez-vous by clinics', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id').which.equals('$idClinic');
			});

			it('counts the number of rendez-vous per group', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('count')
					.which.has.ownProperty('$sum').equals(1);
			});

			// `resultingStats`
			itDoesNotResultInAnError();
			it('adds records for missing clinics', () => {
				expect(resultingStats).to.exist.and.to.have.ownProperty('length').greaterThan(0);

				let c2Stats = resultingStats.find(s => s._id === 'c2');
				expect(c2Stats).to.exist.and.to.have.ownProperty('count').equals(0);
			});
		});

		describe('when grouping by clinics', () => {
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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
			itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
			itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
			itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses();
			it('groups rendez-vous by clinics', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id').which.equals('$idClinic');
			});
			it('counts the number of rendez-vous per group', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('count')
					.which.has.ownProperty('$sum').equals(1);
			});

			// `resultingStats`
			itDoesNotResultInAnError();
			it('adds records for missing clinics', () => {
				expect(resultingStats).to.exist.and.to.have.ownProperty('length').greaterThan(0);

				let c2Stats = resultingStats.find(s => s._id === 'c2');
				expect(c2Stats).to.exist.and.to.have.ownProperty('count').equals(0);
			});
		});

		describe('when grouping by day', () => {
			before(done => {
				stubDependencies();
				dateTo = moment().toISOString();
				dateFrom = moment(dateTo).subtract(3, 'month').add(2, 'day').toISOString();

				groupBy = RDV_GROUPINGS.DAY;

				aggregateResult = [
					{
						_id: '2019-01-12',
						taken: 12,
						seen: 10,
						left: 2
					},
					{
						_id: '2019-03-08',
						taken: 20,
						seen: 19,
						left: 1
					}
				];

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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
			itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
			itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
			itShouldCallRdvAggregateMatchingAllStatusExceptRemoved();
			itShouldCallRdvAggregateCountingRendezVousByStatuses();
			it('groups rendez-vous by days', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('$dateToString');
				expect(groupStage.$group._id.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.$dateToString).to.have.ownProperty('format').equals('%Y-%m-%d');
			});

			// `resultingStats`
			itDoesNotAddClinicRecords();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when grouping by weeks', () => {
			before(done => {
				stubDependencies();

				groupBy = RDV_GROUPINGS.WEEK;

				aggregateResult = [
					{
						_id: '2019-07',
						taken: 12,
						seen: 10,
						left: 2
					},
					{
						_id: '2019-42',
						taken: 20,
						seen: 19,
						left: 1
					}
				];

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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
			itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
			itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
			itShouldCallRdvAggregateMatchingAllStatusExceptRemoved();
			itShouldCallRdvAggregateCountingRendezVousByStatuses();
			it('groups rendez-vous by ISO 8601 weeks', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('$dateToString');

				expect(groupStage.$group._id.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.$dateToString).to.have.ownProperty('format').equals('%G-%V');

			});

			// `resultingStats`
			itDoesNotAddClinicRecords();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when grouping by month', () => {
			before(done => {
				stubDependencies();

				groupBy = RDV_GROUPINGS.MONTH;

				aggregateResult = [
					{
						_id: '2019-01',
						taken: 12,
						seen: 10,
						left: 2
					},
					{
						_id: '2019-03',
						taken: 20,
						seen: 19,
						left: 1
					}
				];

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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
			itShouldCallRdvAggregateMatchingRendezVousForTheSpecifiedClinics();
			itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
			itShouldCallRdvAggregateMatchingAllStatusExceptRemoved();
			itShouldCallRdvAggregateCountingRendezVousByStatuses();
			it('groups rendez-vous by months', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('$dateToString');

				expect(groupStage.$group._id.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.$dateToString).to.have.ownProperty('format').equals('%Y-%m');

			});

			// `resultingStats`
			itDoesNotAddClinicRecords();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when externalAppointment set to true', () => {
			before(done => {
				stubDependencies();
				clinics = [];
				externalAppointment = true;
				aggregateResult = [
					{ _id: null, count: 100 }
				];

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
					groupBy,
					caseType,
					externalAppointment,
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
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();
			itShouldCallRdvAggregateMatchingRendezVousForClinicIdEqNull();
			itShouldCallRdvAggregateMatchingRendezVousReferredByTheSpecifiedInstallations();
			itShouldCallRdvAggregateMatchingSpecifiedRendezVousStatuses();
			it('groups rendez-vous by clinics', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id').which.equals('$idClinic');
			});
			it('counts the number of rendez-vous per group', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('count')
					.which.has.ownProperty('$sum').equals(1);
			});

			// `resultingStats`
			itDoesNotResultInAnError();
			it('adds records for missing clinics', () => {
				expect(resultingStats).to.exist.and.to.have.ownProperty('length').greaterThan(0);

				let noClinicStats = resultingStats.find(s => s._id === null);
				expect(noClinicStats).to.exist.and.to.have.ownProperty('count').equals(100);
			});
		});
	});

	function stubDependencies() {
		dateFrom = '2019-01-01T12:00:00';
		dateTo = '2019-12-31T12:00:00';
		clinics = [ 'c1', 'c2', 'c3' ];
		hospitals = [ 'h1', 'h2' ];
		institutions = [ 'i0' ];
		rdvStatuses = [ RDV_STATUSES.TAKEN, RDV_STATUSES.SEEN, RDV_STATUSES.LEFT ];
		groupBy = RDV_GROUPINGS.CLINIC;
		caseType = CASE_TYPES.ALL;
		externalAppointment = false;

		aggregateResult = [
			{ _id: 'c1', count: 200 },
			{ _id: 'c3', count: 150 }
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
		it(`should call 'Rdv.aggregate' with 2 arguments`, () => {
			expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Rdv.aggregate' with matching type arguments`, () => {
			expect(Rdv.aggregate).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.func
			);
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

	function itShouldCallRdvAggregateMatchingAllStatusExceptRemoved() {
		it(`should call 'Rdv.aggregate' matching all rendez-vous statuses except 'removed'`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const groupStage = aggregations.find(s => s.hasOwnProperty('$group'));
			const sumOperation = { $sum : { $cond: {
						if: {  $ne: [ '$rdvStatus', RDV_STATUSES.REMOVED]  },
						then: 1,
						else: 0
					} } };

			expect(groupStage.$group).to.have.ownProperty('total').which.deep.equals(sumOperation);
		});
	}

	function itShouldCallRdvAggregateCountingRendezVousByStatuses() {
		it(`should call 'Rdv.aggregate' counts rendez-vous by statuses`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

			rdvStatuses.forEach(s => {
				const sumOperation = { $sum : { $cond: {
							if: { $eq: [ '$rdvStatus', s] },
							then: 1,
							else: 0
						} } };
				expect(groupStage.$group).to.have.ownProperty(s).which.deep.equals(sumOperation);
			});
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

	function itDoesNotAddClinicRecords() {
		it('does not add clinic records', () => {
			const clinicResults = resultingStats.filter(s => clinics.indexOf(s._id) !== -1);

			expect(clinicResults).to.have.length(0);
		});
	}
});
