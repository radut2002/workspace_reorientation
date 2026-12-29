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
const roleTypes = require('../../../../lib/roles').roleTypes;
const userManager = require('../../../../lib/userManager');
const errorCodes = require('../../../../lib/errorCodes');
const auditEventManager = require('../../../../lib/auditEventManager');
const AuditEventEnums = require('../../../../lib/auditEventEnum');

// System under test
const sut = require('../../../../routes/index').saveUserLocation;

describe('routes/index.js .saveUserLocation()', () => {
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
	let requestOptions, placeId, email, user;

	describe(`usually`, () => {
		const rolesInput = [
			{
				role: roleTypes.ADMIN, expectedRoute: '/dashboard',
				role: roleTypes.GESTIONNAIREETABLISSEMENT, expectedRoute: '/dashboard',
				role: roleTypes.GESTIONNAIREINSTALLATION, expectedRoute: '/select/Init',
				role: roleTypes.GESTIONNAIRECLINIC, expectedRoute: '/schedule/Specific/01',
				role: roleTypes.AGENTCLINIC, expectedRoute: '/schedule/Specific/01',
				role: roleTypes.INFTRIAGE, expectedRoute: '/select/Init',
				role: roleTypes.TRIAGEREADONLY, expectedRoute: '/select/Init'
			}
		];
		rolesInput.forEach(roleInput => {
			describe(`for '${roleInput.role}' - no last connection`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					user.role = roleInput.role;
					userManager.setUserLastConnection.callsFake((email, placeId, i18n, callback) => callback(null, user));

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `userManager.getuserByEmailWithMultipleLocations`
				itShouldCallGetUserByEmailWithMultipleLocationsNormally();

				// `userManager.setUserLastConnection`
				itShouldCallUserManagerSetUserLastConnectionNormally();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `auditEventManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormally(false);

				// `res.status`
				itShouldNotCallResStatus();

				// `res.send`
				itShouldCallResSendWithRoute(roleInput.expectedRoute);
			});
			describe(`for '${roleInput.role}' - with last connection`, () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					user.role = roleInput.role;
					user.multipleLocations[0].lastConnection = 'some random date';
					userManager.setUserLastConnection.callsFake((email, placeId, i18n, callback) => callback(null, user));

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `userManager.getuserByEmailWithMultipleLocations`
				itShouldCallGetUserByEmailWithMultipleLocationsNormally();

				// `userManager.setUserLastConnection`
				itShouldCallUserManagerSetUserLastConnectionNormally();

				// `logger.log`
				itShouldCallLoggerLogNormally();

				// `auditEventManager.createAuditEvent`
				itShouldCallAuditEventManagerCreateAuditEventNormally(true);

				// `res.status`
				itShouldNotCallResStatus();

				// `res.send`
				itShouldCallResSendWithRoute(roleInput.expectedRoute);
			});
		});
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns an error `, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('Some `userManager.getUserByEmailWithMultipleLocations` error');

			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getuserByEmailWithMultipleLocations`
		itShouldCallGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.setUserLastConnection`
		itShouldNotCallUserManagerSetUserLastConnection();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'userManager.setUserLastConnection' returns an error `, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('Some `userManager.setUserLastConnection` error');

			userManager.setUserLastConnection.callsFake((email, placeId, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getuserByEmailWithMultipleLocations`
		itShouldCallGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.setUserLastConnection`
		itShouldCallUserManagerSetUserLastConnectionNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// // `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('Some `auditEventManager.createAuditEvent` error');

			auditEventManager.createAuditEvent.callsFake((event, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getuserByEmailWithMultipleLocations`
		itShouldCallGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.setUserLastConnection`
		itShouldCallUserManagerSetUserLastConnectionNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally(false);

		// // `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithErrorMessages('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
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

		// `userManager.getuserByEmailWithMultipleLocations`
		itShouldCallGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.setUserLastConnection`
		itShouldNotCallUserManagerSetUserLastConnection();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.NoSuchUser);

		// `res.status`
		itShouldCallResStatusWith(404);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.NoSuchUser);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns a user which doesn't have the requested place in it's multiple locations`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeId = '02';
			requestOptions.params.placeId = placeId;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getuserByEmailWithMultipleLocations`
		itShouldCallGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.setUserLastConnection`
		itShouldNotCallUserManagerSetUserLastConnection();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.NoSuchPlace);

		// `res.status`
		itShouldCallResStatusWith(404);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.NoSuchPlace);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns a user that has a 'false' status for the requested place`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			user.multipleLocations[0].status = false;
			userManager.setUserLastConnection.callsFake((email, placeId, i18n, callback) => callback(null, user));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `userManager.getuserByEmailWithMultipleLocations`
		itShouldCallGetUserByEmailWithMultipleLocationsNormally();

		// `userManager.setUserLastConnection`
		itShouldNotCallUserManagerSetUserLastConnection();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError(errorCodes.Forbidden);

		// `res.status`
		itShouldCallResStatusWith(403);

		// `res.send`
		itShouldCallResSendWithReorError('_INFO_TOAST_TYPE_ERROR', errorCodes.Forbidden);
	});

	function stubDependencies() {
		placeId = '01';
		email = 'a@b.d';
		requestOptions = {
			params: {
				placeId: placeId
			},
			session: {
				user: {
					email: email
				}
			},
			ip: '172.0.0.1'
		};

		user = {
			role: roleTypes.GESTIONNAIREINSTALLATION,
			email: email,
			lieuPratique: placeId,
			sessionToken: "asalnd",
			multipleLocations: [{
				placeId: "01",
				role: roleTypes.GESTIONNAIREINSTALLATION,
				status: true
			}]
		};

		sinon.stub(userManager, 'getUserByEmailWithMultipleLocations').callsFake((email, active, callback) => callback(null, user));
		sinon.stub(userManager, 'setUserLastConnection').callsFake((emailUser, placeId, i18n, callback) => callback(null, user));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((event, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		userManager.getUserByEmailWithMultipleLocations.restore();
		userManager.setUserLastConnection.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `userManager.getUserByEmailWithMultipleLocations`

	function itShouldCallGetUserByEmailWithMultipleLocationsNormally() {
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
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args[0]).to.equal(email);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with 'false' for the 'active' argument `, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args[1]).to.be.false;
		});
	}


	// `userManager.setUserLastConnection`

	function itShouldNotCallUserManagerSetUserLastConnection() {
		it(`should not call 'userManager.setUserLastConnection'`, () => {
			expect(userManager.setUserLastConnection).to.have.not.been.called;
		});
	}

	function itShouldCallUserManagerSetUserLastConnectionNormally() {
		it(`should call 'userManager.setUserLastConnection' once`, () => {
			expect(userManager.setUserLastConnection).to.have.been.calledOnce;
		});
		it(`should call 'userManager.setUserLastConnection' with 4 params`, () => {
			expect(userManager.setUserLastConnection.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'userManager.setUserLastConnection' with 'email'`, () => {
			expect(userManager.setUserLastConnection.getCall(0).args[0]).to.equal(email);
		});
		it(`should call 'userManager.setUserLastConnection' with 'placeId'`, () => {
			expect(userManager.setUserLastConnection.getCall(0).args[1]).to.equal(placeId);
		});
		it(`should call 'userManager.setUserLastConnection' with 'callback'`, () => {
			expect(userManager.setUserLastConnection.getCall(0).args[3]).to.be.a('Function');
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent' `, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventNormally(hasLastLocation) {
		it(`should call 'auditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.USER_LOCATION_UPDATED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.USER_LOCATION_UPDATED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.USER}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.USER);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the place id`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(placeId);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0]).to.have.property('properties');
		});
		const propertyTypes = ['role', 'lieuPratique'];
		if (hasLastLocation) {
			propertyTypes.push('lastConnection');
		}
		propertyTypes.forEach(prop => {
			it(`should call 'auditEventManager.createAuditEvent' with property type '${prop}'`, () => {
				const auditProperties = auditEventManager.createAuditEvent.getCall(0).args[0].properties;
				expect(auditProperties.some(p => p.propertyType === prop)).to.be.true;
			});
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithReorError(code, message) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with 'error.code'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(code));
		});
		it(`should call 'logger.log' with message that contains '${email}'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(email));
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
		it(`should call 'logger.log' with 'error.message'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
		it(`should call 'logger.log' with message that contains '${email}'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(email));
		});
	}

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
		it(`should call 'logger.log' with message that contains '${email}'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(email));
		});
	}


	// `res.send`

	function itShouldCallResSendWithRoute(route) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithRoute(route);
	}

	function itShouldCallResSendWithReorError(type, code) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithType(type);
		it(`should call 'res.send' with 'code'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('code').which.equals(code);
		});
	}

	function itShouldCallResSendWithErrorMessages(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function _itShouldCallResSendOnce() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithOneParam() {
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResSendWithRoute(route) {
		it(`should call 'res.send' with 'url'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('url').which.deep.equals(route);
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it(`should call 'res.send' with 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call 'res.status' with status ${status}`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.not.have.been.called;
		});
	}
});
