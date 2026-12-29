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
require('../../../../lib/models/user');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const userManager = require('../../../../lib/userManager');
const ReorientationError = require('../../../../lib/ReorientationError');

// System under test
const sut = userManager.invalidateSession;

describe('userManager.invalidateSession()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 2 parameter function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	let userEmail, error, resultingError, resultingResult, updateResult;

	describe('when called with an invalid email', () => {
		before(done => {
			stubDependencies();

			updateResult = {
				ok: 1,
				n: 0,
				nModified: 0
			};
			User.updateOne.callsFake((conditions, doc, callback) => callback(null, updateResult));

			sut(userEmail, (err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.updateOne`
		itShouldCallUserUpdateOneNormally();

		// `resultingResult`
		itShouldNotResultWithUser();

		// `resultingError`
		itShouldResultWithReorError();
	});

	describe(`when 'User.updateOne' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');
			User.updateOne.callsFake((conditions, doc, callback) => callback(error));

			sut(userEmail, (err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoreAllStubs);

		// `User.updateOne`
		itShouldCallUserUpdateOneNormally();

		// `resultingResult`
		itShouldNotResultWithUser();

		// `resultingError`
		itShouldResultWithError();
	});

	describe('usually', () => {
		beforeEach(done => {
			stubDependencies();

			sut(userEmail, (err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		afterEach(restoreAllStubs);
		
		// `User.updateOne`
		itShouldCallUserUpdateOneNormally();

		// `resultingResult`
		itShouldResultWithUser();

		// `resultingError`
		itShouldNotResultWithError();
	});

	function stubDependencies() {
		userEmail = 'user-email';
		updateResult = {
			ok: 1,
			n: 1,
			nModified: 1
		};

		sinon.stub(User, 'updateOne').callsFake((conditions, doc, callback) => callback(null, updateResult));
	}

	function restoreAllStubs() {
		User.updateOne.restore();
	}


	// `User.updateOne`

	function itShouldCallUserUpdateOneNormally() {
		it(`should call 'User.updateOne' once`, () => {
			expect(User.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'User.updateOne' with 3 arguments`, () => {
			expect(User.updateOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'User.updateOne' with matching type arguments`, () => {
			expect(User.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'User.updateOne' with the user email as first argument`, () => {
			expect(User.updateOne.getCall(0).args[0]).to.have.property('email').which.equals(userEmail);
		});
	}


	// `resultingUser`

	function itShouldNotResultWithUser() {
		it(`should not result with something`, () => {
			expect(resultingResult).to.be.null;
		});
	}

	function itShouldResultWithUser() {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not return an error`, () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldResultWithError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldResultWithReorError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with a REOR error`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result in a "${errorCodes.NoSuchUser}" error`, () => {
			expect(resultingError).to.have.ownProperty('code').which.equals(errorCodes.NoSuchUser);
		});
	}
});
