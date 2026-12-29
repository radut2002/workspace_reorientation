'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// System under test
const moment = require('moment-timezone');
const bcrypt = require('bcryptjs');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
require('../../../../lib/models/user');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const placeManager = require('../../../../lib/placeManager');
const userManager = require('../../../../lib/userManager');
const sut = userManager.checkUserLogin;

describe('userManager.checkUserLogin()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let error;
	let user, aggregateResult;
	let resultingError, resultingUser, mockUserAggregateArg;

	describe('when user.findOne raise an error', () => {
		before(done => {
			stubDependencies();

			error = new Error('Some User.findOne error');
			User.findOne.callsFake((conditions, callback) => callback(error, null));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();

		itShouldResultWithError('Database error: Some User.findOne error');
		itShouldNotResultWithUser();
		itShouldNotCallUserAggregate();
	});

	describe('when user.save raise an error', () => {
		before(done => {

			stubDependencies();
			error = new Error('Some User.save error');
			user.save.callsFake((callback) => callback(error, null));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithError('Some User.save error');
		itShouldNotResultWithUser();
		itShouldNotCallUserAggregate();

	});

	describe('when user.aggregate raise an error', () => {
		before(done => {

			stubDependencies();
			error = new Error('Some User.aggregate error');
			mockUserAggregateArg= {
				exec: function (callback) {
					callback(error);
				}
			}
			User.aggregate.returns(mockUserAggregateArg);

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithError('Some User.aggregate error');
		itShouldNotResultWithUser();
		itShouldCallUserAggregateCorrectly();

	});

	describe(`when 'User.findOne' returns a null user`, () => {
		before(done => {
			stubDependencies();
			User.findOne.callsFake((conditions, callback) => callback(null, null));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('User not found', errorCodes.NoSuchUser);
		itShouldNotResultWithUser();
		itShouldNotCallUserAggregate();
	});

	describe(`when 'User.findOne' returns a deleted user`, () => {
		before(done => {
			stubDependencies();

			user.deleted = true;
			User.findOne.callsFake((conditions, callback) => callback(null, user));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('User was deleted', errorCodes.DeletedUser);
		itShouldNotResultWithUser();
		itShouldNotCallUserAggregate();
	});

	describe(`when 'bcrypt.comparteSync' returns a no match`, () => {
		before(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => false);

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('Password doesn\'t match', errorCodes.BadPassword);
		itShouldNotResultWithUser();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallUserUpdateOneToIncrementUserFailedLoginAttempts();
		itShouldNotCallUserAggregate();
	});

	describe(`when password doesn't match and max failed login count has (just) been reached`, () => {
		before(done => {
			stubDependencies();

			user.failedLoginAttempts = userManager.MAX_FAILED_LOGIN_ATTEMPTS - 1;
			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => false);

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('User account locked', errorCodes.UserLocked);
		itShouldNotResultWithUser();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallUserUpdateOneToIncrementUserFailedLoginAttempts();
		itShouldCallUserUpdateOneToLockUserForExpectedLockDuration();
		itShouldNotCallUserAggregate();
		it('adds an entry to the lock history', () => {
			expect(User.updateOne).to.have.been.calledOnceWith(
				{ _id: user._id },
				sinon.match({
					$push: {
						lockHistory: {
							date: sinon.match(v => Math.abs(v - Date.now()) < 50),
							attempts: userManager.MAX_FAILED_LOGIN_ATTEMPTS
						}
					}
				}),
				sinon.match.any
			);
		});

	});

	describe(`when password doesn't match for an already locked user`, () => {
		before(done => {
			stubDependencies();

			user.failedLoginAttempts = userManager.MAX_FAILED_LOGIN_ATTEMPTS;
			user.lockedUntil = new Date(Date.now() + 60000);
			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => false);

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('User account locked', errorCodes.UserLocked);
		itShouldNotResultWithUser();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallUserUpdateOneToIncrementUserFailedLoginAttempts();
		itShouldCallUserUpdateOneToLockUserForExpectedLockDuration();
		itShouldNotCallUserAggregate();
	});

	describe(`when password doesn't match for a user that was locked (but isn't anymore)`, () => {
		before(done => {
			stubDependencies();

			user.failedLoginAttempts = userManager.MAX_FAILED_LOGIN_ATTEMPTS + 1;
			user.lockedUntil = new Date(Date.now() - 60000);
			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => false);

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('Password doesn\'t match', errorCodes.BadPassword);
		itShouldNotResultWithUser();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallUserUpdateOneToResetUserFailedLoginAttempts();
		itShouldCallUserUpdateOneToResetUserLockState();
		itShouldNotCallUserAggregate();
	});

	describe(`when password matches but user is locked`, () => {
		before(done => {
			stubDependencies();

			user.failedLoginAttempts = userManager.MAX_FAILED_LOGIN_ATTEMPTS;
			user.lockedUntil = new Date(Date.now() + 60000);
			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => true);

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('User account locked', errorCodes.UserLocked);
		itShouldNotResultWithUser();
		itShouldCallBcryptCompareSyncNormally();
		itShouldNotCallUserUpdateOne();
		itShouldNotCallUserAggregate();
	});

	describe(`when password matches but the user's place is inactive`, () => {
		before(done => {
			stubDependencies();

			delete user.multipleLocations;
			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => true);
			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, false));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itShouldResultWithReorError('The user\'s place is not active', errorCodes.InactivePlace);
		itShouldNotResultWithUser();
		itSetsUserSessionToken();
		itResetsUserFailedLoginAttemptsToZero();
		itResetsUserLockStateToNull();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();
		itShouldNotCallUserAggregate();
	});

	describe(`when password matches but the user's place is inactive but with alternate active location`, () => {
		before(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => true);
			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, false));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itResultsInAUser();
		itShouldNotResultWithAnError();
		itSetsUserSessionToken();
		itResetsUserFailedLoginAttemptsToZero();
		itResetsUserLockStateToNull();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();
		itInvokesUserSaveCorrectly();
		itShouldCallUserAggregateCorrectly();
	});

	describe(`when password matches for a user that was locked (but isn't anymore; successful login)`, () => {
		before(done => {
			stubDependencies();

			user.failedLoginAttempts = userManager.MAX_FAILED_LOGIN_ATTEMPTS + 1;
			user.lockedUntil = new Date(Date.now() - 60000);
			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => true);
			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itResultsInAUser();
		itShouldNotResultWithAnError();
		itSetsUserSessionToken();
		itResetsUserFailedLoginAttemptsToZero();
		itResetsUserLockStateToNull();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();
		itInvokesUserSaveCorrectly();
		itShouldCallUserAggregateCorrectly();
	});

	describe('when password matches for an unlocked user (successful login)', () => {
		before(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, user));
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, null));
			bcrypt.compareSync.callsFake(() => true);
			placeManager.isPlaceActive.callsFake((placeId, callback) => callback(null, true));

			sut('email', 'pwd', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneNormally();
		itResultsInAUser();
		itShouldNotResultWithAnError();
		itSetsUserSessionToken();
		itResetsUserFailedLoginAttemptsToZero();
		itResetsUserLockStateToNull();
		itShouldCallBcryptCompareSyncNormally();
		itShouldCallPlaceManagerIsPlaceActiveCorrectly();
		itInvokesUserSaveCorrectly();
		itShouldCallUserAggregateCorrectly();
	});


	function stubDependencies() {
		user = {
			_id: 'user-id',
			email: 'email',
			password: 'pwd-hash-and-salt',
			lieuPratique: 'place-id',
			deleted: false,
			multipleLocations: [
				{ placeId: 'xx', role: 'some role', status: true },
				{ placeId: 'yy', role: 'some role', status: true}
			]
		};
		aggregateResult = [user];
		mockUserAggregateArg = {
			exec: function (callback) {
				callback(null, aggregateResult);
			}
		};

		sinon.stub(User,'findOne').callsFake((conditions, callback) => callback(null, user));
		sinon.stub(User,'updateOne').callsFake((conditions, doc, callback) => callback(null, null));
		user.save = sinon.stub().callsFake(callback => callback(null, user));
		sinon.stub(bcrypt,'compareSync').callsFake(() => true);
		sinon.stub(placeManager,'isPlaceActive').callsFake((placeId, callback) => callback(null, true));
		sinon.stub(User, 'aggregate').returns(mockUserAggregateArg);
	}

	function restoresAllStubs() {
		User.findOne.restore();
		User.updateOne.restore();
		bcrypt.compareSync.restore();
		placeManager.isPlaceActive.restore();
		User.aggregate.restore();
	}

	
	// `User.findOne`

	function itShouldCallUserFindOneNormally() {
		it(`should call 'User.findOne' once`, () => {
			expect(User.findOne).to.have.been.calledOnce;
		});
		it(`should call 'User.findOne' with supplied email`, () => {
			expect(User.findOne).to.have.been.calledOnceWith(
				sinon.match({email: 'email'}),
				sinon.match.any
			);
		});
	}


	// `bcrypt.compareSync`

	function itShouldCallBcryptCompareSyncNormally() {
		it(`should call 'bycrypt.compareSync' once`, () => {
			expect(bcrypt.compareSync).to.have.been.calledOnce;
		});
		it(`should call 'bycrypt.compareSync' with supplied password`, () => {
			expect(bcrypt.compareSync).to.have.been.calledWith('pwd', user.password);
		});
	}


	// `User.aggregate`

	function itShouldCallUserAggregateCorrectly() {
		it(`should call 'User.aggregate' once`, () => {
			expect(User.aggregate).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallUserAggregate() {
		it(`should not call 'User.aggregate'`, () => {
			expect(User.aggregate).to.not.have.been.called;
		});
	}


	// `User.updateOne`

	function itShouldCallUserUpdateOneToIncrementUserFailedLoginAttempts() {
		it(`should call 'User.updateOne' once`, () => {
			expect(User.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'User.updateOne' with a matching user _id`, () => {
			expect(User.updateOne.getCall(0).args[0]).to.have.property('_id').which.equals(user._id);
		});
		it(`should call 'User.updateOne' with an increments of the user's failed login attempts`, () => {
			expect(User.updateOne.getCall(0).args[1]).to.have.property('$inc').which.deep.equals({ failedLoginAttempts: 1 });
		});
	}

	function itShouldCallUserUpdateOneToResetUserFailedLoginAttempts() {
		it(`should call 'User.updateOne' once`, () => {
			expect(User.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'User.updateOne' with a matching user _id`, () => {
			expect(User.updateOne.getCall(0).args[0]).to.have.property('_id').which.equals(user._id);
		});
		it(`should call 'User.updateOne' with a reset of the user's failed login attempts`, () => {
			expect(User.updateOne.getCall(0).args[1])
				.to.have.property('$set').which.deep.equals({
					failedLoginAttempts: 1,
					lockedUntil: null
				});
		});
	}

	function itShouldCallUserUpdateOneToLockUserForExpectedLockDuration() {
		it(`should call 'User.updateOne' once`, () => {
			expect(User.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'User.updateOne' with a matching user _id`, () => {
			expect(User.updateOne.getCall(0).args[0]).to.have.property('_id').which.equals(user._id);
		});
		it(`should call 'User.updateOne' with a lock duration`, () => {
			let expected = moment().add(userManager.LOCK_DURATION, 'milliseconds') ;
			expect(User.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match({
					$set: {
						// Compare actual and expected values with a ±50 ms tolerance.
						lockedUntil: sinon.match(v => Math.abs(v - expected) < 50)
					}
				}),
				sinon.match.any
			);
		});
	}
	
	function itShouldCallUserUpdateOneToResetUserLockState() {
		it(`should call 'User.updateOne' once`, () => {
			expect(User.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'User.updateOne' with a matching user _id`, () => {
			expect(User.updateOne.getCall(0).args[0]).to.have.property('_id').which.equals(user._id);
		});
		it(`should call 'User.updateOne' with null 'lockedUntil' value`, () => {
			expect(User.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match({ $set: { lockedUntil: null } }),
				sinon.match.any
			);
		});
	}

	function itShouldNotCallUserUpdateOne() {
		it(`should not call 'User.updateOne'`, () => {
			expect(User.updateOne).to.have.not.been.called;
		});
	}


	// `placeManager.isPlaceActive`

	function itShouldNotCallPlaceManagerIsPlaceActive() {
		it(`should not call 'placeManager.isPlaceActive'`, () => {
			expect(placeManager.isPlaceActive).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerIsPlaceActiveCorrectly() {
		it(`should call 'placeManager.isPlaceActive' once`, () => {
			expect(placeManager.isPlaceActive).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.isPlaceActive' with 2 arguments`, () => {
			expect(placeManager.isPlaceActive.getCall(0).args).to.have.been.lengthOf(2);
		});
		it(`should call 'placeManager.isPlaceActive' with matching type arguments`, () => {
			expect(placeManager.isPlaceActive).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.isPlaceActive' with the user's place`, () => {
			expect(placeManager.isPlaceActive.getCall(0).args[0]).to.equal(user.lieuPratique);
		});
	}


	// `resultingUser`

	function itShouldNotResultWithUser() {
		it(`should not result with a user`, () => {
			expect(resultingUser).to.be.undefined;
		});
	}


	// `resultingError`

	function itShouldNotResultWithAnError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError(message) {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message containing '${message}'`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itShouldResultWithReorError(message, code) {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with a REOR error`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with error message containing '${message}'`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
		it(`should result with '${code}' error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	

	function itSetsUserSessionToken() {
		it(`sets the user's session token`, () => {
			expect(user.sessionToken).to.be.a('String');
		});
	}

	function itResetsUserFailedLoginAttemptsToZero(){
		it(`resets the user's failed login attempts`, () => {
			expect(user.failedLoginAttempts).to.equal(0);
		});
	}
	function itResetsUserLockStateToNull() {
		it(`resets the user's lock state`, () => {
			expect(user.lockedUntil).to.be.null;
		});
	}
	function itResultsInAUser(){
		it(`results in a user`, () => {
			expect(resultingUser).to.equal(user);
		});
	}

	

	function itInvokesUserSaveCorrectly(){
		it(`invokes 'user.save'`, () => {
			expect(user.save).to.have.been.calledOnce;
		});
	}


});
