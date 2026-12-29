'use strict';

// Testing libraries
const expect = require('chai').expect;
const sinon = require('sinon');
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;
const mockReq = require('../../../requestHelper').mockReq;
// Libraries
const logger = require('../../../../lib/logger');
// System under test
const utils = require('../../../../lib/utils');
const userManager = require('../../../../lib/userManager');
const indexRoutes = require('../../../../routes/index');
const sut = indexRoutes.forgot;

describe('routes/index.js .forgotPassword/:token', function() {
	//region test setup
	before('Hold logger', function() {
		loggerHelper.stub();
	});

	after('Restore logger', function() {
		loggerHelper.restore();
	});
	//endregion

	it('is a function', function() {
		expect(sut).to.be.a('Function');
	});
	var req, res, next, error, user, pageValues, csrfTokenValue, csrfTokenFct, requestOptions;

	//region unsuccessfull request
	describe(`when 'userManager.getUserByResetPassToken' returns an error`, () => {

		before(() => {
			// Arrange
			stubDependencies();

			error = new Error('some error');
			userManager.getUserByResetPassToken.callsFake((token, callback) => callback(error, user));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			//Act
			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `userManager.getUserByResetPassToken`
		itShouldCallUserManagerGetUserByResetPassToken();

		it('logs the warn code (level=error)', function () {
			expect(logger.log.calledWith('error', sinon.match(/\[Authentication\].+Password.+Reset.+attempt.+user/)));
		});

		it('does not render', function () {
			expect(res.render).to.have.not.been.called;
		});

		// `flash` assert functions
		itShouldCallReqFlashWithError(i18n.__('_ERR_AN_ERROR_OCCURRED') + ' ' + i18n.__('_ERR_PLEASE_TRY_AGAIN'));

		// `res.redirect` assert functions
		itShouldCallResRedirectOnce();
		itShouldCallResRedirectWithLoginRegister();

	});

	describe(`when 'userManager.getUserByResetPassToken' returns no user`, () => {

		before(() => {
			// Arrange
			stubDependencies();

			userManager.getUserByResetPassToken.callsFake((token, callback) => callback(null, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			//Act
			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `userManager.getUserByResetPassToken`
		itShouldCallUserManagerGetUserByResetPassToken();

		it('logs the warn code (level=error)', function () {
			expect(logger.log.calledWith('error', sinon.match(/\[Authentication\].+Password.+Reset.+attempt.+user.+token.+expired/)));
		});

		it('does not render', function () {
			expect(res.render).to.have.not.been.called;
		});

		// `flash` assert functions
		itShouldCallReqFlashWithError(i18n.__('_ERR_TOKEN_EXPIRED') + ' ' + i18n.__('_ERR_RESET_PASSWORD_AGAIN'));

		// `res.redirect` assert functions
		itShouldCallResRedirectOnce();
		itShouldCallResRedirectWithLoginRegister();

	});
	//endregion

	//region successfull request
	describe('on a successfull request', function() {

		before(() => {
			// Arrange
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			//Act
			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `userManager.getUserByResetPassToken`
		itShouldCallUserManagerGetUserByResetPassToken();

		it('does render with passReset.pug and pageValues', function() {
			expect(res.render.calledWith('passReset.pug', pageValues)).to.be.true;
		});
	});
	//endregion

	function stubDependencies() {
		user = {
			email: "someemail@someorganization.com"
		}

		csrfTokenFct = sinon.stub().returns(csrfTokenValue);

		requestOptions = {
			csrfToken: csrfTokenFct,
			params: {
				token: 'token'
			}
		};

		pageValues = {
			resetToken: requestOptions.params.token,
			passwordRegEx: utils.passwordRegEx,
			userEmail: user.email
		};

		sinon.stub(userManager, 'getUserByResetPassToken').callsFake((token, callback) => callback(null, user));
	}

	function restoreAllDependencies() {
		userManager.getUserByResetPassToken.restore();
	}

	// `userManager.getUserByResetPassToken`

	function itShouldCallUserManagerGetUserByResetPassToken() {
		it(`should call 'userManager.getUserByResetPassToken'`, () => {
			expect(userManager.getUserByResetPassToken).to.have.been.called;
		});
		it(`should call 'userManager.getUserByResetPassToken' with 2 arguments`, () => {
			expect(userManager.getUserByResetPassToken.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'userManager.getUserByResetPassToken' with matching type arguments`, () => {
			expect(userManager.getUserByResetPassToken).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `res.redirect` assert functions

	function itShouldCallResRedirectOnce() {
		it('should call `res.redirect` once', () => {
			expect(res.redirect).to.have.been.calledOnce;
		});
	}

	function itShouldCallResRedirectWithLoginRegister() {
		it('should call `res.redirect` with `/loginRegister`', () => {
			expect(res.redirect).to.have.been.calledWith('/loginRegister');
		});
	}

	function itShouldCallReqFlashWithError(message) {
		it(`should call 'req.flash' once`, () => {
			expect(req.flash).to.have.been.calledOnce;
		});
		it(`should call 'req.flash' with 'error' as first param`, () => {
			expect(req.flash.getCall(0).args[0]).to.deep.equal('error');
		});
		it(`should call 'req.flash' with a generic localized message as second param`, () => {
			expect(req.flash.getCall(0).args[1]).to.deep.equal(message);
		});
	}
});
