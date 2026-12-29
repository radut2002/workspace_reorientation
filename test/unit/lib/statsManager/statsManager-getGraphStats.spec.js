'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;

// Librairies
const moment = require('moment-timezone');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const { STATS_RANGE } = require('../../../../lib/utils');
const placeManager = require('../../../../lib/placeManager');
const Rdv = require('mongoose').model('Rdv');
const statsManager = require('../../../../lib/statsManager');

// System under test
const sut = statsManager.getGraphStats;

describe('statsManager.getGraphStats()', () => {
	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let range, placeId, aggRes, error, resultingError, resultingStats;

	describe(`when 'placeManager.getPlacesAndDependents' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(error));

			sut(range, placeId, i18n, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `Rdv.aggregate`
		itShouldNotCallRdvAggregate();

		// `resultingError`
		itShouldResultWithAnError();

		// `resultingStats`
		itShouldNotReturnResult();
	});

	describe(`when 'Rdv.aggregate' returns an error`, () => {
		before(done => {
			stubDependencies();

			range = STATS_RANGE.WEEK;
			error = new Error('some error');
			Rdv.aggregate.callsFake((aggregations, callback) => callback(error));

			sut(range, placeId, i18n, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally(STATS_RANGE.WEEK);

		// `resultingError`
		itShouldResultWithAnError();

		// `resultingStats`
		itShouldNotReturnResult();
	});

	describe('called with an invalid `range`', () => {
		before(done => {
			stubDependencies();

			range = 'random range';

			sut(range, placeId, i18n, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);

		// 'placeManager.getPlacesAndDependents'
		itShouldNotCallPlaceManagerGetPlacesAndDependents();

		// `Rdv.aggregate`
		itShouldNotCallRdvAggregate();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingStats`
		itShouldNotReturnResult();
	});

	describe(`usually`, () => {
		Object.values(STATS_RANGE).filter(r => r !== STATS_RANGE.FOREVER).forEach(r => {
			describe(`for range '${r}'`, () => {
				before(done => {
					stubDependencies();

					range = r;

					switch (range) {
						case STATS_RANGE.WEEK:
							aggRes = [
								{ _id: moment().startOf('week').add(1, 'day').format('YYYY-MM-DD'), counts: [{ placeId: '05', count: 1 }] },
								{ _id: moment().startOf('week').add(2, 'day').format('YYYY-MM-DD'), counts: [{ placeId: '06', count: 1 }, { placeId: '06', count: 1 }] },
							];
							break;
						case STATS_RANGE.MONTH:
							aggRes = [
								{ _id: moment().startOf('month').format('GGGG-WW'), counts: [{ placeId: '05', count: 1 }] },
								{ _id: moment().startOf('month').add(1, 'week').format('GGGG-WW'), counts: [{ placeId: '06', count: 1 }, { placeId: '06', count: 1 }] },
							];
							break;
						case STATS_RANGE.LAST_MONTH:
							aggRes = [
								{ _id: moment().subtract(1, 'month').startOf('month').format('GGGG-WW'), counts: [{ placeId: '05', count: 1 }] },
								{ _id: moment().subtract(1, 'month').startOf('month').add(1, 'week').format('GGGG-WW'), counts: [{ placeId: '06', count: 1 }, { placeId: '06', count: 1 }] },
							];
							break;
						case STATS_RANGE.YEAR:
							aggRes = [
								{ _id: moment().subtract(1, 'year').add(3, 'month').format('YYYY-MM'), counts: [{ placeId: '05', count: 1 }] },
								{ _id: moment().subtract(1, 'year').add(2, 'month').format('YYYY-MM'), counts: [{ placeId: '06', count: 1 }, { placeId: '06', count: 1 }] },
							];
							break;
					}

					Rdv.aggregate.callsFake((aggregations, callback) => callback(null, aggRes));

					sut(range, placeId, i18n, (err, stats) => {
						resultingError = err;
						resultingStats = stats;
						done();
					});
				});
		
				after(restoresAllStubs);
		
				// 'placeManager.getPlacesAndDependents'
				itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

				// `Rdv.aggregate`
				itShouldCallRdvAggregateNormally(r);

				// `resultingError`
				itShouldNotResultWithAnError();

				// `resultingStats`
				itShouldReturnResult();
			});
		});
	});


	function stubDependencies() {
		placeId = '11';
		range = STATS_RANGE.WEEK;
		aggRes = [
			{ _id: '2020-05', counts: [{ placeId: '05', count: 1 }] },
			{ _id: '2020-06', counts: [{ placeId: '06', count: 1 }, { placeId: '06', count: 1 }] },
		];

		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((placeId, callback) => callback(null, [placeId]));
		sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, aggRes));
	}

	function restoresAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		Rdv.aggregate.restore();
	}


	// 'placeManager.getPlacesAndDependents'

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it(`should not call 'placeManager.getPlacesAndDependents'`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with matching types params`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with the place ID`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.have.deep.equal(placeId);
		});
	}


	// `Rdv.aggregate`

	function itShouldNotCallRdvAggregate() {
		it(`should not call 'Rdv.aggregate'`, () => {
			expect(Rdv.aggregate).to.have.not.been.called;
		});
	}

	function itShouldCallRdvAggregateNormally(r) {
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
		it(`should call 'Rdv.aggregate' with '$match' as first stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0]).to.have.property('$match');
		});
		it(`should call 'Rdv.aggregate' with 'idClinic' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('idClinic')
				.which.has.property('$in')
				.which.includes(placeId);
		});
		it(`should call 'Rdv.aggregate' with 'rdvTime' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime');
		});
		switch (r) {
			case STATS_RANGE.WEEK:
				it(`should call 'Rdv.aggregate' with a 'from' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$gte')
						.which.deep.equals(moment().subtract(5, 'days').startOf('day').toDate());
				});
				it(`should call 'Rdv.aggregate' with a 'to' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$lte')
						.which.deep.equals(moment().add(1, 'days').endOf('day').toDate());
				});
				break;
			case STATS_RANGE.MONTH:
				it(`should call 'Rdv.aggregate' with a 'from' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$gte')
						.which.deep.equals(moment().startOf('month').toDate());
				});
				it(`should call 'Rdv.aggregate' with a 'to' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$lte')
						.which.deep.equals(moment().endOf('month').toDate());
				});
				break;
			case STATS_RANGE.LAST_MONTH:
				it(`should call 'Rdv.aggregate' with a 'from' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$gte')
						.which.deep.equals(moment().subtract(1, 'month').startOf('month').toDate());
				});
				it(`should call 'Rdv.aggregate' with a 'to' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$lte')
						.which.deep.equals(moment().subtract(1, 'month').endOf('month').toDate());
				});
				break;
			case STATS_RANGE.YEAR:
				it(`should call 'Rdv.aggregate' with a 'from' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$gte')
						.which.deep.equals(moment().subtract(1, 'year').startOf('month').toDate());
				});
				it(`should call 'Rdv.aggregate' with a 'to' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$lte')
						.which.deep.equals(moment().endOf('month').toDate());
				});
				break;
			case STATS_RANGE.FOREVER:
				it(`should call 'Rdv.aggregate' with a 'from' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$gte')
						.which.deep.equals(moment().startOf('day').month(5).date(15).year(2015).toDate());
				});
				it(`should call 'Rdv.aggregate' with a 'to' date in 'rdvTime' in '$match' stage`, () => {
					expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime')
						.which.has.property('$lte')
						.which.deep.equals(moment().add(1, 'days').endOf('day').toDate());
				});
				break;
		}
		it(`should call 'Rdv.aggregate' with 'rdvStatus' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvStatus');
		});
		it(`should call 'Rdv.aggregate' with 'deleted' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('deleted');
		});
		it(`should call 'Rdv.aggregate' with '$group' as second stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][1]).to.have.property('$group');
		});
	}


	// `resultingError`

	function itShouldNotResultWithAnError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithAnError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldResultWithReorError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with an error of type Reorientation`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with an invalid stats range error code`, () => {
			expect(resultingError).to.have.property('code').which.equals(errorCodes.InvalidStatsRange);
		});
		it(`should result with a message having the wrong range`, () => {
			expect(resultingError).to.have.property('message').which.contains(range);
		});
		it(`should result with status 400`, () => {
			expect(resultingError).to.have.property('status').which.equals(400);
		});
	}


	// `resultingStats`

	function itShouldNotReturnResult() {
		it(`should not return a result`, () => {
			expect(resultingStats).to.not.exist;
		});
	}

	function itShouldReturnResult() {
		it(`should return a result`, () => {
			expect(resultingStats).to.exist;
		});
		it(`should return an object`, () => {
			expect(resultingStats).to.be.an('object');
		});
		it(`should return 'from' property, containing a string`, () => {
			expect(resultingStats).to.have.property('from').which.is.a('string');
		});
		it(`should return 'to' property, containing a string`, () => {
			expect(resultingStats).to.have.property('to').which.is.a('string');
		});
		it(`should return 'stats' property, containing an object`, () => {
			expect(resultingStats).to.have.property('stats').which.is.an('array');
		});
		it(`should return 'total' property, containing a number`, () => {
			expect(resultingStats).to.have.property('total').which.is.an('Number').which.equals(3);
		});
		it(`should return 'max' property, containing a number`, () => {
			expect(resultingStats).to.have.property('max').which.is.an('Number').which.equals(1);
		});
	}
});
