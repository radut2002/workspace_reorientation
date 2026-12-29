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

// System under test
const bcrypt = require('bcryptjs');
const logger = require('../../../../lib/logger');
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const userManager = require('../../../../lib/userManager');
const indexRoutes = require('../../../../routes/index');
const sut = indexRoutes.submitNewPass;

describe('routes/index.js .submitNewPass', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let req, res, next, error, reqOptions;
	let user, resetToken, newPassword, hashedPassword, email;

	describe('on a failed request', () => {
		describe('with a password of less than 8 characters', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				reqOptions.body.password = 'abc123';

				req = mockReq(reqOptions);
				res = mockRes();
				next = sinon.spy();

				// Expected error
				error = new ReorientationError(
					errorCodes.BadRequest,
					null,
					req.i18n.__n('_ERR_INVALID_REQUEST_FIELDS', 1, req.i18n.__('_ERR_PASSWORD_FIELD')),
					400
				);

				sut(req, res, next);
			});

			after(restoreAllStubs);

			// `userManager.submitNewPass`
			itShouldNotCallUserManagerSubmitNewPass();

			// `bcrypt.hashSync`
			itShouldNotCallBcryptHashSync()

			// `logger.log`
			itShouldCallLoggerLogWithReorError();

			// `req.flash`
			itShouldCallReqFlashWithReorError();

			// `res.redirect`
			itShouldCallResRedirectWithLogin();

			// `res.render`
			itShouldNotCallResRender();
		});

		describe(`when the new password contains a space`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				reqOptions.body.password = 'abc 123';
				req = mockReq(reqOptions);
				res = mockRes();
				next = sinon.spy();

				// Expected error
				error = new ReorientationError(
					errorCodes.BadRequest,
					null,
					req.i18n.__n('_ERR_INVALID_REQUEST_FIELDS', 1, req.i18n.__('_ERR_PASSWORD_FIELD')),
					400
				);

				sut(req, res, next);
			});

			after(restoreAllStubs);

			// `userManager.submitNewPass`
			itShouldNotCallUserManagerSubmitNewPass();

			// `bcrypt.hashSync`
			itShouldNotCallBcryptHashSync()

			// `logger.log`
			itShouldCallLoggerLogWithReorError();

			// `req.flash`
			itShouldCallReqFlashWithReorError();

			// `res.redirect`
			itShouldCallResRedirectWithLogin();

			// `res.render`
			itShouldNotCallResRender();
		});

		describe(`when 'userManager.submitNewPass' returns a ReorientationError`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(reqOptions);
				res = mockRes();
				next = sinon.spy();

				error = new ReorientationError('error-code', 'error-message', 'localized-error-message');
				bcrypt.hashSync.returns(hashedPassword);
				userManager.submitNewPass.callsFake((token, pass, i18n, callback) => callback(error));

				sut(req, res, next);
			});

			after(restoreAllStubs);

			// `bcrypt.hashSync`
			itShouldCallBcryptHashSyncNormally();

			// `userManager.submitNewPass`
			itShouldCallUserManagerSubmitNewPassNormally();

			// `logger.log`
			itShouldCallLoggerLogWithReorError();

			// `req.flash`
			itShouldCallReqFlashWithReorError();

			// `res.redirect`
			itShouldCallResRedirectWithLogin();

			// `res.render`
			itShouldNotCallResRender();
		});

		describe(`when 'userManager.submitNewPass' returns an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(reqOptions);
				res = mockRes();
				next = sinon.spy();

				error = new Error('Some error');
				bcrypt.hashSync.returns(hashedPassword);
				userManager.submitNewPass.callsFake((token, pass, i18n, callback) => callback(error));

				sut(req, res, next);
			});

			after(restoreAllStubs);

			// `bcrypt.hashSync`
			itShouldCallBcryptHashSyncNormally();

			// `userManager.submitNewPass`
			itShouldCallUserManagerSubmitNewPassNormally();

			// `logger.log`
			itShouldCallLoggerLogWithError();

			// `req.flash`
			itShouldCallReqFlashWithError();

			// `res.redirect`
			itShouldCallResRedirectWithLogin();

			// `res.render`
			itShouldNotCallResRender();
		});
	});

	describe('on a successfull request', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(reqOptions);
			res = mockRes();
			next = sinon.spy();

			bcrypt.hashSync.returns(hashedPassword);
			userManager.submitNewPass.callsFake((token, pass, i18n, callback) => callback(null, {}));

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `bcrypt.hashSync`
		itShouldCallBcryptHashSyncNormally();

		// `userManager.submitNewPass`
		itShouldCallUserManagerSubmitNewPassNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `req.flash`
		itShouldCallReqFlashWithoutError();

		// `res.redirect`
		itShouldNotCallResRedirect();

		// `res.render`
		itShouldCallResRenderNormally();
	});


	function stubDependencies() {
		resetToken = 'password-reset-token';
		newPassword = 'new-password';
		hashedPassword = 'hashed-password';
		email = 'some.user@domain.com';
		user = {
			email: email
		}
		reqOptions = {
			body: {
				password: newPassword,
				token: resetToken,
				email: email
			}
		}

		sinon.stub(userManager, 'submitNewPass').callsFake((resetToken, hashedPass, i18n, callback) => callback(null, user));
		sinon.stub(bcrypt, 'hashSync');
	}

	function restoreAllStubs() {
		userManager.submitNewPass.restore();
		bcrypt.hashSync.restore();
	}


	// `userManager.submitNewPass`

	function itShouldNotCallUserManagerSubmitNewPass() {
		it(`should not call 'userManager.submitNewPass'`, () => {
			expect(userManager.submitNewPass).to.not.have.been.called;
		});
	}

	function itShouldCallUserManagerSubmitNewPassNormally() {
		it(`should call 'userManager.submitNewPass' once`, () => {
			expect(userManager.submitNewPass).to.have.been.calledOnce;
		});
		it(`should call 'userManager.submitNewPass' with the hashed password`, () => {
			expect(userManager.submitNewPass).to.have.been.calledWith(
				resetToken, hashedPassword, sinon.match.any
			);
		});
	}


	// `bcrypt.hashSync`

	function itShouldNotCallBcryptHashSync() {
		it(`should not call 'bcrypt.hashSync'`, () => {
			expect(bcrypt.hashSync).to.not.have.been.called;
		});
	}

	function itShouldCallBcryptHashSyncNormally() {
		it(`should call 'bcrypt.hashSync' once`, () => {
			expect(bcrypt.hashSync).to.have.been.calledOnce;
		});
		it(`should call 'bcrypt.hashSync' with the new password`, () => {
			expect(bcrypt.hashSync).to.have.been.calledWith(newPassword, sinon.match.any);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorCode();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithAuthenticationMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();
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

	function _itShouldCallLoggerLogWithTheErrorCode() {
		it(`should call 'logger.log' with 'error.code'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}


	// `req.flash`

	function itShouldCallReqFlashWithError() {
		it(`should call 'req.flash' once`, () => {
			expect(req.flash).to.have.been.calledOnce;
		});
		it(`should call 'req.flash' with error message`, () => {
			expect(req.flash).to.have.been.calledWith('error', req.i18n.__('_ERR_SORRY_UNEXPECTED_ERROR_OCCURRED'));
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
		it(`should call 'res.redirect' with login route`, () => {
			expect(res.redirect).to.have.been.calledWith('/loginRegister');
		});
	}


	// `res.render`

	function itShouldNotCallResRender() {
		it(`should not call 'res.render'`, () => {
			expect(res.render).to.have.not.been.called;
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
});
