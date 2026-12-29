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
const RDV_GROUPINGS = require('../../../../lib/rdvGroupings');
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const searchManager = require('../../../../lib/searchManager');

// System under test
const sut = searchManager.getDoctorStatsBySearch;

describe('searchManager.getDoctorStatsBySearch', () => {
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
	let resultingError, resultingStats, expectedResultingStats;

	let dateFrom, dateTo, hospitals, doctors, groupBy, caseType;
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
					chs: hospitals,
				},
				groupBy,
				caseType,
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
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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
						chs: hospitals
					},
					groupBy,
					caseType,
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

				groupBy = RDV_GROUPINGS.DAY;
				caseType = CASE_TYPES.REGULAR;

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						chs: hospitals
					},
					groupBy,
					caseType,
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

			it('call match stage with params for regular appointment', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
				expect(matchStage.$match.$and[0]).to.have.ownProperty('rdvTime')
					.which.has.ownProperty('$gte')
					.equalTime(moment(dateFrom).startOf('day').toDate());
				expect(matchStage.$match.$and[0]).to.have.ownProperty('rdvTime')
					.which.has.ownProperty('$lte')
					.equalTime(moment(dateTo).endOf('day').toDate());
				expect(matchStage.$match.$and[0].doctor).to.have.ownProperty('$exists')
					.which.equals(true);
				expect(matchStage.$match.$and[1].$or[0]).to.have.ownProperty('suspectedCovid')
					.which.has.ownProperty('$eq').equals(false);
				expect(matchStage.$match.$and[1].$or[1]).to.have.ownProperty('suspectedCovid')
					.which.has.ownProperty('$exists').equals(false);
			});

			it('groups rendez-vous by days', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('dateToString');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('format').equals('%Y-%m-%d');
			});

			// `resultingStats`
			itDoesResultInStatistics();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('with regular appointment type - without `places.chs`', () => {
			before(done => {
				stubDependencies();

				groupBy = RDV_GROUPINGS.DAY;
				caseType = CASE_TYPES.REGULAR;

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{},
					groupBy,
					caseType,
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

			it('call match stage with params for regular appointment', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
				expect(matchStage.$match.$and[0]).to.have.ownProperty('rdvTime')
					.which.has.ownProperty('$gte')
					.equalTime(moment(dateFrom).startOf('day').toDate());
				expect(matchStage.$match.$and[0]).to.have.ownProperty('rdvTime')
					.which.has.ownProperty('$lte')
					.equalTime(moment(dateTo).endOf('day').toDate());
				expect(matchStage.$match.$and[0].doctor).to.have.ownProperty('$exists')
					.which.equals(true);
				expect(matchStage.$match.$and[1].$or[0]).to.have.ownProperty('suspectedCovid')
					.which.has.ownProperty('$eq').equals(false);
				expect(matchStage.$match.$and[1].$or[1]).to.have.ownProperty('suspectedCovid')
					.which.has.ownProperty('$exists').equals(false);
			});

			it('groups rendez-vous by days', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('dateToString');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('format').equals('%Y-%m-%d');
			});

			// `resultingStats`
			itDoesResultInStatistics();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('with suspectedCovid appointment type', () => {
			before(done => {
				stubDependencies();

				groupBy = RDV_GROUPINGS.DAY;
				caseType = CASE_TYPES.COVID19;

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						chs: hospitals
					},
					groupBy,
					caseType,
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
			itShouldCallRdvAggregateWithDoctorPropertyToExists();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursAfterDateFrom();
			itShouldCallRdvAggregateMatchingRendezVousThatOccursBeforeDateTo();

			it('call match stage with suspectedCovid set to true', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

				expect(matchStage.$match).to.have.ownProperty('suspectedCovid').to.have.ownProperty('$eq').equals(true);
			});

			it('groups rendez-vous by days', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('dateToString');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('format').equals('%Y-%m-%d');
			});

			// `resultingStats`
			itDoesResultInStatistics();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when grouping by doctor', () => {
			before(done => {
				stubDependencies();

				groupBy = RDV_GROUPINGS.DOCTOR;

				aggregateResult = [
					{  count: 100 }
				]

				expectedResultingStats = [
					{  count: 100 }
				]

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						chs: hospitals
					},
					groupBy,
					caseType,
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
			itShouldCallRdvAggregateWithDoctorPropertyToExists();

			it('groups rendez-vous by doctors', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id').equals(null);
			});

			// `resultingStats`
			itDoesResultInStatistics();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when grouping by day', () => {
			before(done => {
				stubDependencies();

				groupBy = RDV_GROUPINGS.DAY;

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						chs: hospitals
					},
					groupBy,
					caseType,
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
			itShouldCallRdvAggregateWithDoctorPropertyToExists();

			it('groups rendez-vous by days', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('dateToString');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('format').equals('%Y-%m-%d');
			});

			// `resultingStats`
			itDoesResultInStatistics();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when grouping by weeks', () => {
			before(done => {
				stubDependencies();

				//3 weeks
				dateFrom = moment('2019-01-01').toISOString();
				dateTo = moment('2019-01-21').toISOString();

				groupBy = RDV_GROUPINGS.WEEK;

				aggregateResult = [
					{ _id: 'doctor gray', period: '2019-01', count: 10 },
					{ _id: 'doctor gray', period: '2019-03', count: 10 },
					{ _id: 'doctor purple', period: '2019-01',  count: 10 },
					{ _id: 'doctor purple', period: '2019-03',  count: 10 }
				];
				expectedResultingStats = [
					{ '_id': 'doctor gray', '2019-01': 10, '2019-02': 0,'2019-03': 10,'total': 20 },
					{ '_id': 'doctor purple', '2019-01': 10, '2019-02': 0, '2019-03': 10,'total': 20 }
				]

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						chs: hospitals
					},
					groupBy,
					caseType,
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
			itShouldCallRdvAggregateWithDoctorPropertyToExists();

			it('groups rendez-vous by ISO 8601 weeks', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('dateToString');

				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('format').equals('%G-%V');

			});

			// `resultingStats`
			itDoesResultInStatistics();

			// `resultingError`
			itDoesNotResultInAnError();
		});

		describe('when grouping by month', () => {
			before(done => {
				stubDependencies();

				dateFrom = moment('2019-01-01').toISOString();
				dateTo = moment('2019-03-31').toISOString();
				groupBy = RDV_GROUPINGS.MONTH;

				aggregateResult = [
					{ _id: 'doctor gray', period: '2019-01', count: 10 },
					{ _id: 'doctor gray', period: '2019-03', count: 10 },
					{ _id: 'doctor purple', period: '2019-01',  count: 10 },
					{ _id: 'doctor purple', period: '2019-03',  count: 10 }
				];
				expectedResultingStats = [
					{ '_id': 'doctor gray', '2019-01': 10, '2019-02': 0,'2019-03': 10,'total': 20 },
					{ '_id': 'doctor purple', '2019-01': 10, '2019-02': 0, '2019-03': 10,'total': 20 }
				]

				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					{
						chs: hospitals
					},
					groupBy,
					caseType,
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
			itShouldCallRdvAggregateWithDoctorPropertyToExists();

			it('groups rendez-vous by months', () => {
				let aggregations = Rdv.aggregate.getCall(0).args[0];
				let groupStage = aggregations.find(s => s.hasOwnProperty('$group'));

				expect(groupStage.$group).to.have.ownProperty('_id')
					.which.has.ownProperty('dateToString');

				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('date').equals('$rdvTime');
				expect(groupStage.$group._id.dateToString.$dateToString).to.have.ownProperty('format').equals('%Y-%m');

			});

			// `resultingStats`
			itDoesResultInStatistics();

			// resultingError`
			itDoesNotResultInAnError();
		});
	});

	function stubDependencies() {
		dateFrom = moment('2019-01-01').toISOString();
		dateTo = moment('2019-01-02').toISOString();
		hospitals = [ 'h1', 'h2' ];
		doctors = ['doctor gray', 'doctor purple'];
		groupBy = RDV_GROUPINGS.MONTH;
		caseType = CASE_TYPES.ALL;

		aggregateResult = [
			{ _id: 'doctor gray', period: '2019-01-01', count: 5 },
			{ _id: 'doctor gray', period: '2019-01-02', count: 5 },
			{ _id: 'doctor purple', period: '2019-01-01',  count: 5 },
			{ _id: 'doctor purple', period: '2019-01-02',  count: 5 }
		]
		expectedResultingStats = [
			{ '_id': 'doctor gray', '2019-01-01': 5, '2019-01-02': 5, 'total': 10 },
			{ '_id': 'doctor purple', '2019-01-01': 5, '2019-01-02': 5, 'total': 10 },
		]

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

	function itShouldCallRdvAggregateWithDoctorPropertyToExists() {
		it(`should call 'Rdv.aggregate' with doctor to exists`, () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.doctor).to.have.ownProperty('$exists').which.equals(true);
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

	function itDoesResultInStatistics() {
		it(`should result with statistics`, () => {
			expect(resultingStats).to.exist
				.to.deep.equal(expectedResultingStats);
		});
	}

});
