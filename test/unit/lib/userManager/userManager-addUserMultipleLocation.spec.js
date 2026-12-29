'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;

// Libraries
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const User = require('mongoose').model('User');

// System under test
const sut = require('../../../../lib/userManager').addUserMultipleLocation;

describe('userManager.addUserMultipleLocation', () => {
	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').which.has.lengthOf(4);
	});

	let email, userRes, location, error, resultingError, resultingUser;

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(email, location, i18n, (error, result) => {
				resultingError = error;
				resultingUser = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `User.findOneAndUpdate`
		itShouldCallUserFindOneAndUpdateNormally();

		// `resultingUser`
		itShouldReturnUser();

		// `resultingError`
		itShouldNotReturnAnError();
	});

	describe(`when 'User.findOneAndUpdate' returns an error`, () => {
		before(done => {
			stubDependencies();
			
			error = new Error('some error');
			User.findOneAndUpdate.callsFake((conditions, update, options, callback) => callback(error, null));

			sut(email, location, i18n, (error, result) => {
				resultingError = error;
				resultingUser = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `User.findOneAndUpdate`
		itShouldCallUserFindOneAndUpdateNormally();

		// `resultingUser`
		itShouldNotReturnUser();

		// `resultingError`
		itShouldReturnAnError();
	});

	describe(`when 'User.findOneAndUpdate' returns no user`, () => {
		before(done => {
			stubDependencies();
			
			User.findOneAndUpdate.callsFake((conditions, update, options, callback) => callback(null, null));

			sut(email, location, i18n, (error, result) => {
				resultingError = error;
				resultingUser = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `User.findOneAndUpdate`
		itShouldCallUserFindOneAndUpdateNormally();

		// `resultingUser`
		itShouldNotReturnUser();

		// `resultingError`
		itShouldReturnReorError(errorCodes.NoSuchUser);
	});

	function stubDependencies() {
		email = 'someemail@org.com';
		location = {};
		userRes = {};

		sinon.stub(User, 'findOneAndUpdate').callsFake((conditions, update, options, callback) => callback(null, userRes));
	}

	function restoresAllStubs() {
		User.findOneAndUpdate.restore();
	}
	

	// `User.findOneAndUpdate`

	function itShouldCallUserFindOneAndUpdateNormally() {
		it(`should have called 'User.findOneAndUpdateOne' once`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should have called 'User.findOneAndUpdateOne' with 4 arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should have called 'User.findOneAndUpdateOne' with matching type arguments`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}
	

	// `resultingUser`

	function itShouldNotReturnUser() {
		it(`should not return a user`, () => {
			expect(resultingUser).to.not.exist;
		});
	}

	function itShouldReturnUser() {
		it('should return a result', () => {
			expect(resultingUser).to.exist
		});
	}


	// `resultingError`

	function itShouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}
	
	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldReturnReorError(code) {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it('should return an error of type ReorientationError', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should return an error having code '${code}'`, () => {
			expect(resultingError).with.property('code', code);
		});
	}
});
