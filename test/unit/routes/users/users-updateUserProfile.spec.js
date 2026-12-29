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
const i18n = require('../../../translationHelper').i18n;
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const userManager = require('../../../../lib/userManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/users').updateUserProfil;

describe('routes/users.js .updateUserProfil()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const NAME_MAX_NB_CHAR = 64;
	let req, res, next, error;
	let userEmail, requestOptions, responseOptions, auditEventResult, updateUserResult;

	describe('when `userManager.updateUser` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some userManager.updateUser error');
			userManager.updateUser.callsFake((email, updates, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallUserManagerUpdateUserOnce();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError('error', '[User]');

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `auditEventManager.createAuditEvent` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some auditEventManager.createAuditEvent error');
			auditEventManager.createAuditEvent.callsFake((reorAuditEvent, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallUserManagerUpdateUserOnce();
		itShouldCallAuditEventManagerCreateAuditEventOnce();

		// `logger.log`
		itShouldCallLoggerLogWithError('error', '[User]');

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when user session is different from user profile returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.email = 'notTheSameEmail@org.com';
			// expected error
			const errorMessage = `[User] Updating user with email: ${ requestOptions.body.email } failed. Error: Forbidden access on requested user.`;
			error = new ReorientationError(errorCodes.BadRequest, errorMessage, undefined, 403);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorForbidden('_ERR_FORBIDDEN', '_INFO_TOAST_TYPE_ERROR');
		itShouldCallResStatusWith(403);

	});

	describe('when email is missing returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.email;
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_EMAIL') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_EMAIL'));
		itShouldCallResStatusWith(400);
	});

	describe('when email is empty returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.email = '';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_EMAIL') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_EMAIL'));
		itShouldCallResStatusWith(400);
	});

	describe('when email is invalid returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.email = 'not a valid email';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_EMAIL_VALIDATION') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_EMAIL_VALIDATION'));
		itShouldCallResStatusWith(400);
	});

	describe('when nom is missing returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.nom;
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_LAST_NAME') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_LAST_NAME'));
		itShouldCallResStatusWith(400);
	});

	describe('when nom is empty returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.nom = '';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_LAST_NAME') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_LAST_NAME'));
		itShouldCallResStatusWith(400);
	});

	describe('when nom is longer than 64 characters returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.nom = 'The quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dog' ;
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_LAST_NAME_TOO_LONG', NAME_MAX_NB_CHAR) }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_LAST_NAME_TOO_LONG', NAME_MAX_NB_CHAR));
		itShouldCallResStatusWith(400);
	});

	describe('when nom is set to an url returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.nom = 'www.something.com';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_LAST_NAME_CHAR_ONLY') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_LAST_NAME_CHAR_ONLY'));
		itShouldCallResStatusWith(400);
	});

	describe('when prenom is missing returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.prenom;
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_FIRST_NAME') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_FIRST_NAME'));
		itShouldCallResStatusWith(400);
	});

	describe('when prenom is empty returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.prenom = '';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_FIRST_NAME') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_FIRST_NAME'));
		itShouldCallResStatusWith(400);
	});

	describe('when prenom is longer than 64 characters returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.prenom = 'The quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dogThe quick brown fox jumps over the lazy dog';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_FIRST_NAME_TOO_LONG', NAME_MAX_NB_CHAR) }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_FIRST_NAME_TOO_LONG', NAME_MAX_NB_CHAR));
		itShouldCallResStatusWith(400);
	});

	describe('when prenom is set to an url returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.prenom = 'www.something.com';
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_FIRST_NAME_CHAR_ONLY') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_FIRST_NAME_CHAR_ONLY'));
		itShouldCallResStatusWith(400);
	});

	describe('when telephone is incomplete returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.telephone = '(450) 123' ;
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_PHONE') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_PHONE'));
		itShouldCallResStatusWith(400);
	});

	describe('when extension contains other char than numbers returns an Reorientation error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.extension = 'po123' ;
			// expected error
			const errorMessage = `Invalid request. The following field(s) is(are) missing: ${ i18n.__('_AUTH_EXTENSION_LABEL') }`;
			error = new ReorientationError(errorCodes.InvalidParameter, errorMessage, undefined, 400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldNotCallUserManagerUpdateUser();
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		itShouldCallLoggerLogWithReorError('error', '[User]');
		itShouldCallResSendWithReorErrorComplex('_ERR_INVALID_REQUEST_FIELDS', '_INFO_TOAST_TYPE_ERROR', 1, i18n.__('_AUTH_EXTENSION_LABEL'));
		itShouldCallResStatusWith(400);
	});

	describe(`usually, when updating displayMode`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.nom;
			delete requestOptions.body.prenom;
			delete requestOptions.body.telephone;
			delete requestOptions.body.extension;
			requestOptions.body.displayMode = 'extended' ;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallUserManagerUpdateUserOnce();
		itShouldCallAuditEventManagerCreateAuditEventOnce();

		itShouldCallLoggerLogNormally('info','[User]')
		itShouldCallResSendNormally();
		itShouldCallResStatusWith(204);
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itShouldCallUserManagerUpdateUserOnce();
		itShouldCallAuditEventManagerCreateAuditEventOnce();

		itShouldCallLoggerLogNormally('info','[User]')
		itShouldCallResSendNormally();
		itShouldCallResStatusWith(204);
	});

	function stubDependencies() {
		userEmail = 'some.email@org.com';

		requestOptions = {
			params: { },
			body: {
				email: userEmail,
				nom: 'some last name',
				prenom: 'some first name',
				telephone: '(514) 123-4567',
				extension: '12345'
			},
			session: {
				user: {
					email: userEmail,
				}
			}
		}
		responseOptions = {
			locals: {
				reorInstance: 'NA'
			}
		}
		updateUserResult = { n: 1, nModified: 1, ok: 1 };
		auditEventResult = { n: 1, nModified: 1, ok: 1 };

		sinon.stub(userManager, 'updateUser')
			.callsFake((email, updates, i18n, callback) => callback(null, updateUserResult));
		sinon.stub(auditEventManager, 'createAuditEvent')
			.callsFake((reorAuditEvent, callback) => callback(null, auditEventResult));
	}

	function restoresAllStubs() {
		userManager.updateUser.restore();
		auditEventManager.createAuditEvent.restore();
	}

	function itShouldCallUserManagerUpdateUserOnce() {
		it('should call `userManager.updateUser` once', () => {
			expect(userManager.updateUser).to.have.been.calledOnce;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventOnce() {
		it('should call `auditEventManager.createAuditEvent` once', () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallUserManagerUpdateUser() {
		it('should not call `userManager.updateUser`', () => {
			expect(userManager.updateUser).to.not.have.been.called;
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it('should not call `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}

	function itShouldCallLoggerLogWithError(level, messagePrefix) {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel(level);
		_itShouldCallLoggerLogWithUserMsgPrefix(messagePrefix);
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function _itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call "logger.log" with an "${ level }" level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithUserMsgPrefix(messagePrefix) {
		it(`should call "logger.log" with "${ messagePrefix }" message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(messagePrefix));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldCallResSendWithError(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function _itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithOneParam() {
		it(`should call "res.send" with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it('should call `res.send` with `type`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(i18n.__(type));
		});
	}

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call "res.status" with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

	function itShouldCallLoggerLogNormally(level,messagePrefix) {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel(level);
		_itShouldCallLoggerLogWithUserMsgPrefix(messagePrefix);
	}

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithEmpty();
	}

	function _itShouldCallResSendWithEmpty() {
		it(`should call 'res.send' with empty response`, () => {
			expect(res.send.getCall(0).args[0]).to.be.empty;
		});
	}

	function itShouldCallLoggerLogWithReorError(level, messagePrefix) {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel(level);
		_itShouldCallLoggerLogWithUserMsgPrefix(messagePrefix);
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function itShouldCallResSendWithReorErrorForbidden(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithReorMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function itShouldCallResSendWithReorErrorComplex(msg, type, n, extra) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithReorComplexMessage(msg, n, extra);
		_itShouldCallResSendWithType(type);
	}

	function _itShouldCallResSendWithReorMessage(msg) {
		it(`should call 'res.send' with REOR 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithReorComplexMessage(msg, n, extra) {
		it(`should call 'res.send' with REOR 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(i18n.__n(msg, n, extra));
		});
	}
});

