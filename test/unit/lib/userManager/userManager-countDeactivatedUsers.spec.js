'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// libraires
const placeManager = require('../../../../lib/placeManager');
const User = require('mongoose').model('User');

// System under test
const sut = require('../../../../lib/userManager').countDeactivatedUsers;

describe('userManager.countDeactivatedUsers()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').which.has.lengthOf(3);
	});

	const rootPlaceId = '10';
	const email = "a@b.c";
	const userAggregateResultAllDeactivated = [
		{
			multipleLocations: {
				placeId: '01',
				status: false
			}
		},
		{
			multipleLocations: {
				placeId: '02',
				status: false
			}
		},
		{
			multipleLocations: {
				placeId: '03',
				status: false
			}
		},
	];
	const userAggregateResultAllActivated = [
		{
			multipleLocations: {
				placeId: '01',
				status: true
			}
		},
		{
			multipleLocations: {
				placeId: '02',
				status: true
			}
		},
		{
			multipleLocations: {
				placeId: '03',
				status: true
			}
		},
	];
	const userAggregateResultNoMultipleLocations = [
		{
			
		},
		{
			
		},
		{
			
		},
	];
	let mockUserAggregate = {}, placeIds = [];
	let resultingError, resultingCount, error;

	describe(`usually`, () => {
		describe(`when all users are deactivated`, () => {
			before(done => {
				stubDependencies();

				mockUserAggregate = { exec: (callback) => callback(null, userAggregateResultAllDeactivated) };
				User.aggregate.returns(mockUserAggregate);
	
				sut(rootPlaceId, email, (err, count) => {
					resultingError = err;
					resultingCount = count;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsNormally();
	
			// `User.aggregate`
			itShouldCallUserAggregateNormally();
	
			// `resultingResult`
			itShouldResultWithCount(3);
	
			// `resultingError`
			itShouldNotResultWithError();
		});

		describe(`when all users are activated`, () => {
			before(done => {
				stubDependencies();

				mockUserAggregate = { exec: (callback) => callback(null, userAggregateResultAllActivated) };
				User.aggregate.returns(mockUserAggregate);
	
				sut(rootPlaceId, email, (err, count) => {
					resultingError = err;
					resultingCount = count;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsNormally();
	
			// `User.aggregate`
			itShouldCallUserAggregateNormally();
	
			// `resultingResult`
			itShouldResultWithCount(0);
	
			// `resultingError`
			itShouldNotResultWithError();
		});

		describe(`when the multiple location place ID are not part of the root place ID`, () => {
			before(done => {
				stubDependencies();

				mockUserAggregate = { exec: (callback) => callback(null, userAggregateResultAllDeactivated) };
				User.aggregate.returns(mockUserAggregate);

				placeIds = ['04', '05', '06'];
				placeManager.getPlacesAndDependents.callsFake((rootPlaceId, callback) => callback(null, placeIds));
		
	
				sut(rootPlaceId, email, (err, count) => {
					resultingError = err;
					resultingCount = count;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsNormally();
	
			// `User.aggregate`
			itShouldCallUserAggregateNormally();
	
			// `resultingResult`
			itShouldResultWithCount(0);
	
			// `resultingError`
			itShouldNotResultWithError();
		});

		describe(`when the users doesn't have multiple locations`, () => {
			before(done => {
				stubDependencies();

				const result = [{}, {}, {}];
				mockUserAggregate = { exec: (callback) => callback(null, result) };
				User.aggregate.returns(mockUserAggregate);
	
				sut(rootPlaceId, email, (err, count) => {
					resultingError = err;
					resultingCount = count;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsNormally();
	
			// `User.aggregate`
			itShouldCallUserAggregateNormally();
	
			// `resultingResult`
			itShouldResultWithCount(3);
	
			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	describe(`when 'placeManager.getPlacesAndDependents' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');
			placeManager.getPlacesAndDependents.callsFake((rootPlaceId, callback) => callback(error));

			sut(rootPlaceId, email, (err, count) => {
				resultingError = err;
				resultingCount = count;
				done();
			});
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `User.aggregate`
		itShouldNotCallUserAggregate();

		// `resultingResult`
		itShouldNotResultWithCount();

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`when 'User.aggregate' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');
			mockUserAggregate = { exec: (callback) => callback(error) };
			User.aggregate.returns(mockUserAggregate);

			sut(rootPlaceId, email, (err, count) => {
				resultingError = err;
				resultingCount = count;
				done();
			});
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `User.aggregate`
		itShouldCallUserAggregateNormally();

		// `resultingResult`
		itShouldNotResultWithCount();

		// `resultingError`
		itShouldResultWithError();
	});

	function stubDependencies() {
		placeIds = ['01', '02', '03'];
		mockUserAggregate = { exec: (callback) => callback(null, userAggregateResultAllDeactivated) };

		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((rootPlaceId, callback) => callback(null, placeIds));
		sinon.stub(User, 'aggregate').returns(mockUserAggregate);
	}

	function restoreAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		User.aggregate.restore();
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsNormally() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 arguments`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with matching type arguments`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with the root place ID`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.have.equal(rootPlaceId);
		});
	}


	// `User.aggregate`
	
	function itShouldCallUserAggregateNormally() {
		it(`should call 'User.aggregate' once`, () => {
			expect(User.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'User.aggregate' with 1 argument`, () => {
			expect(User.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'User.aggregate' with matching type argument`, () => {
			expect(User.aggregate).to.have.been.calledWith(sinon.match.array);
		});
	}

	function itShouldNotCallUserAggregate() {
		it(`should not call 'User.aggregate'`, () => {
			expect(User.aggregate).to.have.not.been.called;
		});
	}


	// `resultingResult`

	function itShouldResultWithCount(count) {
		it(`should result with something`, () => {
			expect(resultingCount).to.exist;
		});
		it(`should result with a number`, () => {
			expect(resultingCount).to.be.a('Number');
		});
		it(`should result with a ${count}`, () => {
			expect(resultingCount).to.equal(count)
		});
	}

	function itShouldNotResultWithCount() {
		it(`should not result with a count`, () => {
			expect(resultingCount).to.not.exist;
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
	}
});
