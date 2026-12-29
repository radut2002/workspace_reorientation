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
const userManager = require('../../../../lib/userManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');
const errorCodes = require('../../../../lib/errorCodes');
const CHANGE_LOCATION_TYPE = require('../../../../lib/locationChangeType');
const roleTypes = require('../../../../lib/roles').roleTypes;

// System under test
const sut = require('../../../../routes/users').requestLocationChange;

describe('routes/users.js .requestLocationChange()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let user, bodyEmail, requestType, workPlace, userLieuPratique, userRole, requestOptions;

	describe(`usually`, () => {
		describe(`when requestType is '${CHANGE_LOCATION_TYPE.TRANSFER}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestType = CHANGE_LOCATION_TYPE.TRANSFER;
				requestOptions.body.requestType = requestType;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `userManager.getUserByEmailWithMultipleLocations`
			itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

			// `userManager.addUserMultipleLocation`
			itShouldCallUserManagerAddUserMultipleLocationNormallyTwice();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventCorrectly();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.send`
			itShouldCallResSendNormally();

			// `res.status`
			itShouldCallResStatusWith(204);
		});

		describe(`when requestType is '${CHANGE_LOCATION_TYPE.ADD}' with user having no multiple locations`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestType = CHANGE_LOCATION_TYPE.ADD;
				requestOptions.body.requestType = requestType;

				delete user.multipleLocations;
				userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, user));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `userManager.getUserByEmailWithMultipleLocations`
			itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

			// `userManager.addUserMultipleLocation`
			itShouldCallUserManagerAddUserMultipleLocationNormallyTwice();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventCorrectly();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.send`
			itShouldCallResSendNormally();

			// `res.status`
			itShouldCallResStatusWith(204);
		});

		describe(`when requestType is '${CHANGE_LOCATION_TYPE.ADD}' with user having empty multiple locations`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestType = CHANGE_LOCATION_TYPE.ADD;
				requestOptions.body.requestType = requestType;
				user.multipleLocations = [];
				userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, user));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `userManager.getUserByEmailWithMultipleLocations`
			itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

			// `userManager.addUserMultipleLocation`
			itShouldCallUserManagerAddUserMultipleLocationNormallyTwice();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventCorrectly();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.send`
			itShouldCallResSendNormally();

			// `res.status`
			itShouldCallResStatusWith(204);
		});

		describe(`when requestType is '${CHANGE_LOCATION_TYPE.ADD}' with user having multiple locations`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestType = CHANGE_LOCATION_TYPE.ADD;
				requestOptions.body.requestType = requestType;
				user.multipleLocations = [{}, {}];
				userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, user));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `userManager.getUserByEmailWithMultipleLocations`
			itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

			// `userManager.addUserMultipleLocation`
			itShouldCallUserManagerAddUserMultipleLocationNormallyOnce();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventCorrectly();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.send`
			itShouldCallResSendNormally();

			// `res.status`
			itShouldCallResStatusWith(204);
		});
	});

	describe(`when the body email doesn't fit the session user email`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.session.user.email = 'some@email.com';

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldNotCallUserManagerGetUserByEmailWithMultipleLocations();

		// `userManager.addUserMultipleLocation`
		itShouldNotCallUserManagerAddUserMultipleLocation();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.Forbidden);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.Forbidden);

		// `res.status`
		itShouldCallResStatusWith(403);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns no user`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.addUserMultipleLocation`
		itShouldNotCallUserManagerAddUserMultipleLocation();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.NoSuchUser);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.NoSuchUser);

		// `res.status`
		itShouldCallResStatusWith(404);
	});

	const possibleRequestTypeErrors = [
		{
			description: `when the 'requestType' is other than accepted value`,
			requestTypeValue: 'some random string',
			errorI18nLabel: '_PROFILE_ACCOUNT_CHANGE_LOCATION_REQUEST_MENU_WRONG_VALUE'
		},
		{
			description: `when the 'requestType' is null`,
			requestTypeValue: null,
			errorI18nLabel: '_PROFILE_ACCOUNT_CHANGE_LOCATION_REQUEST_MENU'
		},
		{
			description: `when the 'requestType' is empty`,
			requestTypeValue: '',
			errorI18nLabel: '_PROFILE_ACCOUNT_CHANGE_LOCATION_REQUEST_MENU'
		},
	];
	possibleRequestTypeErrors.forEach(reqTypeError => {
		describe(reqTypeError.description, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestType = reqTypeError.requestTypeValue;
				requestOptions.body.requestType = requestType;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `userManager.getUserByEmailWithMultipleLocations`
			itShouldNotCallUserManagerGetUserByEmailWithMultipleLocations();

			// `userManager.addUserMultipleLocation`
			itShouldNotCallUserManagerAddUserMultipleLocation();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter);

			// `res.send`
			itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.InvalidParameter, i18n.__(reqTypeError.errorI18nLabel));

			// `res.status`
			itShouldCallResStatusWith(400);
		});
	});

	describe(`when 'workPlace' in the payload is null`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			workPlace = null;
			requestOptions.body.workPlace = workPlace;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldNotCallUserManagerGetUserByEmailWithMultipleLocations();

		// `userManager.addUserMultipleLocation`
		itShouldNotCallUserManagerAddUserMultipleLocation();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.InvalidParameter, i18n.__('_AUTH_PLACE_PLACEHOLDER'));

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when 'email' in the payload is empty`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			bodyEmail = null;
			requestOptions.body.email = bodyEmail;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldNotCallUserManagerGetUserByEmailWithMultipleLocations();

		// `userManager.addUserMultipleLocation`
		itShouldNotCallUserManagerAddUserMultipleLocation();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.InvalidParameter);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.InvalidParameter, i18n.__('_AUTH_EMAIL'));

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some random error');
			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.addUserMultipleLocation`
		itShouldNotCallUserManagerAddUserMultipleLocation();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'userManager.addUserMultipleLocation' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some random error');
			userManager.addUserMultipleLocation.callsFake((email, location, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.addUserMultipleLocation`
		itShouldCallUserManagerAddUserMultipleLocationNormallyOnce();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some random error');
			auditEventManager.createAuditEvent.callsFake((event, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getUserByEmailWithMultipleLocations`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.addUserMultipleLocation`
		itShouldCallUserManagerAddUserMultipleLocationNormallyTwice();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectly();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	function stubDependencies() {
		bodyEmail = 'a@b.c';
		userLieuPratique = '01';
		userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
		requestType = CHANGE_LOCATION_TYPE.ADD;
		workPlace = '05';

		requestOptions = {
			params: { },
			body: {
				email: bodyEmail,
				requestType: requestType,
				workPlace: workPlace
			},
			session: {
				user: {
					email: bodyEmail
				}
			}
		};

		user = {
			lieuPratique: userLieuPratique,
			role: userRole,
			multipleLocations: []
		};

		sinon.stub(userManager, 'getUserByEmailWithMultipleLocations').callsFake((email, active, callback) => callback(null, user));
		sinon.stub(userManager, 'addUserMultipleLocation').callsFake((email, location, i18n, callback) => callback(null, user));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		userManager.getUserByEmailWithMultipleLocations.restore();
		userManager.addUserMultipleLocation.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `userManager.getUserByEmailWithMultipleLocations`

	function itShouldNotCallUserManagerGetUserByEmailWithMultipleLocations() {
		it(`should not call 'userManager.getUserByEmailWithMultipleLocations'`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations).to.have.not.been.called;
		});
	}

	function itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally() {
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' once`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations).to.have.been.calledOnce;
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with 3 arguments`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with matching type arguments`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.bool,
				sinon.match.func
			);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with the session user's email`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args[0]).to.equal(bodyEmail);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with 'false' for the 'active' argument `, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args[1]).to.be.false;
		});
	}


	// `userManager.addUserMultipleLocation`

	function itShouldNotCallUserManagerAddUserMultipleLocation() {
		it(`should not call 'userManager.addUserMultipleLocation'`, () => {
			expect(userManager.addUserMultipleLocation).to.have.not.been.called;
		});
	}

	function itShouldCallUserManagerAddUserMultipleLocationNormallyOnce() {
		it(`should call 'userManager.addUserMultipleLocation' once`, () => {
			expect(userManager.addUserMultipleLocation).to.have.been.calledOnce;
		});
		it(`should call 'userManager.addUserMultipleLocation' with 4 arguments`, () => {
			expect(userManager.addUserMultipleLocation.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'userManager.addUserMultipleLocation' with matching type arguments`, () => {
			expect(userManager.addUserMultipleLocation).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldCallUserManagerAddUserMultipleLocationNormallyTwice() {
		it(`should call 'userManager.addUserMultipleLocation' twice`, () => {
			expect(userManager.addUserMultipleLocation).to.have.been.calledTwice;
		});
		it(`should call 'userManager.addUserMultipleLocation' with 4 arguments on first call`, () => {
			expect(userManager.addUserMultipleLocation.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'userManager.addUserMultipleLocation' with 4 arguments on second call`, () => {
			expect(userManager.addUserMultipleLocation.getCall(1).args).to.have.lengthOf(4);
		});
		it(`should call 'userManager.addUserMultipleLocation' with matching type arguments`, () => {
			expect(userManager.addUserMultipleLocation).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldCallAuditEventManagerCreateAuditEventCorrectly() {
		it(`should call 'auditEventManager.createAudiEvent' called once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAudiEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAudiEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('user')
				.which.equals(requestOptions.session.user);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having '${auditEventEnum.ACTION_TYPES.USER_LOCATION_ADDED}' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.equals(auditEventEnum.ACTION_TYPES.USER_LOCATION_ADDED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having '${auditEventEnum.OBJECT_TYPES.USER}' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.equals(auditEventEnum.OBJECT_TYPES.USER);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the user's email as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.equals(bodyEmail);
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the body email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(bodyEmail));
		});
		it(`should call 'logger.log' with the request type`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(requestType));
		});
		it(`should call 'logger.log' with the requested woprkplace ID`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(workPlace));
		});
	}

	function itShouldCallLoggerLogWithReorError(code) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		if (bodyEmail) {
			it(`should call 'logger.log' with the body email`, () => {
				expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(bodyEmail));
			});
		}
		it(`should call 'logger.log' with error code`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(code));
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function itShouldCallResSendWithError(msg, type) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
		it(`should call 'res.send' with 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}

	function itShouldCallResSendWithReorError(type, code, msg) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
		it(`should call 'res.send' with error code`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('code').which.equals(code);
		});
		if (msg) {
			it(`should call 'res.send' with message containing '${msg}'`, () => {
				expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(msg);
			});
		}
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with status ${status}`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}
});
