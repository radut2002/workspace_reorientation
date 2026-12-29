'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const moment = require('moment-timezone');

// Libraries
const Place = require('mongoose').model('Place');

// System under test
const sut = require('../../../../lib/placeManager').getNbrAppointmentsAllowed;

describe('lib/placeManager.js .getNbrAppointmentsAllowed()', () => {
	let resultingError, resultingResult, error, place, placeId, timeTaken;
	let mockPlaceAggregate;
	const tzid = "America/New_York";

	before(() => {
		loggerHelper.stub();
	});

	after(()=> {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'Place.findOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('some error');
			Place.findOne.callsFake((filter, projection, options, callback) => callback(error));

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldNotResultWithResult();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`usually when timetaken is a multipleSlots`, () => {
		before((done) => {
			stubDependencies();

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(2);

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually when timetaken is not a multipleSlots`, () => {
		before((done) => {
			stubDependencies();

			timeTaken = '2021-05-01T12:00:00.000+00:00';

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(1);

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually when timetaken is outside of opening hours`, () => {
		before((done) => {
			stubDependencies();
			//this is a saturday at 6:00 Am, so outside of opening hours
			timeTaken = '2021-05-01T10:00:00.000+00:00';

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(0);

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually when timetaken is a blockedHours`, () => {
		before((done) => {
			stubDependencies();
			//this is a saturday at 8:00 Am and blocked
			timeTaken = '2021-05-01T12:00:00.000+00:00';
			place.schedules[0].blockedHours['sat'] = [480];

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(0);

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually when no schedules found`, () => {
		before((done) => {
			stubDependencies();
			//this is a saturday at 8:00 Am
			timeTaken = '2021-05-01T12:00:00.000+00:00';
			place.schedules = [];

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(0);

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually when timetaken has schedules found`, () => {
		before((done) => {
			stubDependencies();
			//this is a saturday at 8:00 Am
			timeTaken = '2000-05-01T12:00:00.000+00:00';

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(0);

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually when timetaken is one a holiday`, () => {
		before((done) => {
			stubDependencies();

			mockPlaceAggregate = {
				exec: function (callback) {
					callback(null, { holidays: ['2021-05-01T4:00:00.000+00:00']});
				}
			}
			Place.aggregate.returns(mockPlaceAggregate);

			sut(
				placeId,
				timeTaken,
				tzid,
				(err, result) => {
					resultingError = err,
						resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingResult`
		itShouldResultWithSomething(2);

		// `resultingError`
		itShouldNotResultWithError();
	});

	function stubDependencies() {
		timeTaken = '2021-05-01T14:00:00.000+00:00';
		placeId = 'xx';
		place = {
			placeId: placeId,
			schedules: [{
				"dateFrom" : moment.tz(tzid).set({ years:2015, months:5, date:15}).startOf("day").toDate(),// month 5 : june
				"dateTo" : moment.tz(tzid).year(9998).endOf("year").toDate(),
				"hours": {
					"mon": { "open": 480, "close": 1200 },
					"tue": { "open": 480, "close": 1200 },
					"wed": { "open": 480, "close": 1200 },
					"thu": { "open": 480, "close": 1200 },
					"fri": { "open": 480, "close": 1200 },
					"sat": { "open": 480, "close": 1200 },
					"sun": { "open": 480, "close": 1200 },
					"holiday": { "open": 480, "close": 1200 }
				},
				"blockedHours": {
					"mon": [],
					"tue": [],
					"wed": [],
					"thu": [],
					"fri": [],
					"sat": [],
					"sun": [],
					"holiday": []
				},
				"multipleSlots": {
					"mon": [{ "time": 600, "base": 3, "closed": 1 }],
					"tue": [{ "time": 600, "base": 3, "closed": 1 }],
					"wed": [{ "time": 600, "base": 3, "closed": 1 }],
					"thu": [{ "time": 600, "base": 3, "closed": 1 }],
					"fri": [{ "time": 600, "base": 3, "closed": 1 }],
					"sat": [{ "time": 600, "base": 3, "closed": 1 }],
					"sun": [{ "time": 600, "base": 3, "closed": 1 }],
					"holiday": [{ "time": 600, "base": 3, "closed": 1 }]
				},
			}]
		};

		mockPlaceAggregate = {
			exec: function (callback) {
				callback(null, { holidays: []});
			}
		}

		sinon.stub(Place, 'findOne').callsFake((filter, projection, options, callback) => callback(null, place));
		sinon.stub(Place, 'aggregate').returns(mockPlaceAggregate);
	}

	function restoresAllStubs() {
		Place.findOne.restore();
		Place.aggregate.restore();
	}


	// `Place.findOne`

	function itShouldCallPlaceFindOneNormally() {
		it(`should call 'Place.findOne' once`, () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.findOne' with 2 argument`, () => {
			expect(Place.findOne.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'Place.findOne' with matching type argument`, () => {
			expect(Place.findOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// `resultingResult`

	function itShouldResultWithSomething(expectedOutput) {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
		it(`should result with '${expectedOutput}'`, () => {
			expect(resultingResult).to.equal(expectedOutput);
		});
	}

	function itShouldNotResultWithResult() {
		it(`should not result with something`, () => {
			expect(resultingResult).to.be.null;
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldResultWithError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with an error type`, () => {
			expect(resultingError).to.be.an('Error');
		});
	}
});
