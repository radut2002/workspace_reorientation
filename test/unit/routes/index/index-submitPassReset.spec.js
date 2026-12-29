'use strict';

// Testing libraries
const expect = require('chai').expect;
const sinon = require('sinon');
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;
// Libraries
const logger = require('../../../../lib/logger');
// System under test
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const userManager = require('../../../../lib/userManager');
const captchaValidator = require('../../../../lib/captchaValidator');
const roleTypes = require('../../../../lib/roles').roleTypes;
const indexRoutes = require('../../../../routes/index');
const sut = indexRoutes.submitPassReset;

describe('routes/index.js .submitPassReset', function () {
	//region test setup
	before('Hold logger', function () {
		loggerHelper.stub();
	});

	after('Restore logger', function () {
		loggerHelper.restore();
	});
	//endregion

	it('is a function', function () {
		expect(sut).to.be.a('Function');
	});
	var user, userResult, emailForRecovery, error, req, res, next, requestOptions;
	//region failed request
	describe('on a failed submit password reset attempt for captcha error', function () {
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			stubDependencies();

			error = new Error('Invalid reCAPTCHA response.');
			error.code === 'invalidReCAPTCHA';
			captchaValidator.validate.callsFake((captchaResponse, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			restoreAllStubs();
		});

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.submitPassReset`
		itShouldNotCallUserManagerSubmitPassReset();

		it('logs the error code (level=warn)', function () {
			expect(logger.log.calledWith('warn', sinon.match(/\[Authentication\].+Failed.+Reset.+attempt/)));
		});

		it('sets an appropriate flash error message', function () {
			expect(req.flash.calledWith('error', sinon.match(/erreur.+survenue.+réessayer plus tard/))).to.be.true;
		});

		it('redirects to the login page', function () {
			expect(res.redirect.calledWith('/loginRegister'));
		})
	});

	describe('on a failed submit password reset attempt for NoSuchUser error', function () {
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();
			userManager.submitPassReset.callsFake(function (emailForRecovery, i18n, callback) {
				callback(new ReorientationError(errorCodes.NoSuchUser, 'error-message', 'message-for-the-user'), null);
			});

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			restoreAllStubs();
		});

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.submitPassReset`
		itShouldCallUserManagerSubmitPassResetNormally();

		it('logs the warn code (level=warn)', function () {
			expect(logger.log.calledWith('warn', sinon.match(/\[Authentication\].+Failed.+Reset.+attempt.+NoSuchUser/)));
		});

		it('returns a 202', function () {
			expect(res.status.calledWith(202)).to.be.true;
		});

		it('sets an appropriate flash info message', function () {
			expect(req.flash.calledWith('info', req.i18n.__('_INFO_SUBMIT_PASSWORD_REQUEST'))).to.be.true;

		});

		it('does render with returnToLogin.pug', function () {
			expect(res.render.calledWith('returnToLogin.pug')).to.be.true;
		});
	});

	describe('on a failed submit password reset attempt for any other error', function () {
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();
			userManager.submitPassReset.callsFake(function (emailForRecovery, i18n, callback) {
				callback('anyOther', null);
			});

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			restoreAllStubs();
		});

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.submitPassReset`
		itShouldCallUserManagerSubmitPassResetNormally();

		it('logs the error code (level=error)', function () {
			expect(logger.log.calledWith('error', sinon.match(/\[Authentication\].+Failed.+Reset.+attempt/)));
		});

		it('sets an appropriate flash error message', function () {
			expect(req.flash.calledWith('error', sinon.match(/erreur.+survenue.+réessayer plus tard/))).to.be.true;
		});

		it('redirects to the login page', function () {
			expect(res.redirect.calledWith('/loginRegister'));
		})
	});
	//endregion

	//region successfull request
	describe('on a successfull request', function () {
		beforeEach('Arrange, stub and act', function () {
			loggerHelper.reset();
			// Arrange
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});
		afterEach('Restore stubs', function () {
			restoreAllStubs();
		});

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.submitPassReset`
		itShouldCallUserManagerSubmitPassResetNormally();

		it('logs the info code (level=info)', function () {
			expect(logger.log.calledWith('info', sinon.match(/\[Authentication\].+Password.+reset.+generated/)));
		});

		it('returns a 202', function () {
			expect(res.status.calledWith(202)).to.be.true;
		});

		it('sets an appropriate flash info message', function () {
			expect(req.flash.calledWith('info', req.i18n.__('_INFO_SUBMIT_PASSWORD_REQUEST'))).to.be.true;
		});

		it('does render with returnToLogin.pug', function () {
			expect(res.render.calledWith('returnToLogin.pug')).to.be.true;
		});
	});
	//endregion

	function stubDependencies() {
		user = {};
		emailForRecovery = 'someuser@someorganization.com';
		requestOptions = {
			body: {
				emailForRecovery: emailForRecovery,
				isCaptchaValidation: 'true'
			}
		};
		userResult = {
			email: emailForRecovery,
			role: roleTypes.GESTIONNAIREETABLISSEMENT,
			lieuPratique: '01',
			sessionToken: 'abcdefghijklm'
		};

		sinon.stub(captchaValidator, 'validate').callsFake(
			(captchaResponse, callback) => callback(null, { success: true, score: 0.9 }));
		sinon.stub(userManager, 'submitPassReset').callsFake((emailForRecovery, i18n, callback) => callback(null, user));
	}

	function restoreAllStubs() {
		captchaValidator.validate.restore();
		userManager.submitPassReset.restore();
	}

	// `captchaValidator.validate`

	function itShouldNotCallCaptchaValidatorValidate() {
		it(`should not call 'captchaValidator.validate'`, () => {
			expect(captchaValidator.validate).to.have.not.been.called;
		});
	}

	function itShouldCallCaptchaValidatorValidateNormally() {
		it(`should call 'captchaValidator.validate'`, () => {
			expect(captchaValidator.validate).to.have.been.calledOnce;
		});
	}

	// `userManager.submitPassReset`

	function itShouldNotCallUserManagerSubmitPassReset() {
		it(`should not call 'userManager.submitPassReset'`, () => {
			expect(userManager.submitPassReset).to.have.not.been.called;
		});
	}

	function itShouldCallUserManagerSubmitPassResetNormally() {
		it(`should call 'userManager.submitPassReset' once`, () => {
			expect(userManager.submitPassReset).to.have.been.calledOnce;
		});
	}
});
