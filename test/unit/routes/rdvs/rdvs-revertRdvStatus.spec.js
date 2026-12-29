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
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const rdvManager = require('../../../../lib/rdvManager');
const RDV_STATUSES = require('../../../../lib/rdvManager').RDV_STATUSES;
const auditEventManager = require('../../../../lib/auditEventManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');

// System under test
const sut = require('../../../../routes/rdvs').revertRdvStatus;

describe('routes/rdvs.js .revertRdvStatus()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error, requestOptions, idPatient, userEmail, mockOldStatus, mockRevertedStatus;

	describe(`usually`, () => {
		describe(`when old status is '${RDV_STATUSES.ARRIVED}' and reverted status is '${RDV_STATUSES.TAKEN}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				mockOldStatus = RDV_STATUSES.ARRIVED;
				mockRevertedStatus = RDV_STATUSES.TAKEN;
				rdvManager.revertRdvStatus.callsFake((id, i18n, callback) => callback(null, mockOldStatus, mockRevertedStatus));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.revertRdvStatus`
			itShouldCallRdvManagerRevertRdvStatusNormally();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventNormally();

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');

			// `res.send`
			itShouldCallResSendNormally('_COMMON_RV_STATUS_ARRIVED_SHORT', '_COMMON_RV_STATUS_TAKEN_SHORT');

			// `res.status`
			itShouldNotCallResStatus();
		});

		describe(`when old status is '${RDV_STATUSES.LEFT}' and reverted status is '${RDV_STATUSES.REMOVED}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				mockOldStatus = RDV_STATUSES.LEFT;
				mockRevertedStatus = RDV_STATUSES.REMOVED;
				rdvManager.revertRdvStatus.callsFake((id, i18n, callback) => callback(null, mockOldStatus, mockRevertedStatus));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.revertRdvStatus`
			itShouldCallRdvManagerRevertRdvStatusNormally();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventNormally();

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');

			// `res.send`
			itShouldCallResSendNormally('_COMMON_RV_STATUS_LEFT_SHORT', '_COMMON_RV_STATUS_REMOVED_SHORT');

			// `res.status`
			itShouldNotCallResStatus();
		});

		describe(`when old status is '${RDV_STATUSES.RETURNED}' and reverted status is '${RDV_STATUSES.SEEN}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				mockOldStatus = RDV_STATUSES.RETURNED;
				mockRevertedStatus = RDV_STATUSES.SEEN;
				rdvManager.revertRdvStatus.callsFake((id, i18n, callback) => callback(null, mockOldStatus, mockRevertedStatus));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.revertRdvStatus`
			itShouldCallRdvManagerRevertRdvStatusNormally();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventNormally();

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');

			// `res.send`
			itShouldCallResSendNormally('_COMMON_RV_STATUS_RETURNED_SHORT', '_COMMON_RV_STATUS_SEEN_SHORT');

			// `res.status`
			itShouldNotCallResStatus();
		});

		describe(`when old status is '${RDV_STATUSES.CANCELED}' and reverted status is '${RDV_STATUSES.SEEN}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				mockOldStatus = RDV_STATUSES.CANCELED;
				mockRevertedStatus = RDV_STATUSES.SEEN;
				rdvManager.revertRdvStatus.callsFake((id, i18n, callback) => callback(null, mockOldStatus, mockRevertedStatus));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.revertRdvStatus`
			itShouldCallRdvManagerRevertRdvStatusNormally();

			// `auditEventManager.createAuditEvent`
			itShouldCallAuditEventManagerCreateAuditEventNormally();

			// `logger.log`
			itShouldCallLoggerLogWithoutError('info');

			// `res.send`
			itShouldCallResSendNormally('_COMMON_RV_STATUS_CANCELLED_SHORT', '_COMMON_RV_STATUS_SEEN_SHORT');

			// `res.status`
			itShouldNotCallResStatus();
		});
	});

	describe(`when payload is invalid`, () => {
		describe(`when 'body' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.body = null;

				// Expected error
				error = new ReorientationError(
					errorCodes.BadRequest,
					'Invalid request. The following field(s) is(are) missing: request body',
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__('_COMMON_MISSING_REQUEST_BODY')
					),
					400
				)

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.revertRdvStatus`
			itShouldNotCallRdvManagerRevertRdvStatus();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldCallLoggerLogWithError('error');

			// `res.send`
			itShouldCallResSendWithReorError();

			// `res.status`
			itShouldCallResStatusWith(400);
		});

		describe(`when 'idPatient' is missing from body`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				delete requestOptions.body.idPatient;

				// Expected error
				error = new ReorientationError(
					errorCodes.BadRequest,
					'Invalid request. The following field(s) is(are) missing: idPatient',
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__('_CONFIRMRDV_ERROR_LBL_REFERENCE')
					),
					400
				)

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `rdvManager.revertRdvStatus`
			itShouldNotCallRdvManagerRevertRdvStatus();

			// `auditEventManager.createAuditEvent`
			itShouldNotCallAuditEventManagerCreateAuditEvent();

			// `logger.log`
			itShouldCallLoggerLogWithError('error');

			// `res.send`
			itShouldCallResSendWithReorError();

			// `res.status`
			itShouldCallResStatusWith(400);
		});
	});

	describe(`when 'rdvManager.revertRdvStatus' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some random error');
			rdvManager.revertRdvStatus.callsFake((id, i18n, callback) => callback(error, null, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `rdvManager.revertRdvStatus`
		itShouldCallRdvManagerRevertRdvStatusNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError('error');

		// `res.send`
		itShouldCallResSendWithError();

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

		// `rdvManager.revertRdvStatus`
		itShouldCallRdvManagerRevertRdvStatusNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError('error');

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	function stubDependencies() {
		idPatient = '12345678';
		userEmail = 'abs.def@ghi.jkl';

		requestOptions = {
			params: { },
			body: { idPatient: idPatient },
			session: {
				user: {
					email: userEmail
				}
			},
			user: { }
		};

		mockOldStatus = RDV_STATUSES.ARRIVED;
		mockRevertedStatus = RDV_STATUSES.TAKEN;

		sinon.stub(rdvManager, 'revertRdvStatus').callsFake((id, i18n, callback) => callback(null, mockOldStatus, mockRevertedStatus));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((event, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		rdvManager.revertRdvStatus.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `rdvManager.revertRdvStatus`

	function itShouldNotCallRdvManagerRevertRdvStatus() {
		it(`should not call 'rdvManager.revertRdvStatus'`, () => {
			expect(rdvManager.revertRdvStatus).to.have.not.been.called;
		});
	}

	function itShouldCallRdvManagerRevertRdvStatusNormally() {
		it(`should call 'rdvManager.revertRdvStatus' once`, () => {
			expect(rdvManager.revertRdvStatus).to.have.been.calledOnce;
		});
		it(`should call 'rdvManager.revertRdvStatus' with 3 arguments`, () => {
			expect(rdvManager.revertRdvStatus.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'rdvManager.revertRdvStatus' with matching type arguments`, () => {
			expect(rdvManager.revertRdvStatus).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'rdvManager.revertRdvStatus' with the appointment's reference number`, () => {
			expect(rdvManager.revertRdvStatus.getCall(0).args[0]).to.deep.equal(idPatient);
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventNormally() {
		it(`should call 'auditEventManager.createAuditEvent' once`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledOnce;
		});
		it(`should call 'auditEventManager.createAuditEvent' with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'revert rdv status' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.RDV_STATUS_REVERTED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'rdv' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.RDV);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the appointment's reference number as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(idPatient);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'rdv status' and the reverted status as property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties');
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithoutError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[RDV]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
		it(`should call 'logger.log' with the old status`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(mockOldStatus));
		});
		it(`should call 'logger.log' with the new reverted status`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(mockRevertedStatus));
		});
		it(`should call 'logger.log' with the user's email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
		it(`should call 'logger.log' with the appointment's reference number`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idPatient));
		});
	}

	function itShouldCallLoggerLogWithError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[RDV]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

	function itShouldNotCallResSend() {
		it(`should not call 'res.send'`, () => {
			expect(res.send).to.have.not.been.called;
		});
	}

	function itShouldCallResSendNormally(oldStatusLabel, revertedStatusLabel) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
        });
		it(`should call 'res.send' with 'oldStatus' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('oldStatus')
                .which.exist;
		});
		it(`should call 'res.send' with 'revertedStatus' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('revertedStatus')
                .which.exist;
		});
    }

	function itShouldCallResSendWithError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with 'message' property`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message')
				.which.deep.equals(
					req.i18n.__('_INFO_UNKNOWN_ERROR')
				);
		});
		it(`should call 'res.send' with 'type' property`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type')
				.which.deep.equals(
					req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				);
		});
	}

	function itShouldCallResSendWithReorError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with 'message' property`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message')
				.which.deep.equals(error.localizedMessage);
		});
		it(`should call 'res.send' with 'type' property`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type')
				.which.deep.equals(
					req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				);
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it('should call \'res.status\' once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.have.not.been.called;
		});
	}
});
