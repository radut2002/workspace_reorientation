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
const emailUtils = require('../../../../lib/emailUtils');
const ReorientationError = require('../../../../lib/ReorientationError');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const userManager = require('../../../../lib/userManager');
const sut = userManager.submitPassReset;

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

	let error, user, msg;
	let resultingError, resultingUser;

	describe('when user does not exist', () => {
		beforeEach(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, null));

			sut('email', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoresAllStubs()
		});
		
		itInvokesUserFindOneCorrectly();
		itShouldNotCallUserSave();
		itDoesNotInvokeEmailUtilsSendEmail();

		itShouldThrowAnErrorInstanceOfReorientationError();
		itShouldThrowAnErrorWithCode(errorCodes.NoSuchUser);
		itShouldThrowAnErrorWithMessageWichContains('User account not found');
		itShouldThrowAnErrorWithStatus(404);

		itDoesNotResultInAUser();
	});

	describe('when `User.findOne` returns an error', () => {
		beforeEach(done => {
			stubDependencies();

			error = new Error('Some User.findOne error');
			User.findOne.callsFake((conditions, callback) => callback(error, null));

			sut('email', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoresAllStubs()
		});
		
		itInvokesUserFindOneCorrectly();
		itShouldNotCallUserSave();
		itDoesNotInvokeEmailUtilsSendEmail();

		itShouldThrowAnErrorInstanceOfError();
		itShouldThrowAnErrorWithMessageWichContains('Some User.findOne error');

		itDoesNotResultInAUser();
	});

	describe('when `User.findOne` returns an error on a user not found', () => {
		beforeEach(done => {
			stubDependencies();

			User.findOne.callsFake((conditions, callback) => callback(null, null));

			sut('email', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoresAllStubs()
		});

		itInvokesUserFindOneCorrectly();
		itShouldNotCallUserSave();
		itDoesNotInvokeEmailUtilsSendEmail();

		itShouldReturnAnError();
		itResultsInReorientationErrorCode(errorCodes.NoSuchUser)
		itResultsInErrorMessage('User account not found');
	});

	describe('when `User.findOne` returns an error on a deleted user', () => {
		beforeEach(done => {
			stubDependencies();
			user.deleted = true;

			User.findOne.callsFake((conditions, callback) => callback(null, user));

			sut('email', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoresAllStubs()
		});

		itInvokesUserFindOneCorrectly();
		itShouldNotCallUserSave();
		itDoesNotInvokeEmailUtilsSendEmail();

		itShouldReturnAnError();
		itResultsInReorientationErrorCode(errorCodes.Gone)
		itResultsInErrorMessage('User was deleted');
	});

	describe('when user.save raise an error', () => {
		beforeEach(done => {
			stubDependencies();
			error = new Error('Some `user.save` error.');
			user = {
				_id: 'user-id',
				email: 'email',
				password: 'pwd-hash-and-salt',
				lieuPratique: 'place-id',
				deleted: false,

				save: sinon.stub().callsFake(callback => callback(error, user))
			};

			sut('email', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoresAllStubs()
		});

		itInvokesUserFindOneCorrectly();
		itShouldCallUserSaveOnceCorrectly();
		itDoesNotInvokeEmailUtilsSendEmail();
		
		itShouldThrowAnErrorInstanceOfError();
		itShouldThrowAnErrorWithMessageWichContains('Some `user.save` error.');

		itDoesNotResultInAUser();
	});

	describe('when user.save it reset password', () => {
		beforeEach(done => {
			stubDependencies();

			user = {
				_id: 'user-id',
				email: 'email',
				password: 'pwd-hash-and-salt',
				lieuPratique: 'place-id',
				deleted: false,

				save: sinon.stub().callsFake(callback => callback(null, user))
			};

			sut('email', i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			});
		});

		afterEach(() => {
			restoresAllStubs()
		});

		itInvokesUserFindOneCorrectly();
		itShouldCallUserSaveOnceCorrectly();
		itInvokesEmailUtilsSendEmailCorrectly();

		itShouldNotThrowAnError();
	});

	function stubDependencies() {
		user = {
			_id: 'user-id',
			email: 'email',
			password: 'pwd-hash-and-salt',
			lieuPratique: 'place-id',
			deleted: false,
			save: sinon.stub().callsFake(callback => callback(null, null))
		};

		sinon.stub(User,'findOne')
			.callsFake((conditions, callback) => callback(null, user));

		sinon.stub(emailUtils,'sendEmail')
			.callsFake((user, languageCode, locals, callback) => callback(null, msg));
	}

	function restoresAllStubs() {
		User.findOne.restore();
		emailUtils.sendEmail.restore();
	}

	function itInvokesUserFindOneCorrectly() {
		it('it invokes `User.findOne`', () => {
			expect(User.findOne).to.have.been.calledOnceWith(
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itInvokesEmailUtilsSendEmailCorrectly() {
		it('it invokes `emailUtils.sendEmail`', () => {
			expect(emailUtils.sendEmail).to.have.been.calledOnceWith(
				sinon.match.object,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itDoesNotInvokeEmailUtilsSendEmail() {
		it('does not invoke `emailUtils.sendEmail`', () => {
			expect(emailUtils.sendEmail).not.to.have.been.called;
		});
	}

	function itShouldCallUserSaveOnceCorrectly() {
		it('should call `user.save` once', () => {
			expect(user.save).to.have.been.calledOnce;
		});
	}
	function itShouldNotCallUserSave() {
		it('should not call `user.save`', () => {
			expect(user.save).to.not.have.been.called;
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

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.not.be.null;
		});
	}

	function itResultsInReorientationErrorCode(code) {
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}
	// `resultingUser`

	function itDoesNotResultInAUser(){
		it('does not result in a user', () => {
			expect(resultingUser).to.not.exist;
		});
	}
});
