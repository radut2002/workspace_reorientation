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
const moment = require('moment');
const tzid = "America/New_York";
moment.tz.setDefault(tzid);

// System under test
const placeManager = require('../../../../lib/placeManager');
const auditEventEnum = require('../../../../lib/auditEventEnum');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/places').deletePendingPlace;

describe('routes/places.js .deletePendingPlace()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let req, res, next, error;
	let requestOptions, idClinic, userLieuPratique, pendingPlaceRes, parentsPlacesRes;

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			//auditEventManager.createAuditEvent.onCall(1).callsFake((punctuals, callback) => callback(null, {}));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `placeManager.deletePendingPlaceById`
		itShouldCallPlaceManagerDeletePendingPlaceByIdNormally();

		// `placeManager.removeChildrenFromParents`
		itShouldCallPlaceManagerRemoveChildrenFromParentsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventOnFirstCallNormally();
		itShouldCallAuditEventManagerCreateAuditEventOnCallNbrNormally(0);
		itShouldCallAuditEventManagerCreateAuditEventOnSecondCallNormally();
		itShouldCallAuditEventManagerCreateAuditEventOnCallNbrNormally(1);
		itShouldCallAuditEventManagerCreateAuditEventTwice();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`when 'placeManager.getPlacesAndDependents' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getPlacesAndDependents.callsFake((arg, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldNotCallPlaceManagerGetPendingPlaceById();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `placeManager.deletePendingPlaceById`
		itShouldNotCallPlaceManagerDeletePendingPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe(`when 'placeManager.getPendingPlaceById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getPendingPlaceById.callsFake((parentsPlacesId, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `placeManager.deletePendingPlaceById`
		itShouldNotCallPlaceManagerDeletePendingPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe(`when 'placeManager.getPlacesById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getPlacesById.callsFake((idClinic, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `placeManager.deletePendingPlaceById`
		itShouldNotCallPlaceManagerDeletePendingPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe(`when 'placeManager.deletePendingPlaceById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.deletePendingPlaceById.callsFake((idClinic, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `placeManager.deletePendingPlaceById`
		itShouldCallPlaceManagerDeletePendingPlaceByIdNormally();

		// `placeManager.removeChildrenFromParents`
		itShouldCallPlaceManagerRemoveChildrenFromParentsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe(`when 'placeManager.removeChildrenFromParents' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.removeChildrenFromParents.callsFake((idClinics, parentPlacesId, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `placeManager.deletePendingPlaceById`
		itShouldCallPlaceManagerDeletePendingPlaceByIdNormally();

		// `placeManager.removeChildrenFromParents`
		itShouldCallPlaceManagerRemoveChildrenFromParentsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe(`when the first 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			auditEventManager.createAuditEvent.callsFake((auditEvent, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `placeManager.deletePendingPlaceById`
		itShouldCallPlaceManagerDeletePendingPlaceByIdNormally();

		// `placeManager.removeChildrenFromParents`
		itShouldCallPlaceManagerRemoveChildrenFromParentsNormally();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventOnFirstCallNormally();
		itShouldCallAuditEventManagerCreateAuditEventOnCallNbrNormally(0);

		// `logger.log`
		itShouldCallLoggerLogInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();
	});

	describe(`when 'placeManager.getPlacesById' returns no parent places`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			parentsPlacesRes = [];
			placeManager.getPlacesById.callsFake((idClinic, select, sort, callback) => callback(null, parentsPlacesRes));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllDependencies);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `placeManager.getPendingPlaceById`
		itShouldCallPlaceManagerGetPendingPlaceByIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `placeManager.deletePendingPlaceById`
		itShouldNotCallPlaceManagerDeletePendingPlaceById();

		// `placeManager.removeChildrenFromParents`
		itShouldNotCallPlaceManagerRemoveChildrenFromParents();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogForReorError();

		// `res.status`
		itShouldCallResStatusWith(404);

		// `res.send`
		itShouldCallResSendWithReorError('_ERR_PARENT_PLACES_NOT_FOUND');
	});

	function stubDependencies() {
		idClinic = '00';
		userLieuPratique = 'bb';
		requestOptions = {
			params: {
				idClinic: idClinic
			},
			session: {
				user: {
					lieuPratique: userLieuPratique
				}
			},

		};
		pendingPlaceRes = { placeId: '100', parentPlaces: ['00'] };
		parentsPlacesRes = [
			{ placeId: '00', childPlaces: '00' }
		];

		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((idClinic, callback) => callback(null, [ '00', '100']));
		sinon.stub(placeManager, 'getPendingPlaceById').callsFake((parentsPlacesId, i18n, callback) => callback(null, pendingPlaceRes));
		sinon.stub(placeManager, 'getPlacesById').callsFake((idClinic, select, sort, callback) => callback(null, parentsPlacesRes));
		sinon.stub(placeManager, 'deletePendingPlaceById').callsFake((idClinic, i18n, callback) => callback(null, {}));
		sinon.stub(placeManager, 'removeChildrenFromParents').callsFake((idClinics, parentPlacesId, callback) => callback(null, {}));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((auditEvent, callback) => callback(null, {}));
	}

	function restoreAllDependencies() {
		placeManager.getPlacesAndDependents.restore();
		placeManager.getPendingPlaceById.restore();
		placeManager.getPlacesById.restore();
		placeManager.deletePendingPlaceById.restore();
		placeManager.removeChildrenFromParents.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.be.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params of good types`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 'lieuPratique'`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.deep.equal(userLieuPratique);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 'callback'`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `placeManager.getPendingPlaceById`

	function itShouldNotCallPlaceManagerGetPendingPlaceById() {
		it(`should not call 'placeManager.getPendingPlaceById'`, () => {
			expect(placeManager.getPendingPlaceById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPendingPlaceByIdNormally() {
		it(`should call 'placeManager.getPendingPlaceById' once`, () => {
			expect(placeManager.getPendingPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPendingPlaceById' with 3 params`, () => {
			expect(placeManager.getPendingPlaceById.getCall(0).args).to.be.lengthOf(3);
		});
		it(`should call 'placeManager.getPendingPlaceById' with 3 params of good types`, () => {
			expect(placeManager.getPendingPlaceById).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `placeManager.getPlacesById`

	function itShouldNotCallPlaceManagerGetPlacesById() {
		it(`should not call 'placeManager.getPlacesById'`, () => {
			expect(placeManager.getPlacesById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByIdNormally() {
		it(`should call 'placeManager.getPlacesById' once`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesById' with 4 arguments`, () => {
			expect(placeManager.getPlacesById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlacesById' with matching type arguments`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.any,
				sinon.match.func
			);
		});
	}


	// `placeManager.deletePendingPlaceById`

	function itShouldNotCallPlaceManagerDeletePendingPlaceById() {
		it(`should not call 'placeManager.deletePendingPlaceById'`, () => {
			expect(placeManager.deletePendingPlaceById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerDeletePendingPlaceByIdNormally() {
		it(`should call 'placeManager.deletePendingPlaceById' once`, () => {
			expect(placeManager.deletePendingPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.deletePendingPlaceById' with 3 params`, () => {
			expect(placeManager.deletePendingPlaceById.getCall(0).args).to.be.lengthOf(3);
		});
		it(`should call 'placeManager.deletePendingPlaceById' with 3 params of good types`, () => {
			expect(placeManager.deletePendingPlaceById).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `placeManager.removeChildrenFromParents`

	function itShouldNotCallPlaceManagerRemoveChildrenFromParents() {
		it(`should not call 'placeManager.removeChildrenFromParents'`, () => {
			expect(placeManager.removeChildrenFromParents).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerRemoveChildrenFromParentsNormally() {
		it(`should call 'placeManager.removeChildrenFromParents' once`, () => {
			expect(placeManager.removeChildrenFromParents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.removeChildrenFromParents' with 3 params`, () => {
			expect(placeManager.removeChildrenFromParents.getCall(0).args).to.be.lengthOf(3);
		});
		it(`should call 'placeManager.removeChildrenFromParents' with 3 params of good types`, () => {
			expect(placeManager.removeChildrenFromParents).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.array,
				sinon.match.func
			);
		});
	}


	// `auditEventManager.createAuditEvent`

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it('should not call `auditEventManager.createAuditEvent`', () => {
			expect(auditEventManager.createAuditEvent).to.not.have.been.called;
		});
	}
	function itShouldCallAuditEventManagerCreateAuditEventOnCallNbrNormally(callNbr) {
		it(`should call 'auditEventManager.createAuditEvent' on call nbr: ${callNbr}, with 2 arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNbr).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAudiEvent' on call nbr: ${callNbr}, with matching type arguments`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNbr)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'auditEventManager.createAuditEvent' on call nbr: ${callNbr}, with an audit event object having user`, () => {
			expect(auditEventManager.createAuditEvent.getCall(callNbr).args[0])
				.to.have.property('user')
				.which.deep.equals(requestOptions.session.user);
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventOnFirstCallNormally() {
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'delete planned hours' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PENDING_PLACE_DELETED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(idClinic);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 24 properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(24);
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventOnSecondCallNormally() {
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'delete planned hours' action`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PLACE_CHILD_REMOVED);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the idClinic as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('reference')
				.which.deep.equals(parentsPlacesRes[0]);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
			expect(auditEventManager.createAuditEvent.getCall(1).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});
	}


	function itShouldCallAuditEventManagerCreateAuditEventTwice() {
		it(`should call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledTwice;
		});
	}
	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('info');
		_itShouldCallLoggerLogWithClinicId();
		_itShouldCallLoggerLogWithPendingPlacesPrefix();
	}

	function itShouldCallLoggerLogForReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('warn');
		_itShouldCallLoggerLogWithClinicId();
		_itShouldCallLoggerLogWithPendingPlacesPrefix();
	}

	function itShouldCallLoggerLogInternalError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithClinicId();
		_itShouldCallLoggerLogWithErrorMessage();
		_itShouldCallLoggerLogWithPendingPlacesPrefix();
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call 'logger.log' with level ${ level }`, () => {
			expect(logger.log).to.have.been.calledWith(
				level,
				sinon.match.string
			);
		});
	}

	function _itShouldCallLoggerLogWithClinicId() {
		it(`should call 'logger.log' with the 'idClinic'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(idClinic)
			);
		});
	}

	function _itShouldCallLoggerLogWithPendingPlacesPrefix() {
		it(`should call 'logger.log' with the prefix '[Pending_Places]'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Pending_Places]')
			);
		});
	}

	function _itShouldCallLoggerLogWithErrorMessage() {
		it(`should call 'logger.log' with the 'error.message'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(error.message)
			);
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
	}

	function itShouldCallResSendWithReorError(localizedMsgKey) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithLocalizedMessageKey(localizedMsgKey);
	}

	function itShouldCallResSendWithInternalError() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithUnknownErrorMsg();
		_itShouldCallResSendWithToastrTypeError();
	}

	function _itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithLocalizedMessageKey(localizedMsgKey) {
		it(`should call \`res.send\` with message matching : ${  localizedMsgKey }`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(req.i18n.__(localizedMsgKey).replace('%s', idClinic));
		});
	}

	function _itShouldCallResSendWithUnknownErrorMsg() {
		it(`should call \`res.send\` with unknown error message`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.contains(req.i18n.__('_INFO_UNKNOWN_ERROR'));
		});
	}

	function _itShouldCallResSendWithToastrTypeError() {
		it(`should call \`res.send\` with toastr type error`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.contains(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}
});
