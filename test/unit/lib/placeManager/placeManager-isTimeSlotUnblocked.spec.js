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

// System under test
require('../../../../lib/db');
const Place = require('mongoose').model('Place');
const sut = require('../../../../lib/placeManager').isTimeSlotUnblocked;

describe('lib/placeManager.js .isTimeslotUnblocked()', () => {

	let resultingError, resultingIsUnblocked, mockAggregate, placeId, nbrAppointmentsAllowed, expectedDates;
	const tzid = "America/New_York";

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	describe('when giving an empty array of dates', () => {
		before(done => {
			stubDependencies();

			sut(placeId, [], tzid, nbrAppointmentsAllowed, (err, res) => {
				resultingError = err;
				resultingIsUnblocked = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.Aggregate`
		itShouldCallPlaceAggregateNormally();
		itShouldCallPlaceAggregateWithEmptyDateArray();

		// `resultingError`
		itShouldNotReturnAnError();
	});

	describe('when giving only a date (not an array)', () => {
		const date = "2019-06-25T21:00:00.000+00:00";
		expectedDates = [moment.tz(date,tzid).toDate()];

		before(done => {
			stubDependencies();

			sut(placeId, date, tzid, nbrAppointmentsAllowed, (err, res) => {
				resultingError = err;
				resultingIsUnblocked = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.Aggregate`
		itShouldCallPlaceAggregateNormally();
		itShouldCallPlaceAggregateWithArrayLengthOf(expectedDates);

		// `resultingError`
		itShouldNotReturnAnError();
	});

	describe('when giving an array of dates', () => {
		const dates = [
			"2019-06-25T21:00:00.000+00:00",
			"2019-06-26T21:00:00.000+00:00",
			"2019-06-27T21:00:00.000+00:00"
		];
		expectedDates = [moment.tz(dates[0],tzid).toDate(), moment.tz(dates[1],tzid).toDate(), moment.tz(dates[2],tzid).toDate()];

		before(done => {
			stubDependencies();

			sut(placeId, dates, tzid, nbrAppointmentsAllowed, (err, res) => {
				resultingError = err;
				resultingIsUnblocked = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.Aggregate`
		itShouldCallPlaceAggregateNormally();
		itShouldCallPlaceAggregateWithArrayLengthOf(expectedDates);

		// `resultingError`
		itShouldNotReturnAnError();
	});

	describe('when aggregate throws an error', () => {
		const dates = [
			"2019-06-25T21:00:00.000+00:00",
			"2019-06-26T21:00:00.000+00:00",
			"2019-06-27T21:00:00.000+00:00"
		];
		expectedDates = [moment.tz(dates[0],tzid).toDate(), moment.tz(dates[1],tzid).toDate(), moment.tz(dates[2],tzid).toDate()];

		before(done => {
			mockAggregate = {
				exec: function (callback) {
					callback(new Error('An error as occured'));
				}
			}

			sinon.stub(Place, 'aggregate').returns(mockAggregate);

			sut('xx', dates, tzid, nbrAppointmentsAllowed, (err, res) => {
				resultingError = err;
				resultingIsUnblocked = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.Aggregate`
		itShouldCallPlaceAggregateNormally();
		itShouldCallPlaceAggregateWithArrayLengthOf(expectedDates);

		// `resultingError`
		itShouldReturnAnError();

	});

	function stubDependencies() {
		placeId = 'xx';
		nbrAppointmentsAllowed = 1;
		mockAggregate = {
			exec: function (callback) {
				callback(null, { punctualOpenings: ['some date'] });
			}
		}

		sinon.stub(Place, 'aggregate').returns(mockAggregate);
	}

	function restoresAllStubs() {
		Place.aggregate.restore();
	}

	// `Place.aggregate`

	function itShouldCallPlaceAggregateNormally() {
		it(`should call 'Place.aggregate' once`, () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Place.aggregate' with 1 argument`, () => {
			expect(Place.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.aggregate' with an array`, () => {
			expect(Place.aggregate).to.have.been.calledWith(sinon.match.array);
		});
		it(`should call 'Place.aggregate' with 2 stages`, () => {
			expect(Place.aggregate.getCall(0).args[0]).to.have.lengthOf(2);
		});
		it(`should call 'Place.aggregate' with $match stage`, () => {
			expect(Place.aggregate.getCall(0).args[0][0]).to.have.property('$match');
		});
		it(`should call 'Place.aggregate' with $project stage`, () => {
			expect(Place.aggregate.getCall(0).args[0][1]).to.have.property('$project');
		});
		it('invokes `Place.aggregate` with a $match stage with restriction on clinic', () => {
			let aggregates = Place.aggregate.getCall(0).args[0];
			let matchStage = aggregates.find(a => a.$match !== undefined);
			expect(matchStage.$match)
				.to.have.property('placeId')
				.which.equal(placeId);
		});
		it('invokes `Place.aggregate` with a $project stage with restriction on punctualClosures', () => {
			let aggregates = Place.aggregate.getCall(0).args[0];
			let projectStage = aggregates.find(a => a.$project !== undefined);
			expect(projectStage.$project)
				.to.have.property('punctualClosures')
				.which.have.property('$filter');
		});
		it('invokes `Place.aggregate` with a $project stage with restriction on holidays', () => {
			let aggregates = Place.aggregate.getCall(0).args[0];
			let projectStage = aggregates.find(a => a.$project !== undefined);
			expect(projectStage.$project)
				.to.have.property('holidays')
				.which.have.property('$filter');
		});
		it('invokes `Place.aggregate` with a $project stage with restriction on punctualOpenings', () => {
			let aggregates = Place.aggregate.getCall(0).args[0];
			let projectStage = aggregates.find(a => a.$project !== undefined);
			expect(projectStage.$project)
				.to.have.property('punctualOpenings')
				.which.have.property('$filter');
		});
	}

	function itShouldCallPlaceAggregateWithEmptyDateArray() {
		it(`should call 'Place.aggregate' with an empty array`, () => {
			let aggregates = Place.aggregate.getCall(0).args[0];
			let projectStage = aggregates.find(a => a.$project !== undefined);

			expect(projectStage.$project.punctualClosures.$filter).to.have.ownProperty('cond').which.has.ownProperty('$in').which.deep.equal(['$$item', []]);
		});
	}

	function itShouldCallPlaceAggregateWithArrayLengthOf(dates) {
		it(`should call 'Place.aggregate' with an array of dates`, () => {
			let aggregates = Place.aggregate.getCall(0).args[0];
			let projectStage = aggregates.find(a => a.$project !== undefined);

			expect(projectStage.$project.punctualClosures.$filter).to.have.ownProperty('cond').which.has.ownProperty('$in').which.deep.equal(['$$item', dates]);
		});
	}


	// `resultingError`

	function itShouldNotReturnAnError() {
		it('should not return an error', () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
	}

});
