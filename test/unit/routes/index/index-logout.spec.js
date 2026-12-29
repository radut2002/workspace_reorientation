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
const userManager = require('../../../../lib/userManager');
const sut = require('../../../../routes/index').logout;

describe('routes/index.js .logout()', function () {

	before('Hold logger', function () {
		loggerHelper.stub();
	});

	after('Restore logger', function () {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

    let req, res, next, error, requestOptions;

	describe('on a successfull request', function () {

		before(() => {
            loggerHelper.reset();

            stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
            next = sinon.spy();

			sut(req, res, next);
        });

        after(restoresAllStubs);

        itShouldInvokeUserManagerInvalidateSessionOnce();
        itShouldInvokeUserManagerInvalidateSessionWithGoodParams();
		itShouldResetSession();
        itShouldRedirectToLoginPage();
		itShouldCallFlashWithMessage('_INFO_LOGOUT_SUCCESS');
        itShouldNotCallLoggerLog();

    });

	describe('when `req.session.user` is null', function () {

		before(() => {
            loggerHelper.reset();

            stubDependencies();
            requestOptions.session.user = null;

			req = mockReq(requestOptions);
			res = mockRes();
            next = sinon.spy();

			sut(req, res, next);
        });

        after(restoresAllStubs);

		itShouldResetSession();
		itShouldCallFlashWithMessage('_INFO_LOGOUT_SUCCESS');
        itShouldRedirectToLoginPage();
        itShouldNotInvokeUserManagerInvalidateSession();
        itShouldNotCallLoggerLog();

    });

	describe('when `req.session.user.email` is null', function () {

		before(() => {
            loggerHelper.reset();

            stubDependencies();
            requestOptions.session.user.email = null;

			req = mockReq(requestOptions);
			res = mockRes();
            next = sinon.spy();

			sut(req, res, next);
        });

        after(restoresAllStubs);

		itShouldResetSession();
		itShouldCallFlashWithMessage('_INFO_LOGOUT_SUCCESS');
        itShouldRedirectToLoginPage();
        itShouldNotInvokeUserManagerInvalidateSession();
        itShouldNotCallLoggerLog();

    });

    describe('when `userManager.invalidateSession` returns an error', function () {

		before(() => {
            loggerHelper.reset();

            stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
            next = sinon.spy();

            error = new Error('some error');
            userManager.invalidateSession.callsFake((email, callback) => callback(error));

			sut(req, res, next);
        });

        after(restoresAllStubs);

        itShouldInvokeUserManagerInvalidateSessionOnce();
        itShouldInvokeUserManagerInvalidateSessionWithGoodParams();
        itShouldCallLoggerLogOnce();
        itShouldCallLoggerLogWithErrorLevel();
        itShouldLogTheError();
		itShouldResetSession();
		itShouldCallFlashWithMessage('_INFO_LOGOUT_SUCCESS');
        itShouldRedirectToLoginPage();

    });

    function stubDependencies() {
        requestOptions = {
            session: {
                user: {
                    email: 'user-email',
                    role: 'user-role',
                    lieuPratique: 'user-lieu-pratique',
                    sessionToken: 'user-session-token'
                },
                reset: sinon.stub()
            }
        };

        sinon.stub(userManager, 'invalidateSession')
            .callsFake((email, callback) => callback(null, {
                acknowledged: true, matchedCount: 1, modifiedCount: 1
            }));
    }

    function restoresAllStubs() {
        userManager.invalidateSession.restore();
    }

    function itShouldResetSession() {
        it('should reset the session', function () {
			expect(req.session.reset).to.have.been.called;
		});
    }

    function itShouldRedirectToLoginPage() {
        it('should redirect to the login page', function () {
			expect(res.redirect).to.have.been.calledWith('/loginRegister');
		});
    }

    function itShouldCallFlashWithMessage(key) {
        it('should set an appropriate flash message', function () {
			expect(req.flash).to.have.been.calledWith('info', sinon.match(req.i18n.__(key)));
		});
    }

    function itShouldInvokeUserManagerInvalidateSessionOnce() {
        it('should invoke `userManager.invalidateSession` once', function () {
			expect(userManager.invalidateSession).to.have.been.calledOnce;
		});
    }

    function itShouldInvokeUserManagerInvalidateSessionWithGoodParams() {
        it('should invoke `userManager.invalidateSession` with appropriate params', function () {
			expect(userManager.invalidateSession).to.have.been.calledWith(
				req.session.user.email,
				sinon.match.func
			);
		});
    }

    function itShouldNotInvokeUserManagerInvalidateSession() {
        it('should not invoke `userManager.invalidateSession`', () => {
            expect(userManager.invalidateSession).to.not.have.been.called;
        });
    }

    function itShouldCallLoggerLogOnce() {
        it('should call `logger.log` once', () => {
            expect(logger.log).to.have.been.calledOnce;
        });
    }

    function itShouldCallLoggerLogWithErrorLevel() {
        it('should call `logger.log` with `error` level', () => {
            expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
        });
    }

    function itShouldLogTheError() {
        it('should call `logger.log` with the error', () => {
            expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
        });
    }

    function itShouldNotCallLoggerLog() {
        it('should not invoke `logger.log`', () => {
            expect(logger.log).to.not.have.been.called;
        });
    }

});
