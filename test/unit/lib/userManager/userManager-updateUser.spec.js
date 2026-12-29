'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
require('../../../../lib/models/user');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const emailUtils = require('../../../../lib/emailUtils');
const User = require('mongoose').model('User');
const roleTypes = require('../../../../lib/roles').roleTypes;

// System under test
const sut = require('../../../../lib/userManager').updateUser;

describe('userManager.updateUser', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let emailUser, updates, result, resultingError, returnedResult;

	describe('when the user is not found', () => {
		before(done => {
			stubDependencies();

			User.updateOne.callsFake((conditions, doc, callback) => callback(null, { n: 1, nModified: 0, ok: 0 }));

			sut(emailUser, updates, i18n,(error, result) => {
				resultingError = error;
				returnedResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldHaveCalledUpdateOneOnce();
		itShouldReturnAnError();
		itResultsInReorientationErrorCode(errorCodes.NoSuchUser);
	})

	describe('when `User.updateOne` raises an error', () => {
		before((done) => {
			stubDependencies();

			let error = new Error('Some User.updateOne low level error');
			User.updateOne.callsFake((conditions, doc, callback) => callback(error, null));

			sut(
				emailUser,
				updates,
				i18n,
				(err, result) => {
					resultingError = err;
					returnedResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledUpdateOneOnce();
		itShouldReturnAnError();
		itResultsInErrorMessage('Some User.updateOne low level error');
	});

	describe('normally', () => {
		before((done) => {
			stubDependencies();

			sut(
				emailUser,
				updates,
				i18n,
				(err, result) => {
					resultingError = err;
					returnedResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledUpdateOneOnce();
		itShouldNotReturnAnError();
		itShouldReturnAResult();
	});

	function stubDependencies() {
		emailUser= 'someemail@org.com'
		updates = {
			nom: 'some last name',
			prenom: 'some first name',
			telephone: 'some phone',
			extension: 'some extension'
		};
		result = { n: 1, nModified: 1, ok: 1 };

		sinon.stub(User, 'updateOne')
			.callsFake((conditions, doc, callback) => callback(null, result));
	}

	function restoresAllStubs() {
		User.updateOne.restore();
	}

	function itShouldHaveCalledUpdateOneOnce() {
		it('should have called User.updateOne once', () => {
			expect(User.updateOne).to.have.been.calledOnce;
		});
	}

	function itShouldReturnAResult() {
		it('should return a result', () => {
			expect(returnedResult).to.not.be.null;
		});
	}

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.not.be.null;
		});
	}

	function itShouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	function itResultsInReorientationErrorCode(code) {
		it(`results in "${code}" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}
});
