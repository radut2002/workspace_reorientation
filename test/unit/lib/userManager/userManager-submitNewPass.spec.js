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
const errorCodes = require('../../../../lib/errorCodes');
require('../../../../lib/models/user');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const userManager = require('../../../../lib/userManager');
const placeManager = require('../../../../lib/placeManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const sut = userManager.submitNewPass;

describe('userManager.submitNewPass', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let error, resultingError, resultingUser, user;

	describe('when reset token is invalid', () => {
		beforeEach(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, null));

			sut('reset-token', 'new-password-hash', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoreAllStubs();
		});

		itShouldCallFindOneOnceCorrectly();
		itShouldNotCallUserSaveOnce();

		itShouldThrowAnErrorInstanceOfReorientationError();
		itShouldThrowAnErrorWithCode(errorCodes.Gone);
		itShouldThrowAnErrorWithStatus(410);
		itShouldThrowAnErrorWithMessage('Password reset token is invalid or has expired.');

		itShouldNotReturnUser();
	});

	describe('when User document update fails', () => {
		user = {
			_id: 'user-id',
			email: 'email',
			password: 'old-pwd-hash',
			lieuPratique: 'place-id',
			deleted: false,
			resetPassToken: 'reset-token',
			resetPassExpire: new Date(Date.now() + 60000)
		};

		beforeEach(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, user));

			user.save.callsFake(callback => callback(new Error('some database error')));

			sut('reset-token', 'new-password-hash', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoreAllStubs();
		});

		itShouldCallFindOneOnceCorrectly();
		itShouldCallUserSaveOnce(user);

		itShouldThrowAnErrorInstanceOfReorientationError();
		itShouldThrowAnErrorWithCode(errorCodes.DatabaseError);
		itShouldThrowAnErrorWithStatus(500);
		itShouldThrowAnErrorWithMessageWichContains('some database error');

		itShouldNotReturnUser();
	});

	describe('when User document update is a success', () => {
		user = {
			_id: 'user-id',
			email: 'email',
			password: 'old-pwd-hash',
			lieuPratique: 'place-id',
			deleted: false,
			resetPassToken: 'reset-token',
			resetPassExpire: new Date(Date.now() + 60000),
			failedLoginAttempts: 3,
			lockedUntil: new Date(Date.now() - 10000)
		};
		let updatedUser = {};

		beforeEach(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, user));

			user.save.callsFake(callback => callback(null, updatedUser));

			sut('reset-token', 'new-password-hash', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoreAllStubs();
		});

		itShouldCallFindOneOnceCorrectly();
		itShouldCallUserSaveOnce();

		itShouldNotThrowAnError();

		itShouldUpdateUserPasswordHashWith('new-password-hash');
		itShouldClearResetPassToken();
		itShouldClearResetPassExpiration();
		itShouldClearUserFailedAttemptsCount();
		itShouldClearUserLocakedState();

		it('results in the updated User document', () => {
			expect(resultingUser).to.equal(updatedUser);
		});
	});

	function stubDependencies() {
		//arrange
		user = {
			_id: 'user-id',
			email: 'email',
			password: 'old-pwd-hash',
			lieuPratique: 'place-id',
			deleted: false,
			resetPassToken: 'reset-token',
			resetPassExpire: new Date(Date.now() + 60000)
		};

		user.save = sinon.stub().callsFake(callback => callback(null, null));

		sinon.stub(User, 'findOne').callsFake((conditions, callback) => callback(null, user));
	}

	function restoreAllStubs() {
		User.findOne.restore();
	}


	// `User.findOne`

	function itShouldCallFindOneOnceCorrectly() {
		_itShouldCallFindOneOnce();

		_itShouldCallFindOneWithTwoParamsOnCall(0);
		_itShouldCallFindOneWithResetTokenOnCall(0);
		_itShouldCallFindOneWithCallbackOnCall(0);
	}

	function _itShouldCallFindOneOnce() {
		it('should call `findOne` once', () => {
			expect(User.findOne).to.have.been.calledOnce;
		});
	}

	function _itShouldCallFindOneWithTwoParamsOnCall(callNb) {
		it(`should call \`findOne\` with 2 params on call #${callNb}`, () => {
			expect(User.findOne.getCall(callNb).args).to.have.lengthOf(2);
		});
	}
	function _itShouldCallFindOneWithResetTokenOnCall(callNb) {
		it(`should call \`findOne\` with resetToken on call #${callNb}`, () => {
			expect(User.findOne.getCall(callNb).args[0]).to.have.property('resetPassToken').to.be.a('String');
		});
	}
	function _itShouldCallFindOneWithResetTokenExpireOnCall(callNb) {
		it(`should call \`findOne\` with resetPassExpire on call #${callNb}`, () => {
			expect(User.findOne.getCall(callNb).args[0]).to.have.property('resetPassExpire').to.be.an('Object');
		});
	}
	function _itShouldCallFindOneWithCallbackOnCall(callNb) {
		it(`should call \`findOne\` with callback on call #${callNb}`, () => {
			expect(User.findOne.getCall(callNb).args[1]).to.be.a('Function');
		});
	}




	// `user.save`

	function itShouldCallUserSaveOnce() {
		it('should call save once on the User document', () => {
			expect(user.save).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallUserSaveOnce() {
		it('should not call save once on the User document', () => {
			expect(user.save).to.have.not.been.called;
		});
	}


	// `resultingError`

	function itShouldNotThrowAnError() {
		it('should not throw an error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldThrowAnErrorInstanceOfReorientationError() {
		it('should throw an error instance of \'ReorientationError\'', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
	}

	function itShouldThrowAnErrorInstanceOfError() {
		it('should throw an error instance of \'Error\'', () => {
			expect(resultingError).to.be.instanceOf(Error);
		});
	}

	function itShouldThrowAnErrorWithCode(code) {
		it(`should throw an error with code \'${code}\'`, () => {
			expect(resultingError).which.have.property('code').which.equals(code);
		});
	}

	function itShouldThrowAnErrorWithStatus(status) {
		it(`should throw an error with status \'${status}\'`, () => {
			expect(resultingError).which.have.property('status').which.equals(status);
		});
	}

	function itShouldThrowAnErrorWithMessage(message) {
		it(`should throw an error with message \'${message}\'`, () => {
			expect(resultingError).which.have.property('message').which.equals(message);
		});
	}

	function itShouldThrowAnErrorWithMessageWichContains(message) {
		it(`should throw an error with message which contains \'${message}\'`, () => {
			expect(resultingError).which.have.property('message').which.contains(message);
		});
	}


	// `resultingUser`

	function itShouldNotReturnUser() {
		it('should not return a user', () => {
			expect(resultingUser).not.to.exist;
		});
	}


	// updated user

	function itShouldUpdateUserPasswordHashWith(newPassHash) {
		it('updates the user\'s password hash', () => {
			expect(user).to.have.property('password').which.equals(newPassHash);
		});
	}

	function itShouldClearResetPassToken() {
		it('clears the user\'s the reset pass token', () => {
			expect(user).to.have.property('resetPassToken').undefined;
		});
	}

	function itShouldClearResetPassExpiration() {
		it('clears the user\'s the reset pass expiration', () => {
			expect(user).to.have.property('resetPassExpire').undefined;
		});
	}

	function itShouldClearUserFailedAttemptsCount() {
		it('clears the user\'s the failed login attempts count', () => {
			expect(user).to.have.property('failedLoginAttempts').which.equals(0);
		});
	}

	function itShouldClearUserLocakedState() {
		it('clears the user\'s the locked state', () => {
			expect(user).property('lockedUntil').not.to.exist;
		});
	}
});
