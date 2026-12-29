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
const auditEventEnum = require('../../../../lib/auditEventEnum');
const auditEventManager = require('../../../../lib/auditEventManager');
const sectorManager = require('../../../../lib/sectorManager');
const placeManager = require('../../../../lib/placeManager');

// System under test
const sut = require('../../../../routes/places').updateSectorsClinicIdsOrder;

describe(`routes/places.js .updateSectorsClinicIdsOrder()`, () => {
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
	let requestOptions, updatedSectorOne, updatedSectorTwo, placeId, sectorsClinicIdsOrder, placeSectorIdsOrder;

	describe(`when 'sectorsClinicIdsOrder' and 'placeSectorIdsOrder' are missing`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete requestOptions.body.sectorsClinicIdsOrder;
			delete requestOptions.body.placeSectorIdsOrder;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldNotCallSectorManagerUpdateSectorClinicIdsOrder();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithReorError('sectorsClinicIdsOrder and placeSectorIdsOrder');

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError(errorCodes.InvalidParameter, '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'placeManager.updateBasicInfos' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.updateBasicInfos.callsFake((placeId, updates, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldNotCallSectorManagerUpdateSectorClinicIdsOrder();

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'sectorManager.updateSectorClinicIdsOrder' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			sectorManager.updateSectorClinicIdsOrder.onFirstCall().callsFake((sectorId, clinicIds, i18n, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldCallSectorManagerUpdateSectorClinicIdsOrderNormally(1);

		// `auditEventManager.createAuditEvent`
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'auditEventManager.createAuditEvent' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			auditEventManager.createAuditEvent.callsFake((reorAuditEvent, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldCallSectorManagerUpdateSectorClinicIdsOrderNormally(2);

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally(1);

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`usually with only placeSectorIdsOrder  update`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete requestOptions.body.sectorsClinicIdsOrder;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldNotCallSectorManagerUpdateSectorClinicIdsOrder();

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally(1);
		itShouldCallAuditEventManagerCreateAuditEventForPlaceNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally(1);
		itShouldCallLoggerLogWithPrefixNormally(0,'[Places]');

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`usually with only sectorsClinicIdsOrder update`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete requestOptions.body.placeSectorIdsOrder;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldCallSectorManagerUpdateSectorClinicIdsOrderNormally(2);

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally(2);
		itShouldCallAuditEventManagerCreateAuditEventForSectorNormally(0);

		// `logger.log`
		itShouldCallLoggerLogNormally(1);
		itShouldCallLoggerLogWithPrefixNormally(0,'[Sectors]');
		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`usually with placeSectorIdsOrder and sectorsClinicIdsOrder update`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

		// `sectorManager.updateSectorClinicIdsOrder`
		itShouldCallSectorManagerUpdateSectorClinicIdsOrderNormally(2);

		// `auditEventManager.createAuditEvent`
		itShouldCallAuditEventManagerCreateAuditEventNormally(3);
		itShouldCallAuditEventManagerCreateAuditEventForPlaceNormally();
		itShouldCallAuditEventManagerCreateAuditEventForSectorNormally(1);

		// `logger.log`
		itShouldCallLoggerLogNormally(2);
		itShouldCallLoggerLogWithPrefixNormally( 0,'[Places]');
		itShouldCallLoggerLogWithPrefixNormally(1,'[Sectors]');

		// `res.status`
		itShouldCallResStatusWith(204);

		// `res.send`
		itShouldCallResSendNormally();
	});

	function stubDependencies() {
		placeId = '11';
		placeSectorIdsOrder = ['1', '2'];
		sectorsClinicIdsOrder = {
			1: ['01', '02'],
			2: ['03', '04']
		};
		requestOptions = {
			params: { placeId: placeId },
			body: {
				placeSectorIdsOrder: JSON.stringify(placeSectorIdsOrder),
				sectorsClinicIdsOrder: JSON.stringify(sectorsClinicIdsOrder)
			}
		};

		updatedSectorOne = {
			sectorId: 1,
			clinicIds: ['01', '02']
		};

		updatedSectorTwo = {
			sectorId: 2,
			clinicIds: ['03', '04']
		};

		sinon.stub(sectorManager, 'updateSectorClinicIdsOrder');
		sectorManager.updateSectorClinicIdsOrder.onFirstCall().callsFake((sectorId, clinicId, i18n, callback) => callback(null, updatedSectorOne));
		sectorManager.updateSectorClinicIdsOrder.onSecondCall().callsFake((sectorId, clinicId, i18n, callback) => callback(null, updatedSectorTwo));
		sinon.stub(placeManager, 'updateBasicInfos').callsFake((placeId, updates, i18n, callback) => callback(null, {}));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		sectorManager.updateSectorClinicIdsOrder.restore();
		placeManager.updateBasicInfos.restore();
		auditEventManager.createAuditEvent.restore();
	}


	// `sectorManager.updateSectorClinicIdsOrder`

	function itShouldNotCallSectorManagerUpdateSectorClinicIdsOrder() {
		it(`should call 'sectorManager.updateSectorClinicIdsOrder'`, () => {
			expect(sectorManager.updateSectorClinicIdsOrder).to.have.not.been.called;
		});
	}

	function itShouldCallSectorManagerUpdateSectorClinicIdsOrderNormally(timesCalled) {
		it(`should call 'sectorManager.updateSectorClinicIdsOrder' ${timesCalled} time(s)`, () => {
			expect(sectorManager.updateSectorClinicIdsOrder.callCount).to.equal(timesCalled);
		});
		it(`should call 'sectorManager.updateSectorClinicIdsOrder' with 4 arguments`, () => {
			expect(sectorManager.updateSectorClinicIdsOrder.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'sectorManager.updateSectorClinicIdsOrder' with matching type arguments`, () => {
			expect(sectorManager.updateSectorClinicIdsOrder).to.have.been.calledWith(
				sinon.match.any,
				sinon.match.array,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `placeManager.updateBasicInfos`

	function itShouldNotCallPlaceManagerUpdateBasicInfos() {
		it(`should call 'placeManager.updateBasicInfos'`, () => {
			expect(placeManager.updateBasicInfos).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerUpdateBasicInfosNormally(timesCalled) {
		it(`should call 'placeManager.updateBasicInfos' ${timesCalled} time(s)`, () => {
			expect(placeManager.updateBasicInfos.callCount).to.equal(timesCalled);
		});
		it(`should call 'placeManager.updateBasicInfos' with 4 arguments`, () => {
			expect(placeManager.updateBasicInfos.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.updateBasicInfos' with matching type arguments`, () => {
			expect(placeManager.updateBasicInfos).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// `auditEventManager.createAuditEvent`

	function itShouldCallAuditEventManagerCreateAuditEventNormally(timesCalled) {
		it(`should call 'auditEventManager.createAuditEvent' ${timesCalled} times`, () => {
			expect(auditEventManager.createAuditEvent.callCount).to.equal(timesCalled);
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventForPlaceNormally() {
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'place sector ids reorder`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('actionType')
				.which.deep.equals(auditEventEnum.ACTION_TYPES.PLACE_SECTOR_IDS_REORDER);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'place' type`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('objectType')
				.which.deep.equals(auditEventEnum.OBJECT_TYPES.PLACE);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the placeId as reference`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('reference')
				.which.deep.equals(placeId);
		});
		it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 1 properties`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args[0])
				.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
		});
	}

	function itShouldCallAuditEventManagerCreateAuditEventForSectorNormally(placeAuditCalls) {
		const sectorIds = [{sectorId : 1}, {sectorId : 2}];
		sectorIds.forEach(function (sector, i) {
			describe('when sectorId is ' + sector.sectorId, function(){
				it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'sector clinic ids reorder' action`, () => {
					expect(auditEventManager.createAuditEvent.getCall(placeAuditCalls + i).args[0])
						.to.have.property('actionType')
						.which.deep.equals(auditEventEnum.ACTION_TYPES.SECTOR_CLINIC_IDS_REORDER);
				});
				it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 'sector' type`, () => {
					expect(auditEventManager.createAuditEvent.getCall(placeAuditCalls + i).args[0])
						.to.have.property('objectType')
						.which.deep.equals(auditEventEnum.OBJECT_TYPES.SECTOR);
				});
				it(`should call 'auditEventManager.createAuditEvent' with an audit event object having the sectorId as reference`, () => {
					expect(auditEventManager.createAuditEvent.getCall(placeAuditCalls + i).args[0])
						.to.have.property('reference')
						.which.equals(sector.sectorId);
				});
				it(`should call 'auditEventManager.createAuditEvent' with an audit event object having 1 property`, () => {
					expect(auditEventManager.createAuditEvent.getCall(placeAuditCalls + i).args[0])
						.to.have.property('properties').which.is.an('Array').of.lengthOf(1);
				});
			});
		})
	}

	// 'logger.log'

	function itShouldCallLoggerLogNormally(timesCalled) {
		it(`should call 'logger.log' ${timesCalled} time(s)`, () => {
			expect(logger.log.callCount).to.equal(timesCalled);
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
	}

	function itShouldCallLoggerLogWithPrefixNormally(nbr,toMatch) {
		it(`should call 'logger.log' with '${toMatch}' message prefix`, () => {
			expect(logger.log.getCall(nbr)).to.have.been.calledWith(sinon.match.string, sinon.match(toMatch));
		});
	}


	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Sectors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Sectors]'));
		});
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldCallLoggerLogWithReorError(msg) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Sectors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Sectors]'));
		});
		it(`should call 'logger.log' with message '${msg}'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(msg));
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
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

	function itShouldCallResSendWithReorError(code, type) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
		it(`should call 'res.send' with 'code'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('code').which.contains(code);
		});
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}
});
