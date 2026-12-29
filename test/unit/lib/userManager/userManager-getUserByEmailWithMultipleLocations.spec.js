'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Librairies
const mongoose = require('mongoose');
const User = mongoose.model('User');
const userManager = require('../../../../lib/userManager');

// System under test
const sut = userManager.getUserByEmailWithMultipleLocations;

describe('userManager.getUserByEmailWithMultipleLocations', () => {
	let user, aggregateResult, mockUserAggr, error;
	let resultingError, resultingUser;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'User.aggregate' raises an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`Some "userManager.aggregate" error`);
			mockUserAggr = {
				exec: function (callback) {
					callback(error);
				}
			}
			User.aggregate.returns(mockUserAggr);

			sut(user.email, true, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.aggregate`
		itShouldCallUserAggregateCorrectly();

		// `resultingError`
		itShouldThrowAnErrorWithMessage(`Some "userManager.aggregate" error`);

		// `resultingUser`
		itShouldNotResultWithUser();
	});

	describe(`when 'User.aggregate' return null`, () => {
		before(done => {
			stubDependencies();

			mockUserAggr = {
				exec: function (callback) {
					callback(null, []);
				}
			}
			User.aggregate.returns(mockUserAggr);

			sut(user.email, true, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.aggregate`
		itShouldCallUserAggregateCorrectly();

		// `resultingUser`
		itShouldResultWithNullValue();

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually`, () => {
		describe(`when we only want the multiple locations having 'true' status`, () => {
			before(done => {
				stubDependencies();
	
				sut(user.email, true, (err, user) => {
					resultingError = err;
					resultingUser = user;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `User.aggregate`
			itShouldCallUserAggregateCorrectly();
	
			// `resultingUser`
			itShouldResultWithUser();
			
			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`when we only want the multiple locations having any status`, () => {
			before(done => {
				stubDependencies();
	
				sut(user.email, false, (err, user) => {
					resultingError = err;
					resultingUser = user;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `User.aggregate`
			itShouldCallUserAggregateCorrectly();
	
			// `resultingUser`
			itShouldResultWithUser();
			
			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	function stubDependencies() {
		user = {
			_id: 'user-id',
			email: 'email',
			role: 'some role',
			lieuPratique: 'place-id',
			sessionToken: 'some token',
			multipleLocations: [
				{ placeId: 'xx', role: 'some role', status: true },
				{ placeId: 'yy', role: 'some role', status: true }
			]
		};
		aggregateResult = [user];

		sinon.stub(User, 'aggregate').callsFake((aggregations, callback) => callback(null, aggregateResult));
		mockUserAggr = {
			exec: function (callback) {
				callback(null, aggregateResult);
			}
		}

		User.aggregate.returns(mockUserAggr);
	}

	function restoreAllStubs() {
		User.aggregate.restore();
	}


	// `User.aggregate`

	function itShouldCallUserAggregateCorrectly() {
		it('should call `User.aggregate` once', () => {
			expect(User.aggregate).to.have.been.calledOnce;
		});

		it('match user by email', () => {
			const aggregations = User.aggregate.getCall(0).args[0];

			const matchStage = aggregations.find(a => a.hasOwnProperty('$match'));
			expect(matchStage).to.exist;
			expect(matchStage.$match)
				.to.have.property('email')
				.which.has.property('$eq').which.equals(user.email);
		});

		it('groups user by user._id', () => {
			const aggregations = User.aggregate.getCall(0).args[0];

			const groupStage = aggregations.find(s => s.hasOwnProperty('$group'));
			expect(groupStage).to.exist;
			expect(groupStage.$group)
				.to.have.property('_id')
				.which.equals('$_id');
		});
	}


	// `resultingUser`

	function itShouldResultWithNullValue(){
		it('should result with a null value', () => {
			expect(resultingUser).to.equals(null);
		});
	}

	function itShouldResultWithUser(){
		it('should result with a user', () => {
			expect(resultingUser).to.deep.equals(user);
		});
	}

	function itShouldNotResultWithUser(){
		it('should not result with a user', () => {
			expect(resultingUser).to.be.undefined;
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldThrowAnErrorWithMessage(message) {
		it(`should throw an error with message '${message}'`, () => {
			expect(resultingError).which.have.property('message').which.equals(message);
		});
	}
});
