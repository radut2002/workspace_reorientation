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
const placeManager = require('../../../../lib/placeManager');
const userManager = require('../../../../lib/userManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');
const roleTypes = require('../../../../lib/roles').roleTypes;
const sut = require('../../../../routes/users').deactivateUser;

describe('routes/users.js .deactivateUser()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let user, updatedUser;
	let req, res, next, error;
	let userEmail, sendConfirmationEmail, userRole, userLieuPratique, requestOptions, placeId, places, auditEventResult;

	describe('when `placeManager.getPlacesAndDependents` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some placeManager.getPlacesAndDependents error');
			placeManager.getPlacesAndDependents.callsFake((lieuPratique, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		itShouldNotCallUserManagerDeactivateUser();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `userManager.deactivateUser` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some userManager.deactivateUser error');
			userManager.deactivateUser.callsFake((userEmail, placeId, places, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		itShouldCallUserManagerDeactivateUserNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `userManager.deactivateUser` returns an inactive user', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Expected error
			error = new Error('Deactivation of user has failed');
			error.code = 'userDeactivationFailure';

			userManager.deactivateUser.callsFake((userEmail, placeId, places, i18n, callback) => callback(null, false));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		itShouldCallUserManagerDeactivateUserNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithError('_ERR_USER_DEACTIVATION_FAILED', '_INFO_TOAST_TYPE_USER_STATUS');

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `auditEventManager.createAuditEvent` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `auditEventManager.createAuditEvent` error');
			auditEventManager.createAuditEvent.callsFake((reorAuditEvent, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		itShouldCallUserManagerDeactivateUserNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		itShouldCallUserManagerDeactivateUserNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectlyWithProperties(1);

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldCallResStatusWith(200);

	});

	describe('usually, when inactivating a multiLocationsUser item', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.placeId = '102';

			user.multipleLocations = [
				{placeId: '101', status: true, role: roleTypes.INFTRIAGE},
				{placeId: '102', status: true, role: roleTypes.INFSEARCH}
			];

			updatedUser = JSON.parse(JSON.stringify(user));
			updatedUser.multipleLocations[1].status = false;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		_itShouldCallUserManagerDeactivateUserOnce();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectlyWithProperties(2);

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldCallResStatusWith(200);

	});

	describe('usually, when inactivating a multiLocationsUser item matching last user connection', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body.placeId = '102';

			user.multipleLocations = [
				{placeId: '101', status: true, role: roleTypes.INFTRIAGE},
				{placeId: '102', status: true, role: roleTypes.INFSEARCH}
			];
			user.lieuPratique = '102';
			user.role = roleTypes.INFTRIAGE
			user.activated = true;

			updatedUser = JSON.parse(JSON.stringify(user));
			updatedUser.activated = true;
			updatedUser.role = roleTypes.INFTRIAGE;
			updatedUser.lieuPratique = '101';
			updatedUser.multipleLocations[1].status = false;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		_itShouldCallUserManagerDeactivateUserOnce();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectlyWithProperties(4);

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldCallResStatusWith(200);

	});

	describe('usually, when inactivating a multiLocationsUser should inactivate user', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			user.multipleLocations = [
				{placeId: '101', status: true, role: roleTypes.INFTRIAGE},
				{placeId: '102', status: false, role: roleTypes.INFSEARCH}
			];
			user.activated = true;

			updatedUser = JSON.parse(JSON.stringify(user));
			updatedUser.activated = false;
			updatedUser.multipleLocations[0].status = false;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `userManager.deactivateUser`
		_itShouldCallUserManagerDeactivateUserOnce();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventCorrectlyWithProperties(3);

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();

		// `res.status`
		itShouldCallResStatusWith(200);

	});

	function stubDependencies() {
		places = ['101', '102', '103', '104'];
		placeId = '102'
		userEmail = 'new.email@ne.com';
		sendConfirmationEmail = true;
		userRole = roleTypes.INFTRIAGE;
		userLieuPratique = '101';

		requestOptions = {
			params: { },
			body: {
				email: userEmail,
				placeId: placeId
			},
			session: {
				user: {
					lieuPratique: userLieuPratique,
					email: userEmail,
					role: userRole
				}
			}
		};

		user = {
			email: userEmail,
			deleted: false,
			activated: true,
			lieuPratique: userLieuPratique,
			role: userRole
		};
		updatedUser = JSON.parse(JSON.stringify(user));
		updatedUser.activated = false;

		auditEventResult = { n: 1, nModified: 1, ok: 1 };

		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((lieuPratique, callback) => callback(null, places));
		sinon.stub(userManager, 'deactivateUser').callsFake((userEmail, placeId, places, i18n, callback) => callback(null, user, updatedUser));
		sinon.stub(auditEventManager, 'createAuditEvent')
			.callsFake((reorAuditEvent, callback) => callback(null, auditEventResult));
	}

	function restoresAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		userManager.deactivateUser.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally() {
		_itShouldCallPlaceManagerGetPlacesAndDependentsOnce();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithTwoParams();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithSessionUserLieuPratique();
		_itShouldCallPlaceManagerGetPlacesAndDependentsWithCallback();
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsOnce() {
		it('should call `placeManager.getPlacesAndDependents` once', () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithTwoParams() {
		it('should call `placeManager.getPlacesAndDependents` with 2 params', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.be.lengthOf(2);
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithSessionUserLieuPratique() {
		it('should call `placeManager.getPlacesAndDependents` with `sessionUserLieuPratique`', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.equals(userLieuPratique);
		});
	}

	function _itShouldCallPlaceManagerGetPlacesAndDependentsWithCallback() {
		it('should call `placeManager.getPlacesAndDependents` with `callback`', () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `userManager.deactivateUser`

	function itShouldCallUserManagerDeactivateUserNormally() {
		_itShouldCallUserManagerDeactivateUserOnce();
		_itShouldCallUserManagerDeactivateUserWithFiveParams();
		_itShouldCallUserManagerDeactivateUserWithUserEmail();
		_itShouldCallUserManagerDeactivateUserWithPlaceId();
		_itShouldCallUserManagerDeactivateUserWithPlaces();
		_itShouldCallUserManagerDeactivateUserWithI18n();
		_itShouldCallUserManagerDeactivateUserWithCallback();
	}

	function itShouldNotCallUserManagerDeactivateUser() {
		it('should not call `userManager.deactivateUser`', () => {
			expect(userManager.deactivateUser).to.not.have.been.called;
		});
	}

	function _itShouldCallUserManagerDeactivateUserOnce() {
		it('should call `userManager.deactivateUser` once', () => {
			expect(userManager.deactivateUser).to.have.been.calledOnce;
		});
	}

	function _itShouldCallUserManagerDeactivateUserWithFiveParams() {
		it('should call `userManager.deactivateUser` with 5 params', () => {
			expect(userManager.deactivateUser.getCall(0).args).to.be.lengthOf(5);
		});
	}

	function _itShouldCallUserManagerDeactivateUserWithUserEmail() {
		it('should call `userManager.deactivateUser` with `userEmail`', () => {
			expect(userManager.deactivateUser.getCall(0).args[0]).to.equals(userEmail);
		});
	}
	function _itShouldCallUserManagerDeactivateUserWithPlaceId() {
		it('should call `userManager.deactivateUser` with `placeId`', () => {
			expect(userManager.deactivateUser.getCall(0).args[1]).to.equals(placeId);
		});
	}

	function _itShouldCallUserManagerDeactivateUserWithPlaces() {
		it('should call `userManager.deactivateUser` with `places`', () => {
			expect(userManager.deactivateUser.getCall(0).args[2]).to.equals(places);
		});
	}


	function _itShouldCallUserManagerDeactivateUserWithI18n() {
		it('should call `userManager.deactivateUser` with `i18n`', () => {
			expect(userManager.deactivateUser.getCall(0).args[3]).to.exist;
		});
	}

	function _itShouldCallUserManagerDeactivateUserWithCallback() {
		it('should call `userManager.deactivateUser` with `callback`', () => {
			expect(userManager.deactivateUser.getCall(0).args[4]).to.be.a('Function');
		});
	}

	// `auditEventManager.createAuditEvent`
	function itShouldCallAuditEventManagerCreateAuditEvent() {
		it('should call `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventCorrectlyWithProperties(nbrProperties) {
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
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'USER_DEACTIVATED' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.equals(auditEventEnum.ACTION_TYPES.USER_DEACTIVATED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'USER' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.equals(auditEventEnum.OBJECT_TYPES.USER);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the user's email as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.equals(userEmail);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having ${nbrProperties} properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(nbrProperties);
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it('should not call `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithUserMsgPrefix();
		_itShouldCallLoggerLogWithActivatedUserEmail();
		_itShouldCallLoggerLogWithSessionUserEmail();
		_itShouldCallLoggerLogWithSessionUserRole();
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithUserMsgPrefix();
		_itShouldCallLoggerLogWithActivatedUserEmail();
		_itShouldCallLoggerLogWithSessionUserEmail();
		_itShouldCallLoggerLogWithSessionUserRole();
		_itShouldCallLoggerLogWithTheErrorMessage();
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithUserMsgPrefix();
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

	function _itShouldCallLoggerLogWithUserMsgPrefix() {
		it('should call `logger.log` with `[USER]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
	}

	function _itShouldCallLoggerLogWithActivatedUserEmail() {
		it('should call `logger.log` with activated user\'s email', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
	}

	function _itShouldCallLoggerLogWithActivatedUserRole() {
		it('should call `logger.log` with activated user\'s role', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userRole));
		});
	}

	function _itShouldCallLoggerLogWithSessionUserEmail() {
		it('should call `logger.log` with session user\'s email', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
	}

	function _itShouldCallLoggerLogWithSessionUserRole() {
		it('should call `logger.log` with session user\'s role', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userRole));
		});
	}

	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithResponse();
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

	function _itShouldCallResSendWithResponse() {
		it('should call `res.send` with `response`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response').which.deep.equals('désactivé');
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it('should call `res.send` with `type`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}


	// `res.status`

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

});
