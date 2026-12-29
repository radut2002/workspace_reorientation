'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const userManager = require('../../../../lib/userManager');
const supportedLocales = require('../../../../lib/supportedLocales');
const sut = require('../../../../routes/users').setUserLocale;

describe('routes/users.js .setUserLocale()', () => {

	before(function () {
		loggerHelper.stub();
	});

	after(function () {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('on a failed setUserLanguage attempt for NoSuchLanguage error', function () {
		var stub, req, res, next;
		var email = 'someuser@someorganization.com';
		var code = 'faultyCode';
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			req = mockReq({body: {locale: code}, session: {user: {email: email }}});
			res = mockRes();
			next = sinon.spy();
			stub = sinon.stub(userManager, 'setUserLanguage').callsFake(function (email, code, i18n, callback) {
				callback(new ReorientationError(errorCodes.NoSuchLanguage, 'error-message', 'message-for-the-user', 404));
			});

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			stub.restore();
		});

		it('logs the warn code (level=warn)', function () {
			expect(logger.log).calledWith('warn', sinon.match(/\[User\].+setting.+language.+failed.+error/i));
		});

		it('returns a 404', function () {
			expect(res.status).calledWith(404);
		});

	})

	describe('on a failed setUserLanguage attempt for NoSuchUSer error', function () {
		var stub, req, res, next;
		var email = 'someuser@someorganization.com';
		var code = supportedLocales[0].code;
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			req = mockReq({body: {locale: code}, session: {user: {email: email }}});
			res = mockRes();
			next = sinon.spy();
			stub = sinon.stub(userManager, 'setUserLanguage').callsFake(function (email, code, i18n, callback) {
				callback(new ReorientationError(errorCodes.NoSuchUser, 'error-message', 'message-for-the-user', 404));
			});

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			stub.restore();
		});

		it('logs the warn code (level=warn)', function () {
			expect(logger.log).calledWith('warn', sinon.match(/\[User\].+setting.+language.+Failed.+Error/i));
		});

		it('returns a 404', function () {
			expect(res.status).calledWith(404);
		});

	})

	describe('on a failed setUserLanguage attempt for database error', function () {
		var stub, req, res, next;
		var email = 'someuser@someorganization.com';
		var code = supportedLocales[0].code;
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			req = mockReq({body: {locale: code}, session: {user: {email: email }}});
			res = mockRes();
			next = sinon.spy();
			stub = sinon.stub(userManager, 'setUserLanguage').callsFake(function (email, code, i18n, callback) {
				callback(new Error('some system error'));
			});

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			stub.restore();
		});

		it('logs the error code (level=error)', function () {
			expect(logger.log).calledWith('error', sinon.match(/\[User\].+some.+system.+error/i));
		});

		it('returns a 500', function () {
			expect(res.status).calledWith(500);
		});

	})

	describe('on a succesfull setUserLanguage attempt', function () {
		var stub, req, res, next;
		var email = 'someuser@someorganization.com';
		var code = supportedLocales[0].code;
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			req = mockReq({body: {locale: code}, session: {user: {email: email }}});
			res = mockRes();
			next = sinon.spy();
			stub = sinon.stub(userManager, 'setUserLanguage').callsFake(function (email, code, i18n, callback) {
				callback(null);
			});

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			stub.restore();
		});

		it('logs the info code (level=info)', function () {
			expect(logger.log).calledWith('info', sinon.match(/\[User\].+User.+set.+language.+success/i));
		});

		it('returns a 200', function () {
			expect(res.status).calledWith(200);
		});

	})

})
