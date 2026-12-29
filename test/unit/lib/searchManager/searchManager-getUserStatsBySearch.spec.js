'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('chai-datetime'));
chai.use(require('sinon-chai'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Librairies
const moment = require('moment');
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const rdvStatus = require('../../../../lib/rdvManager').RDV_STATUSES;
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const searchManager = require('../../../../lib/searchManager');

// System under test
const sut = searchManager.getUserStatsBySearch;

describe('searchManager.getUserStatsBySearch', () => {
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

	let dateFrom, dateTo, places, rdvStatuses, caseType, externalAppointment;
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
				places,
				rdvStatuses,
				caseType,
				externalAppointment,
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

		// `resultingStats`
		itDoesNotResultInStatistics();
	});

	describe(`when a function argument is wrong`, () => {
		describe(`when 'places' is null`, () => {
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
					externalAppointment,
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

			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/places/);

			// `resultingStats`
			itDoesNotResultInStatistics();
		});
	
		describe(`when 'status' is null`, () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					null, // status is null.
					caseType,
					externalAppointment,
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
			
			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/status/);

			// `resultingStats`
			itDoesNotResultInStatistics();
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
					caseType,
					externalAppointment,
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

			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/caseType/);

			// `resultingStats`
			itDoesNotResultInStatistics();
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
					caseType,
					externalAppointment,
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

			// `resultingError`
			itResultsInErrorCode(errorCodes.InvalidParameter);
			itResultsInErrorMessage(/caseType/);

			// `resultingStats`
			itDoesNotResultInStatistics();
		});

		describe(`when 'dates' is null`, () => {
			before(done => {
				stubDependencies();
				sut(
					null, // null dates
					places,
					rdvStatuses,
					caseType,
					externalAppointment,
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

			// `resultingStats`
			itShouldResultInStats();

			// `resultingError`
			itDoesNotResultInAnError();
		});
	
		describe('when \'dateFrom\' is missing', () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						// missing dateFrom
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					caseType,
					externalAppointment,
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

			// `resultingStats`
			itShouldResultInStats();

			// `resultingError`
			itDoesNotResultInAnError();
		});
	
		describe('when \'dateTo\' is missing', () => {
			before(done => {
				stubDependencies();
	
				sut(
					{
						dateFrom: dateFrom
						// missing dateTo
					},
					places,
					rdvStatuses,
					caseType,
					externalAppointment,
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
			itUsesADefaultDateTo();

			// `resultingStats`
			itShouldResultInStats();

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
					caseType,
					externalAppointment,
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
			itMatchesRendezVousForTheSpecifiedPlaces();
			itMatchesSpecifiedRendezVousStatuses();

			// `resultingStats`
			itShouldResultInStats();

			// `resultingError`
			itDoesNotResultInAnError();
		});
		describe('with externalAppointment set to false', () => {
			before(done => {
				stubDependencies();
				externalAppointment = false;
				sut(
					{
						dateFrom: dateFrom,
						dateTo: dateTo
					},
					places,
					rdvStatuses,
					caseType,
					externalAppointment,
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
			itMatchesRendezVousForTheSpecifiedPlaces();
			itMatchesSpecifiedRendezVousStatuses();

			// `resultingStats`
			itShouldResultInStats();

			// `resultingError`
			itDoesNotResultInAnError();
		});
	});

	function stubDependencies() {
		dateFrom = '2019-01-01T12:00:00';
		dateTo = '2019-12-31T12:00:00';
		rdvStatuses = [rdvStatus.RETURNED, rdvStatus.CANCELED ];
		places = [ '01', '02', '03' ];
		caseType = CASE_TYPES.ALL;
		externalAppointment = false;

		aggregateResult = [
			{
				total:2,
				returned:0,
				cancelled:0,
				user:{
					firstName:"Gestionnaire",
					lastName:"Etablissement Est"
				}
			},
			{
				total:4,
				returned:1,
				cancelled:1,
				user:{
					firstName:"Infirmier",
					lastName:"Installation Ouest"
				}
			}
		];

		sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, aggregateResult));
	}

	function restoreAllStubs() {
		Rdv.aggregate.restore();
	}


	// `resultingError`

	function itDoesNotResultInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itResultsInErrorCode(errorCode) {
		it(`results in a '${ errorCode }' error`, () => {
			expect(resultingError).to.be.instanceof(ReorientationError)
				.and.to.have.ownProperty('code').which.equals(errorCode);
		});
	}

	function itResultsInErrorMessage(regex) {
		it(`results in an error with a message that matches '${ regex }'`, () => {
			expect(resultingError).to.have.ownProperty('message').which.matches(regex);
		});
	}


	// `resultingStats`

	function itDoesNotResultInStatistics() {
		it('should not result in statistics', () => {
			expect(resultingStats).not.to.exist;
		});
	}

	function itShouldResultInStats() {
		it('should result in statistics', () => {
			expect(resultingStats).to.exist;
		});
	}

	
	// `Rdv.aggregate`

	function itShouldNotCallRdvAggregate() {
		it(`should not call 'Rdv.aggregate'`, () => {
			expect(Rdv.aggregate).to.have.not.been.called;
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

	function itUsesADefaultDateFrom() {
		it('uses a default \'dateFrom\'', () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.rdvTime).to.have.ownProperty('$gte').which.exist;
		});
	}

	function itUsesADefaultDateTo() {
		it('uses a default \'dateTo\'', () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match.rdvTime).to.have.ownProperty('$lte').which.exist;
		});
	}

	function itMatchesRendezVousThatOccursAfterDateFrom() {
		it('matches rendez-vous that occurs after \'dateFrom\' (start of day)', () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvTime')
				.which.has.ownProperty('$gte')
				.equalTime(moment(dateFrom).startOf('day').toDate());
		});
	}

	function itMatchesRendezVousThatOccursBeforeDateTo() {
		it('matches rendez-vous that occurs before \'dateTo\' (end of day)', () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('rdvTime')
				.which.has.ownProperty('$lte')
				.equalTime(moment(dateTo).endOf('day').toDate());
		});
	}

	function itMatchesRendezVousForTheSpecifiedPlaces() {
		it('matches rendez-vous for the specified places', () => {
			const aggregations = Rdv.aggregate.getCall(0).args[0];
			const matchStage = aggregations.find(s => s.hasOwnProperty('$match'));

			expect(matchStage.$match).to.have.ownProperty('idPlaceCreator')
				.which.has.ownProperty('$in').equals(places);
		});
	}

	function itMatchesSpecifiedRendezVousStatuses() {
		it('group specified rendez-vous statuses', () => {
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

			const sumOperation = { $sum : { $cond: {
						if: {  $ne: [ '$rdvStatus', rdvStatus.REMOVED]  },
						then: 1,
						else: 0
					} } };

			expect(groupStage.$group).to.have.ownProperty('total').which.deep.equals(sumOperation);
			expect(groupStage.$group).to.have.ownProperty('_id')
				.equals('$idCreator');
		});
	}
});
