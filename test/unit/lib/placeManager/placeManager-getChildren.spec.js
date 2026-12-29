'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// System under test
const tzid = "America/New_York";
const moment = require('moment-timezone');
moment.tz.setDefault(tzid);
const placeManager = require('../../../../lib/placeManager');
const mongoose = require('mongoose');
const Sector = mongoose.model('Sector');
const Place = mongoose.model('Place');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const sut = placeManager.getChildren;

describe('placeManager.getChildren()', () => {

	var sectorId, sector, interval, useSupportPandemicClinics, aggregateResult, error, resultingError, resultingPlaces, mockPlaceAg;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when `Sector.findOne` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some low-level error when calling `Sector.findOne`.');
			Sector.findOne.callsFake((match, project, callback) => callback(error));

			sut(sectorId, interval, useSupportPandemicClinics, (err, result) => {
				resultingError = err;
				resultingPlaces = result;
				done();
			});
		});

		after(restoreAllStubs);

		itInvokesSectorFindOneCorrectly();
		itDoesNotInvokePlaceAggregate();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();

	});

	describe('when `Place.aggregate` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some low-level error when calling `Place.aggregate`.');
			mockPlaceAg = {
				exec: function (callback) {
					callback(error, null);
				}
			}
			Place.aggregate.returns(mockPlaceAg);

			sut(sectorId, interval, useSupportPandemicClinics, (err, result) => {
				resultingError = err;
				resultingPlaces = result;
				done();
			});
		});

		after(restoreAllStubs);

		itInvokesSectorFindOneCorrectly();
		itInvokesPlaceAggregateCorrectly();
		itCallsBackWithTheError();
		itDoesNotResultInPlaces();

	});

	describe('when the requested sector ID can not be found', () => {

		before(done => {
			stubDependencies();

			Sector.findOne.callsFake((match, project, callback) => callback(null, null));

			sut(sectorId, interval, useSupportPandemicClinics, (err, result) => {
				resultingError = err;
				resultingPlaces = result;
				done();
			});
		});

		after(restoreAllStubs);

		itInvokesSectorFindOneCorrectly();
		itDoesNotInvokePlaceAggregate();
		it('results in a "NoSuchSector" error', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
				.which.has.property('code', errorCodes.NoSuchSector);
		});
		itDoesNotResultInPlaces();

	});

	describe('usually', () => {

		before(done => {
			stubDependencies();
			sut(sectorId, interval, useSupportPandemicClinics, (err, result) => {
				resultingError = err;
				resultingPlaces = result;
				done();
			});
		});

		after(restoreAllStubs);

		itInvokesSectorFindOneCorrectly();
		itInvokesPlaceAggregateCorrectly();
		itDoesNotResultsInAnError();
		itResultsInOrderedClinicsFromAggregateResult();

	});

	function stubDependencies() {

		interval = {
			dateFrom: moment.tz('2019-04-01T04:00:00.000Z', tzid),
			dateTo: moment.tz('2019-04-30T04:00:00.000Z', tzid)
		};

		// Sector.findOne
		sectorId = 22;
		sector = {
			clinicIds: [ '10', '20', '30' ]
		};
		sinon.stub(Sector, 'findOne').callsFake((match, select, callback) => callback(null, sector));

		useSupportPandemicClinics = false;

		// Place.aggregate
		aggregateResult = [
			{
				placeId: '10',
				schedules: [{
					blockedHours: {
						sun: [],
						sat: [],
						fri: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						thu: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						wed: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						tue: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						mon: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						holiday: []
					},
					hours: {
						sun: {
							open: 360,
							close: 360
						},
						sat: {
							open: 540,
							close: 1020
						},
						fri: {
							open: 420,
							close: 1140
						},
						thu: {
							open: 420,
							close: 1140
						},
						wed: {
							open: 420,
							close: 1140
						},
						tue: {
							open: 420,
							close: 1140
						},
						mon: {
							open: 420,
							close: 1140
						},
						holiday: {
							open: 360,
							close: 360
						}
					},
					openSlotAgreementAmount: {
						sun: 0,
						sat: 0,
						fri: 0,
						thu: 0,
						wed: 0,
						tue: 0,
						mon: 0,
						holiday: 0
					},
					dateFrom: moment.tz('2015-06-01T04:00:00.000Z', tzid).startOf('day').toDate(),
					dateTo: moment.tz('2020-12-31T04:00:00.000Z', tzid).endOf('day').toDate(),
					approvalDate: null,
					approvedFrom: ""
				}],
			},
			{
				placeId: '20',
				schedules: [{
					blockedHours: {
						sun: [],
						sat: [],
						fri: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						thu: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						wed: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						tue: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						mon: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						holiday: []
					},
					hours: {
						sun: {
							open: 360,
							close: 360
						},
						sat: {
							open: 540,
							close: 1020
						},
						fri: {
							open: 420,
							close: 1140
						},
						thu: {
							open: 420,
							close: 1140
						},
						wed: {
							open: 420,
							close: 1140
						},
						tue: {
							open: 420,
							close: 1140
						},
						mon: {
							open: 420,
							close: 1140
						},
						holiday: {
							open: 360,
							close: 360
						}
					},
					openSlotAgreementAmount: {
						sun: 0,
						sat: 0,
						fri: 0,
						thu: 0,
						wed: 0,
						tue: 0,
						mon: 0,
						holiday: 0
					},
					dateFrom: moment.tz('2015-06-01T04:00:00.000Z', tzid).startOf('day').toDate(),
					dateTo: moment.tz('2020-12-31T04:00:00.000Z', tzid).endOf('day').toDate(),
					approvalDate: null,
					approvedFrom: ""
				}],
			},
			{
				placeId: '30',
				schedules: [{
					blockedHours: {
						sun: [],
						sat: [],
						fri: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						thu: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						wed: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						tue: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						mon: [
							450,
							510,
							570,
							690,
							810,
							930,
							990,
							1050
						],
						holiday: []
					},
					hours: {
						sun: {
							open: 360,
							close: 360
						},
						sat: {
							open: 540,
							close: 1020
						},
						fri: {
							open: 420,
							close: 1140
						},
						thu: {
							open: 420,
							close: 1140
						},
						wed: {
							open: 420,
							close: 1140
						},
						tue: {
							open: 420,
							close: 1140
						},
						mon: {
							open: 420,
							close: 1140
						},
						holiday: {
							open: 360,
							close: 360
						}
					},
					openSlotAgreementAmount: {
						sun: 0,
						sat: 0,
						fri: 0,
						thu: 0,
						wed: 0,
						tue: 0,
						mon: 0,
						holiday: 0
					},
					dateFrom: moment.tz('2015-06-01T04:00:00.000Z', tzid).startOf('day').toDate(),
					dateTo: moment.tz('2020-12-31T04:00:00.000Z', tzid).endOf('day').toDate(),
					approvalDate: null,
					approvedFrom: ""
				}],
			}
		];

		sinon.stub(Place, 'aggregate').callsFake((aggregations, callback) => callback(null, aggregateResult));
		mockPlaceAg = {
			exec: function (callback) {
				callback(null, aggregateResult);
			}
		}
		Place.aggregate.returns(mockPlaceAg);
	}

	function restoreAllStubs() {
		Sector.findOne.restore();
		Place.aggregate.restore();
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});
	}

	function itDoesNotResultInPlaces() {
		it('does not result in sectors', () => {
			expect(resultingPlaces).to.not.exist;
		});
	}

	function itDoesNotInvokePlaceAggregate() {
		it('does not invoke `Place.aggregate`', () => {
			expect(Place.aggregate).to.not.have.been.called;
		});
	}

	function itInvokesSectorFindOneCorrectly() {
		it('invokes `Sector.findOne` correctly', () => {
			expect(Sector.findOne).to.have.been.calledOnceWith(
				sinon.match({ sectorId: sectorId }),
				sinon.match.any,
				sinon.match.func
			);
		});
	}

	function itInvokesPlaceAggregateCorrectly() {
		it('invokes `Place.aggregate` correctly', () => {
			expect(Place.aggregate).to.have.been.calledOnce;

			let aggregations = Place.aggregate.getCall(0).args[0];

			let matchStage = aggregations.find(a => a.hasOwnProperty('$match'));
			expect(matchStage).to.exist;
			expect(matchStage.$match)
				.to.have.property('placeId')
				.which.has.property('$in').which.deep.equals(sector.clinicIds);

			let intervalCondition = {
				$and: [
					{ $gte: [ '$$item',  interval.dateFrom.toDate() ] },
					{ $lte: [ '$$item',  interval.dateTo.toDate() ] }
				]
			};

			let filterSchedulesCondition = {
				$and: [
					{ $lte: [ '$$item.dateFrom',  interval.dateTo.toDate() ] },
					{ $lte: [ interval.dateFrom.toDate() , '$$item.dateTo' ] }
				]
			};

			let projectStage = aggregations.find(a => a.hasOwnProperty('$project'));
			expect(projectStage).to.exist;
			expect(projectStage.$project)
				.to.have.property('punctualClosures')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(intervalCondition);
			expect(projectStage.$project)
				.to.have.property('holidays')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(intervalCondition);
			expect(projectStage.$project)
				.to.have.property('punctualOpenings')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(intervalCondition);
			expect(projectStage.$project)
				.to.have.property('schedules')
				.which.has.property('$filter')
				.which.has.property('cond').which.deep.equals(filterSchedulesCondition);
		});
	}

	function itDoesNotResultsInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itResultsInOrderedClinicsFromAggregateResult() {
		it('results in ordered clinics from aggregate results', () => {
			expect(resultingPlaces).to.have.lengthOf(aggregateResult.length);
			resultingPlaces.forEach((place, index) => {
				expect(place.placeId).to.equal(sector.clinicIds[index]);
			});
		});
	}

});