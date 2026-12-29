'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;
const errorCodes = require('../../../../lib/errorCodes');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');
const ReorientationError = require('../../../../lib/ReorientationError');
const userManager = require('../../../../lib/userManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const captchaValidator = require('../../../../lib/captchaValidator');

// System under test
const sut = require('../../../../routes/index').login;

describe('routes/index.js .login()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameter function', () => {
		expect(sut).to.be.a('Function').to.have.lengthOf(3);
	});

	let req, res, next, error, requestOptions, loginParam, passParam, userResult, expectedError;

	describe(`when body is missing 'login'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.login;

			expectedError = new Error("loginRequired");
			expectedError.code = "loginRequired";

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.checkUserLogin`
		itShouldNotCallUserManagerCheckUserLogin();

		// `logger.log`
		itShouldCallLoggerLogWithErrorMessage('/login requested was empty');

		// `next`
		itShouldCallNextWithError();

		// `res.flash`
		itShouldNotCallResFlash();

		// `res.render`
		itShouldNotCallResRender();

		// `res.redirect`
		itShouldNotCallResRedirect();
	});

	describe(`when body is missing 'pass'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.pass;

			expectedError = new Error("loginRequired");
			expectedError.code = "loginRequired";

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.checkUserLogin`
		itShouldNotCallUserManagerCheckUserLogin();

		// `logger.log`
		itShouldCallLoggerLogWithErrorMessage('/login requested was empty');

		// `next`
		itShouldCallNextWithError();

		// `res.flash`
		itShouldNotCallResFlash();

		// `res.render`
		itShouldNotCallResRender();

		// `res.redirect`
		itShouldNotCallResRedirect();
	});

	describe('with a captchaValidation error code', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('Invalid reCAPTCHA response.');
			error.code === 'invalidReCAPTCHA';
			captchaValidator.validate.callsFake((captchaResponse, callback) => {
				callback(error);
			});

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `captchaValidator.validate`
		itShouldCallCaptchaValidatorValidateNormally();

		// `userManager.checkUserLogin`
		itShouldNotCallUserManagerCheckUserLogin();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldNotCallNext();

		// `res.flash`
		itShouldCallReqFlashWithError();

		// `res.render`
		itShouldNotCallResRender();

		// `res.redirect`
		itShouldCallResRedirectWithLogin();

	});

	describe(`when 'userManager.checkUserLogin' returns a REOR error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError('error-code', 'error-message', 'message-for-the-user');
			userManager.checkUserLogin.callsFake((login, pass, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `userManager.checkUserLogin`
		itShouldCallUserManagerCheckUserLoginNormally();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `next`
		itShouldNotCallNext();

		// `res.flash`
		itShouldCallReqFlashWithReorError();

		// `res.render`
		itShouldNotCallResRender();

		// `res.redirect`
		itShouldCallResRedirectWithLogin();
	});

	describe(`when 'userManager.checkUserLogin' returns a 'locked' user'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(errorCodes.UserLocked, 'error-message', 'message-for-the-user');
			userManager.checkUserLogin.callsFake((login, pass, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `userManager.checkUserLogin`
		itShouldCallUserManagerCheckUserLoginNormally();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `next`
		itShouldNotCallNext();

		// `res.flash`
		itShouldCallReqFlashWithReorError();

		// `res.render`
		itShouldCallResRenderWithLocked();

		// `res.redirect`
		itShouldNotCallResRedirect();
	});

	describe(`when 'userManager.checkUserLogin' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			userManager.checkUserLogin.callsFake((login, pass, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `userManager.checkUserLogin`
		itShouldCallUserManagerCheckUserLoginNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldNotCallNext();

		// `res.flash`
		itShouldCallReqFlashWithError();

		// `res.render`
		itShouldNotCallResRender();

		// `res.redirect`
		itShouldCallResRedirectWithLogin();
	});

	Object.values(roleTypes).forEach(role => {
		describe(`usually, for role '${role}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				userResult.role = role;
				userManager.checkUserLogin.callsFake((login, pass, i18n, callback) => callback(null, userResult));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllStubs);

			// `userManager.checkUserLogin`
			itShouldCallUserManagerCheckUserLoginNormally();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `next`
			itShouldNotCallNext();

			// `res.flash`
			itShouldNotCallResFlash();

			// `res.render`
			itShouldNotCallResRender();

			// `res.redirect`
			itShouldCallResRedirectNormally();

			// `req.user`
			itShouldAddUserToReq();
		});
	});


	function stubDependencies() {
		loginParam = 'login';
		passParam = 'pass';
		requestOptions = {
			body: {
				login: loginParam,
				pass: passParam,
				isCaptchaValidation: 'true'
			},
			headers: {
				'user-agent': {
					browser: {
						name: 'browser name',
						version: 'brwoser version'
					},
					os: {
						name: 'os name',
						version: 'os version'
					}
				}
			}
		};
		userResult = {
			email: 'a@b.c',
			role: roleTypes.ADMIN,
			lieuPratique: '01',
			sessionToken: 'abcdefghijklm'
		};
		sinon.stub(captchaValidator, 'validate').callsFake(
			(captchaResponse, callback) => callback(null, {success: true, score: 0.9}));
		sinon.stub(userManager, 'checkUserLogin');
	}

	function restoreAllStubs() {
		captchaValidator.validate.restore();
		userManager.checkUserLogin.restore();
	}

	// `captchaValidator.validate`

	function itShouldNotCallCaptchaValidatorValidate(){
		it(`should not call 'captchaValidator.validate'`, () => {
			expect(captchaValidator.validate).to.have.not.been.called;
		});
	}

	function itShouldCallCaptchaValidatorValidateNormally(){
		it(`should call 'captchaValidator.validate'`, () => {
			expect(captchaValidator.validate).to.have.been.calledOnce;
		});
	}

	// `userManager.checkUserLogin`

	function itShouldNotCallUserManagerCheckUserLogin() {
		it(`should not call 'userManager.checkUserLogin'`, () => {
			expect(userManager.checkUserLogin).to.have.not.been.called;
		});
	}

	function itShouldCallUserManagerCheckUserLoginNormally() {
		it(`should call 'userManager.checkUserLogin' once`, () => {
			expect(userManager.checkUserLogin).to.have.been.calledOnce;
		});
		it(`should call 'userManager.checkUserLogin' with 4 arguments`, () => {
			expect(userManager.checkUserLogin.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'userManager.checkUserLogin' with matching type arguments`, () => {
			expect(userManager.checkUserLogin).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'userManager.checkUserLogin' with 'login' in lower case as first param`, () => {
			expect(userManager.checkUserLogin.getCall(0).args[0]).to.deep.equal(loginParam.toLowerCase());
		});
		it(`should call 'userManager.checkUserLogin' with 'pass' as second param`, () => {
			expect(userManager.checkUserLogin.getCall(0).args[1]).to.deep.equal(passParam);
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
		_itShouldCallLoggerLogWithTheUserEmail();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorCode();
		_itShouldCallLoggerLogWithTheErrorMessage();
		_itShouldCallLoggerLogWithTheErrorLocalizedMessage();
		_itShouldCallLoggerLogWithTheLoginParam();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
		_itShouldCallLoggerLogWithTheLoginParam();
	}

	function itShouldCallLoggerLogWithErrorMessage(message) {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
		_itShouldCallLoggerLogWithMessage(message);
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call 'logger.log' with an '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithAuthenticationMsgPrefix() {
		it(`should call 'logger.log' with '[Authentication]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Authentication]'));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it(`should call 'logger.log' with 'error.message'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorLocalizedMessage() {
		it(`should call 'logger.log' with 'error.localizedMessage'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.localizedMessage));
		});
	}

	function _itShouldCallLoggerLogWithMessage(message) {
		it(`should call 'logger.log' with a message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(message));
		});
	}

	function _itShouldCallLoggerLogWithTheLoginParam() {
		it(`should call 'logger.log' with a the 'login' param's value`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(loginParam));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorCode() {
		it(`should call 'logger.log' with 'error.code'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}

	function _itShouldCallLoggerLogWithTheUserEmail() {
		it(`should call 'logger.log' with user's email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userResult.email));
		});
	}


	// `req.flash`

	function itShouldNotCallResFlash() {
		it(`should not call 'req.flash'`, () => {
			expect(req.flash).to.have.not.been.called;
		});
	}

	function itShouldCallReqFlashWithReorError() {
		it(`should call 'req.flash' once`, () => {
			expect(req.flash).to.have.been.calledOnce;
		});
		it(`should call 'req.flash' with 'error' as first param`, () => {
			expect(req.flash.getCall(0).args[0]).to.deep.equal('error');
		});
		it(`should call 'req.flash' with the error's localized message as second param`, () => {
			expect(req.flash.getCall(0).args[1]).to.deep.equal(error.localizedMessage);
		});
	}

	function itShouldCallReqFlashWithError() {
		it(`should call 'req.flash' once`, () => {
			expect(req.flash).to.have.been.calledOnce;
		});
		it(`should call 'req.flash' with 'error' as first param`, () => {
			expect(req.flash.getCall(0).args[0]).to.deep.equal('error');
		});
		it(`should call 'req.flash' with a generic localized message as second param`, () => {
			expect(req.flash.getCall(0).args[1]).to.deep.equal(req.i18n.__('_ERR_SORRY_UNEXPECTED_ERROR_OCCURRED'));
		});
	}

	function itShouldCallReqFlashWithReorError() {
		it(`should call 'req.flash' once`, () => {
			expect(req.flash).to.have.been.calledOnce;
		});
		it(`should call 'req.flash' with error message`, () => {
			expect(req.flash).to.have.been.calledWith('error', error.localizedMessage);
		});
	}

	function itShouldCallReqFlashWithoutError() {
		it(`should call 'req.flash' once`, () => {
			expect(req.flash).to.have.been.calledOnce;
		});
		it(`should call 'req.flash' with info message`, function () {
			expect(req.flash).to.have.been.calledWith('info', sinon.match(/mot de passe.+changé.+connecter.+nouveau/));
		});
	}


	// `res.redirect`

	function itShouldNotCallResRedirect() {
		it(`should not call 'res.redirect'`, () => {
			expect(res.redirect).to.not.have.been.called;
		});
	}

	function itShouldCallResRedirectWithLogin() {
		it(`should call 'res.redirect' once`, () => {
			expect(res.redirect).to.have.been.calledOnce;
		});
		it(`should call 'res.redirect' with 'loginRegister' route`, () => {
			expect(res.redirect).to.have.been.calledWith('/loginRegister');
		});
	}

	function itShouldCallResRedirectNormally() {
		it(`should call 'res.redirect' once`, () => {
			expect(res.redirect).to.have.been.calledOnce;
		});
		it(`should call 'res.redirect' with the proper page depending on the role`, () => {
			let route = "";

			switch (userResult.role) {
				case roleTypes.ADMIN:
				case roleTypes.GESTIONNAIREETABLISSEMENT:
					route = '/dashboard';
					break;
				case roleTypes.GESTIONNAIRECLINIC:
				case roleTypes.AGENTCLINIC:
					route = '/schedule/Specific/' + userResult.lieuPratique;
					break;
				case roleTypes.PROFILSTATISTICS:
					route = '/advancedManagement';
					break;
				default:
					route = '/select/Init';
					break;
			}
			expect(res.redirect).to.have.been.calledWith(route);
		});
	}


	// `req.user`

	function itShouldAddUserToReq() {
		it(`should add a 'user' property to 'req' object`, () => {
			expect(req).to.have.property('user');
		});
	}


	// `res.render`

	function itShouldNotCallResRender() {
		it(`should not call 'res.render'`, () => {
			expect(res.render).to.have.not.been.called;
		});
	}

	function itShouldCallResRenderWithLocked() {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with 'locked' as first param`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('locked');
		});
		it(`should call 'res.render' with 'displayUntil' as second param`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('displayUntil').which.is.a('Number');
		});
	}

	function itShouldCallResRenderNormally() {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with 'returnToLogin' pug page`, () => {
			expect(res.render).to.have.been.calledWith('returnToLogin.pug');
		});
	}


	// `next`

	function itShouldNotCallNext() {
		it(`should not call 'next'`, () => {
			expect(next).to.have.not.been.called;
		});
	}

	function itShouldCallNextWithError() {
		it(`should call 'next' once`, () => {
			expect(next).to.have.been.calledOnce;
		});
		it(`should call 'next' with a 'loginRequired' error`, () => {
			expect(next).to.have.been.calledWith('loginRequired');
		});
	}
});
