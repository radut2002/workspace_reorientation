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
const ReorientationError = require('../../../../lib/ReorientationError');
const supportedLocales = require('../../../../lib/supportedLocales');
require('../../../../lib/models/user');
const mongoose = require('mongoose');
const userManager = require('../../../../lib/userManager');
const sut = userManager.setUserLanguage;

describe('userManager.setUserLanguage', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when language is not supported', () => {
		var resultingError, returnedResult;

		beforeEach(done => {
			sut('some.email@somedomain.com', 'code', i18n, (error, result) => {
				resultingError = error;
				returnedResult = result;
				done();
			});
		});

		afterEach(() => {
		});

		it('results in a "' + errorCodes.NoSuchLanguage + '" error (code)', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
				.which.has.ownProperty('code').equal(errorCodes.NoSuchLanguage);
		});

		it('results in a 404 error (status)', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
				.which.has.ownProperty('status').equal(404);
		});

		it('does not return a result', () => {
			expect(returnedResult).not.to.exist;
		});
	})

	describe('when the user is not found', () => {
		var resultingError, returnedResult;
		var code = supportedLocales[0].code;
		var userUpdateOneStub;
		var result = {n:0, nModified: 0, ok: 1};
		beforeEach(done => {
			var userModel = mongoose.model('User');
			userUpdateOneStub = sinon.stub(userModel, 'updateOne')
				.callsFake((conditions, sets, callback) => callback(null, result));

			sut('some.email@somedomain.com', code, i18n, (error, result) => {
				resultingError = error;
				returnedResult = result;
				done();
			});
		});

		afterEach(() => {
			userUpdateOneStub.restore()
		});

		it('results in a "' + errorCodes.NoSuchUser + '" error', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
				.which.has.ownProperty('code').equal(errorCodes.NoSuchUser);
		});

		it('results in a 404 error (status)', () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
				.which.has.ownProperty('status').equal(404);
		});

		it('does not return a result', () => {
			expect(returnedResult).not.to.exist;
		});
	})

	describe('when User document update is a success', () => {
		var resultingError, returnedResult;
		var code = supportedLocales[0].code;
		var userUpdateOneStub;
		var result = {n:1, nModified: 1, ok: 1};
		beforeEach(done => {
			var userModel = mongoose.model('User');
			userUpdateOneStub = sinon.stub(userModel, 'updateOne')
				.callsFake((conditions, sets, callback) => callback(null, result));

			sut('some.email@somedomain.com', code, i18n, (error, result) => {
				resultingError = error;
				returnedResult = result;
				done();
			});
		});

		afterEach(() => {
			userUpdateOneStub.restore()
		});

		it('does return a result with property n equal 1', () => {
			expect(returnedResult).to.have.property('n').which.equals(1);
		});

		it('does return a result with property nModified equal 1', () => {
			expect(returnedResult).to.have.property('nModified').which.equals(1);
		});

		it('does return a result with property ok equal 1', () => {
			expect(returnedResult).to.have.property('ok').which.equals(1);
		});
	})
})

