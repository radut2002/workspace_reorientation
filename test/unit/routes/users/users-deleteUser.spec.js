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
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const userManager = require('../../../../lib/userManager');
const placeManager = require('../../../../lib/placeManager');
const AuditEventEnums = require('../../../../lib/auditEventEnum');
const auditEventManager = require('../../../../lib/auditEventManager');
const users = require('../../../../routes/users');

// System under test
const sut = users.deleteUser;

describe('routes/users.js .deleteUser', () => {
	let placeIds;
	let userToDelete, updatedUser, userEmail, userEmailToDelete;
	let req, res, next, requestOptions, auditEventResult;
	let error;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe(`when 'placeManager.getPlacesAndDependents' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getPlacesAndDependents.callsFake((
				placeId,
				callback
			) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependents();

		// `userManager.deleteUser`
		itShouldNotCallUserManagerDeleteUser();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `res.status`
		itShouldRespondWithStatus(500);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithErrorMsg('_INFO_UNKNOWN_ERROR');

		// `logger.log`
		itLogsTheErrorMessage();
	});

	describe(`when 'userManager.deleteUser' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			userManager.deleteUser.callsFake((
				email,
				places,
				i18n,
				callback
			) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependents();

		// `userManager.deleteUser`
		itShouldCallUserManagerDeleteUser();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `res.status`
		itShouldRespondWithStatus(500);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithErrorMsg('_INFO_UNKNOWN_ERROR');

		// `logger.log`
		itLogsTheErrorMessage();
	});

	describe(`when 'userManager.deleteUser' returns an ReorientationError NoSuchUser`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			// expected error
			error = new ReorientationError(
				errorCodes.NoSuchUser,
				'User could not be found.',
				null,
				404
			);
			userManager.deleteUser.callsFake((
				email,
				places,
				i18n,
				callback
			) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependents();

		// `userManager.deleteUser`
		itShouldCallUserManagerDeleteUser();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent()

		// `res.status`
		itShouldRespondWithStatus(404);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithReorientationErrorMsg(errorCodes.NoSuchUser, 'User could not be found.');

		// `logger.log`
		itLogsTheTargetEmail();
	});

	describe(`when 'userManager.deleteUser' returns an ReorientationError Forbidden`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			// expected error
			error = new ReorientationError(
				errorCodes.Forbidden,
				'User deletation is forbidden for the current user.',
				null,
				403
			);
			userManager.deleteUser.callsFake((
				email,
				places,
				i18n,
				callback
			) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependents();

		// `userManager.deleteUser`
		itShouldCallUserManagerDeleteUser();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `res.status`
		itShouldRespondWithStatus(403);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithReorientationErrorMsg(errorCodes.Forbidden, 'User deletation is forbidden for the current user.');

		// `logger.log`
		itLogsTheTargetEmail();
	});

	describe(`when 'auditEventManager.createAuditEvent' returns an error`, () => {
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

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependents();

		// `userManager.deleteUser`
		itShouldCallUserManagerDeleteUser();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEvent();

		// `res.status`
		itShouldRespondWithStatus(500);

		// `res.send`
		itShouldCallResSendOnce();
		itShouldCallResSendWithErrorMsg('_INFO_UNKNOWN_ERROR');

		// `logger.log`
		itLogsTheErrorMessage();
	});

	describe('usually', () => {
		describe(`for a user without multiple locations`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependents();

			// `userManager.deleteUser`
			itShouldCallUserManagerDeleteUser();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEvent();

			// `res.status`
			itShouldRespondWithStatus(200);

			// `res.send`
			itShouldRespondWithSuccess();

			// `logger.log`
			itLogsTheTargetEmail();
		});
		describe(`for a user with empty multiple locations`, () => {

		});
		describe(`for a user with multiple locations`, () => {

		});
	});

	function stubDependencies() {
		placeIds = ['101', '102', '103', '104'];
		userEmailToDelete = 'someuser@org.com'
		userToDelete = { email: userEmailToDelete };
		updatedUser = { email: userEmailToDelete };
		userEmail = 'theCurrentUser@testing.com';
		requestOptions = {
			body: {
				email: userEmailToDelete
			},
			session: { user: { email: userEmail, lieuPratique : '101'} }
		};
		auditEventResult = { n: 1, nModified: 1, ok: 1 };

		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((placeId, callback) => callback(null, placeIds));
		sinon.stub(userManager, 'deleteUser').callsFake((email, places, i18n, callback) => callback(null, userToDelete, updatedUser));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, auditEventResult));
	}

	function restoreAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		userManager.deleteUser.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependents() {
		it(`should call 'placeManager.getPlacesAndDependents'`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.called;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 arguments`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with matching type arguments`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `userManager.deleteUser`

	function itShouldCallUserManagerDeleteUser() {
		it(`should call 'userManager.deleteUser' once`, () => {
			expect(userManager.deleteUser).to.have.been.calledOnce;
		});
		it(`should call 'userManager.deleteUser' with 4 arguments`, () => {
			expect(userManager.deleteUser.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'userManager.deleteUser' with matching type arguments`, () => {
			expect(userManager.deleteUser).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.array,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'userManager.deleteUser' with the user's email to delete`, () => {
			expect(userManager.deleteUser.getCall(0).args[0]).to.equal(userEmailToDelete);
		});
	}

	function itShouldNotCallUserManagerDeleteUser() {
		it(`should not call 'userManager.deleteUser'`, () => {
			expect(userManager.deleteUser).to.not.have.been.called;
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldCallAuditEventManagerCreateAuditEvent() {
		it(`should call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.ACTION_TYPES.USER_DELETED}' as action type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(AuditEventEnums.ACTION_TYPES.USER_DELETED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having '${AuditEventEnums.OBJECT_TYPES.USER}' as object type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(AuditEventEnums.OBJECT_TYPES.USER);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having the user's email to delete`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(userEmailToDelete);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event having properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0]).to.have.property('properties');
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}


	// `res.status`

	function itShouldRespondWithStatus(status) {
		it(`should respond with a '${status}' status`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendOnce() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function itShouldCallResSendWithErrorMsg(key) {
		it(`responds with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itShouldCallResSendWithReorientationErrorMsg(code, message) {
		it(`should call 'res.send' with an error message`, () => {
			expect(res.send).to.have.been.calledWith({
				code: code,
				message: message,
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		});
	}

	function itShouldRespondWithSuccess() {
		it('should respond with "success"', () => {
			expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
		});
	}

	// `logger.log`

	function itLogsTheErrorMessage() {
		it(`logs the error message (level=error)`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match(error.message));
		});
	}

	function itLogsTheTargetEmail() {
		it(`logs the target user email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userToDelete.email));
		});
	}
});
