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
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
require('../../../../lib/models/user');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const placeTypes = require('../../../../lib/placeTypes');
const userManager = require('../../../../lib/userManager');
const { roleTypes } = require('../../../../lib/roles');

// System under test
const sut = userManager.checkSessionLogin;

describe('userManager.checkSessionLogin', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let user, resultingError, resultingUser, error, userWorkPlaceId, workPlace, institution;

	describe('when \'User.aggregate\' raises an error', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some "userManager.aggregate" error');
			User.aggregate.callsFake((aggregation, callback) => callback(error));

			sut(user.email, user.sessionToken, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.aggregate`
		itShouldCallUserAggregateNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingUser`
		itShouldNotResultWithUser();
	});

	describe('with an invalid user', () => {
		before(done => {
			stubDependencies();

			User.aggregate.callsFake((aggregations, callback) => callback(null, []));
			
			sut(user.email, user.sessionToken, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.aggregate`
		itShouldCallUserAggregateNormally();

		// `resultingError`
		itShouldResultWithReorErrorWithCode(errorCodes.NoSuchUser);

		// `resultingUser`
		itShouldNotResultWithUser();
	});

	describe('with a deleted user', () => {
		before(done => {
			stubDependencies();
			
			user.deleted = true;
			
			User.aggregate.callsFake((aggregations, callback) => callback(null, [ user ]));

			sut(user.email, user.sessionToken, (err, res) => {
				resultingError = err;
				resultingUser = res;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.aggregate`
		itShouldCallUserAggregateNormally();

		// `resultingError`
		itShouldResultWithReorErrorWithCode(errorCodes.DeletedUser);

		// `resultingUser`
		itShouldNotResultWithUser();
	});

	describe('with a valid user but invalid session token', () => {
		before(done => {
			stubDependencies();

			sut(user.email, '***' + user.sessionToken + '***', (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoreAllStubs);
		
		// `User.aggregate`
		itShouldCallUserAggregateNormally();

		// `resultingError`
		itShouldResultWithReorErrorWithCode(errorCodes.InvalidSessionToken);

		// `resultingUser`
		itShouldNotResultWithUser();
	});

	describe('with a valid user associated to an inactive place', () => {
		before(done => {
			const deactivatedPlace = Object.create(workPlace);
			deactivatedPlace.active = false;
			const deactivatedUser = Object.create(user);
			deactivatedUser.places = [ deactivatedPlace, institution ];

			stubDependencies();

			User.aggregate.callsFake((aggregates, callback) => callback(null, [ deactivatedUser ]));

			sut(user.email, user.sessionToken, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoreAllStubs);
		
		// `User.aggregate`
		itShouldCallUserAggregateNormally();

		// `resultingError`
		itShouldResultWithReorErrorWithCode(errorCodes.InactivePlace);

		// `resultingUser`
		itShouldNotResultWithUser();
	});

	describe('usually', () => {
		describe('with valid user and session', () => {
			before(done => {
				stubDependencies();
				
				sut(user.email, user.sessionToken, (err, user) => {
					resultingError = err;
					resultingUser = user;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `User.aggregate`
			itShouldCallUserAggregateNormally();
			
			// `resultingError`
			itShouldNotResultWithError();
			
			// `resultingUser`
			itShouldResultWithUser(false);
		});
		describe('with admin user', () => {
			before(done => {
				stubDependencies();

				user.role = roleTypes.ADMIN;
				User.aggregate.callsFake((agg, callback) => callback(null, [user]));
				
				sut(user.email, user.sessionToken, (err, user) => {
					resultingError = err;
					resultingUser = user;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `User.aggregate`
			itShouldCallUserAggregateNormally();
			
			// `resultingError`
			itShouldNotResultWithError();
			
			// `resultingUser`
			itShouldResultWithUser(true);
		});
	});


	function stubDependencies() {
		userWorkPlaceId = 'work-place-id';
		workPlace = {
			description: 'Some clinic',
			placeType: placeTypes.clinic,
			placeId: userWorkPlaceId,
			active: true
		};
		institution = {
			description: 'Some Institution',
			placeType: placeTypes.ciusss,
			placeId: 'xx',
			active: true,
			locale: 'en'
		};
		user = {
			email: 'user-email',
			role: 'user-role',
			lieuPratique: userWorkPlaceId,
			sessionToken: 'user-session-token',
			places: [ workPlace, institution ]
		};

		sinon.stub(User, 'aggregate')
			.callsFake((aggregations, callback) => callback(null, [ user ]));
	}

	function restoreAllStubs() {
		User.aggregate.restore();
	}

	function itShouldCallUserAggregateNormally() {
		it(`should call 'User.aggregate' once`, () => {
			expect(User.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'User.aggregate' with 2 arguments`, () => {
			expect(User.aggregate.getCall(0).args).to.have.have.lengthOf(2);
		});
		it(`should call 'User.aggregate' with matching type arguments`, () => {
			expect(User.aggregate).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.func
			);
		});
		it(`should call 'User.aggregate' with user's email`, () => {
			expect(User.aggregate.getCall(0).args[0][0])
				.to.have.have.property('$match')
				.which.has.property('email')
				.which.deep.equals(user.email);
		});
	}

	function itShouldResultWithReorErrorWithCode(errorCode) {
		it('should result in error', () => {
			expect(resultingError).to.exist;
		});
		it('should result with a ReorientationError', () => {
			expect(resultingError).to.be.an.instanceOf(ReorientationError);
		});
		it(`should result in a '${ errorCode }' error`, () => {
			expect(resultingError).to.have.property('code').which.deep.equals(errorCode);
		});
	}

	function itShouldResultWithError() {
		it('should result in error', () => {
			expect(resultingError).to.exist;
		});
		it('should result with the error message', () => {
			expect(resultingError).to.have.property('message').which.deep.equals(error.message);
		});
	}

	function itShouldNotResultWithError() {
		it('should not result with error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldNotResultWithUser() {
		it('should not result with a user', () => {
			expect(resultingUser).to.not.exist;
		});
	}

	function itShouldResultWithUser(isAdmin) {
		it('should result with a user', () => {
			expect(resultingUser).to.exist;
		});
		if (!isAdmin) {
			it('should result with a user having a workplace', () => {
				expect(resultingUser).to.have.property('workPlace').which.exist;
			});
			it('should result with a user having an institution', () => {
				expect(resultingUser).to.have.property('institution').which.exist;
			});
		} else {
			it('should result with a user having a timezone in institution', () => {
				expect(resultingUser).to.have.property('institution').which.has.property('timezone').which.exist;
			});
		}
	}
});
