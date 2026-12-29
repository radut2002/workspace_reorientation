'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Librairies
const moment = require('moment-timezone');
const tzid = "America/New_York";
moment.tz.setDefault(tzid); 
const Rdv = require('mongoose').model('Rdv');
const searchManager = require('../../../../lib/searchManager');

// System under test
const sut = searchManager.getRdvStatsForDateInterval;

describe('searchManager.getRdvStatsForDateInterval()', () => {
	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').which.has.lengthOf(4);
	});

	let dates, places, aggRes, error, resultingError, resultingStats;

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(dates, places, tzid, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();

		// `resultingError`
		itShouldNotResultWithAnError();

		// `resultingStats`
		itShouldReturnResult();
	});

	describe(`when 'Rdv.aggregate' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');
			Rdv.aggregate.callsFake((aggregations, callback) => callback(error, null));

			sut(dates, places, tzid, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();

		// `resultingError`
		itShouldResultWithAnError();

		// `resultingStats`
		itShouldNotReturnResult();
	});

	function stubDependencies() {
		dates = {
			dateFrom: moment.tz(tzid).toISOString(),
			dateTo: moment.tz(tzid).add('1', 'week').toISOString()
		};
		places = {
			clinics: ['01', '02'],
			chs: ['11'],
			ciusss: ['20']
		};

		aggRes = [
			{
				_id: '01',
				periods: [
					{ period: moment.tz(tzid).format('YYYY-MM-DD'), counts: 2 }
				]
			}
		];

		sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, aggRes));
	}

	function restoresAllStubs() {
		Rdv.aggregate.restore();
	}


	// `Rdv.aggregate`

	function itShouldNotCallRdvAggregate() {
		it(`should not call 'Rdv.aggregate'`, () => {
			expect(Rdv.aggregate).to.have.not.been.called;
		});
	}

	function itShouldCallRdvAggregateNormally(includeAll, r) {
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
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('idClinic');
		});
		it(`should call 'Rdv.aggregate' with 'rdvTime' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvTime');
		});
		it(`should call 'Rdv.aggregate' with 'rdvStatus' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('rdvStatus');
		});
		it(`should call 'Rdv.aggregate' with 'idPlaceCreator' in '$match' stage`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0].$match).to.have.property('idPlaceCreator');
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
		it(`should return periods for clinics having the same length as the number of days in the interval`, () => {
			const periodsForTheFirstClinic = Object.values(resultingStats)[0];
			expect(Object.keys(periodsForTheFirstClinic)).to.have.lengthOf(moment(dates.dateTo).diff(moment(dates.dateFrom), 'days') + 1);
		});
		it(`should return an object having the same length as the number of clinics in the request`, () => {
			expect(Object.keys(resultingStats)).to.have.lengthOf(places.clinics.length);
		});
	}
});
