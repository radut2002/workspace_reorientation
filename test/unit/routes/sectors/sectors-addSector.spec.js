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
const sectorManager = require('../../../../lib/sectorManager');
const placeManager = require('../../../../lib/placeManager');
const auditEventManager = require('../../../../lib/auditEventManager');

// System under test
const sut = require('../../../../routes/sectors').addSector;

describe(`routes/sectors.js .addSector()`, () => {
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
	let placeId, payload, sectorId, createdSector, updatedPlace, requestOptions, responseOptions;

	describe(`payload validation`, () => {
		describe(`when the payload has something else than 'name' or 'description' as language fields`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { options: false }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('options', errorCodes.InvalidParameter);
		});

		describe(`when 'language.code.name' contains xss-like value`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: '<script>alert("hello")</script>', description: 'some_description' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.name', errorCodes.InvalidParameter);
		});

		describe(`when 'language.code.name' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { description: 'some_description' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.name', errorCodes.InvalidParameter);
		});
		describe(`when 'language.code.name' is null`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: null, description: 'some_description' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.name', errorCodes.InvalidParameter);
		});
		describe(`when 'language.code.name' is empty`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: '', description: 'some_description' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.name', errorCodes.InvalidParameter);
		});
		describe(`when 'language.code.name' has more thant 40 characters`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', description: 'some_description' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.name', errorCodes.InvalidParameter);
		});
		describe(`when 'language.code.description' is missing`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: 'some_name' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.description', errorCodes.InvalidParameter);
		});
		describe(`when 'language.code.description' is null`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: 'some_name', description: null }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.description', errorCodes.InvalidParameter);
		});

		describe(`when 'language.code.description' has xss-like value`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: 'some_name', description: '<script>alert("hello")</script>' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.description', errorCodes.InvalidParameter);
		});

		describe(`when 'language.code.description' is empty`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': { name: 'some_name', description: '' }
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.description', errorCodes.InvalidParameter);
		});
		describe(`when 'language.code.description' has more than 256 characters`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload = {
					language: {
						'fr': {
							name: 'some_name',
							description: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
						}
					}
				};
				requestOptions.body = payload;

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// 'sectorManager.getNextSectorId'
			itShouldNotCallSectorManagerGetNextSector();

			// 'sectorManager.addSector'
			itShouldNotCallSectorManagerAddSector();

			// 'placeManager.addSectorIds'
			itShouldNotCallPlaceManagerAddSectorIds();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itRespondsWithStatus(400);
			itShouldLogWithReorError('language.fr.description', errorCodes.InvalidParameter);
		});
	});

	describe(`when 'sectorManager.getNextSectorId' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error(`some 'sectorManager.getNextSectorId' error`);
			sectorManager.getNextSectorId.callsFake((callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'sectorManager.getNextSectorId'
		itShouldCallSectorManagerGetNextSectorIdNormally();

		// 'sectorManager.addSector'
		itShouldNotCallSectorManagerAddSector();

		// 'placeManager.addSectorIds'
		itShouldNotCallPlaceManagerAddSectorIds();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError('[Sectors]');
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'sectorManager.addSector' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error(`some 'sectorManager.addSector' error`);
			sectorManager.addSector.callsFake((payload, i18n, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'sectorManager.getNextSectorId'
		itShouldCallSectorManagerGetNextSectorIdNormally();

		// 'sectorManager.addSector'
		itShouldCallSectorManagerAddSectorNormally();

		// 'placeManager.addSectorIds'
		itShouldNotCallPlaceManagerAddSectorIds();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError('[Sectors]');
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'placeManager.addSectorIds' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error(`some 'placeManager.addSectorIds' error`);
			placeManager.addSectorIds.callsFake((placeId, sectorIds, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'sectorManager.getNextSectorId'
		itShouldCallSectorManagerGetNextSectorIdNormally();

		// 'sectorManager.addSector'
		itShouldCallSectorManagerAddSectorNormally();

		// 'placeManager.addSectorIds'
		itShouldCallPlaceManagerAddSectorIdsNormally();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// 'res'
		itShouldLogError('[Sectors]');
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'auditEventManager.createAuditEvent' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error(`some 'auditEventManager.createAuditEvent' error`);
			auditEventManager.createAuditEvent.callsFake((reorAuditEvent, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'sectorManager.getNextSectorId'
		itShouldCallSectorManagerGetNextSectorIdNormally();

		// 'sectorManager.addSector'
		itShouldCallSectorManagerAddSectorNormally();

		// 'placeManager.addSectorIds'
		itShouldCallPlaceManagerAddSectorIdsNormally();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventNormally(1);

		// 'res'
		itShouldLogError('[Sectors]');
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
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

		// 'sectorManager.getNextSectorId'
		itShouldCallSectorManagerGetNextSectorIdNormally();

		// 'sectorManager.addSector'
		itShouldCallSectorManagerAddSectorNormally();

		// 'placeManager.addSectorIds'
		itShouldCallPlaceManagerAddSectorIdsNormally();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventNormally(2);

		// 'res'
		itShouldCallResWithResult();
		itRespondsWithStatus(201);
		itShouldCallLoggerLogWithoutError('info');
	});

	function stubDependencies() {
		sectorId = 9;
		placeId = "99";
		payload = {
			language: {
				"fr": {"name":"un nom", "description": "une description"}
			}
		}
		createdSector = {
			sectorId: sectorId,
			language: payload.language,
			clinicIds: [],
			supportPandemic: false
		}
		updatedPlace = {
			placeId: placeId,
			sectorIds: [sectorId]
		}
		requestOptions = {
			params: { placeId: placeId },
			body: payload
		};
		responseOptions = {
			locals: {
				supportedLocales: [
					{ code: 'fr' }
				]
			}
		};

		sinon.stub(sectorManager, 'getNextSectorId').callsFake((callback) => callback(null, sectorId));
		sinon.stub(sectorManager, 'addSector').callsFake((payload, i18n, callback) => callback(null, createdSector));
		sinon.stub(placeManager, 'addSectorIds').callsFake((placeId, sectorIds, callback) => callback(null, updatedPlace));
		sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, {}));

	}

	function restoresAllStubs() {
		sectorManager.getNextSectorId.restore();
		sectorManager.addSector.restore();
		placeManager.addSectorIds.restore();
		auditEventManager.createAuditEvent.restore();
	}

	// 'sectorManager.getNextSectorId'

	function itShouldCallSectorManagerGetNextSectorIdNormally() {
		it(`should call 'sectorManager.getNextSectorId' once`, () => {
			expect(sectorManager.getNextSectorId).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.getNextSectorId' with 1 params`, () => {
			expect(sectorManager.getNextSectorId.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'sectorManager.getNextSectorId' with matching types params`, () => {
			expect(sectorManager.getNextSectorId).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	function itShouldNotCallSectorManagerGetNextSector() {
		it(`should not call 'sectorManager.getNextSectorId'`, () => {
			expect(sectorManager.getNextSectorId).to.have.not.been.called;
		});
	}

	// 'sectorManager.addSector'

	function itShouldCallSectorManagerAddSectorNormally(){
		it(`should call 'sectorManager.addSector' once`, () => {
			expect(sectorManager.addSector).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.addSector' with 3 params`, () => {
			expect(sectorManager.addSector.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'sectorManager.addSector' with matching types params`, () => {
			expect(sectorManager.addSector).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallSectorManagerAddSector() {
		it(`should not call 'sectorManager.addSector'`, () => {
			expect(sectorManager.addSector).to.have.not.been.called;
		});
	}

	// 'placeManager.addSectorIds'

	function itShouldCallPlaceManagerAddSectorIdsNormally(){
		it(`should call 'placeManager.addSectorIds' once`, () => {
			expect(placeManager.addSectorIds).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.addSectorIds' with 3 params`, () => {
			expect(placeManager.addSectorIds.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.addSectorIds' with matching types params`, () => {
			expect(placeManager.addSectorIds).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.number,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerAddSectorIds() {
		it(`should not call 'placeManager.addSectorIds'`, () => {
			expect(placeManager.addSectorIds).to.have.not.been.called;
		});
	}

	// 'auditEventManager.createAuditEvent'

	function itShouldCallAuditEventManagerCreateAuditEventNormally(timesCalled){

		it(`should call 'auditEventManager.createAuditEvent' ${timesCalled} times`, () => {
			expect(auditEventManager.createAuditEvent.callCount).to.equal(timesCalled);
		});

		it(`should call 'auditEventManager.createAuditEvent' with 2 params`, () => {
			expect(auditEventManager.createAuditEvent.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'auditEventManager.createAuditEvent' with matching types params`, () => {
			expect(auditEventManager.createAuditEvent).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallAuditEventManagerCreateAuditEvent() {
		it(`should not call 'auditEventManager.createAuditEvent'`, () => {
			expect(auditEventManager.createAuditEvent).to.have.not.been.called;
		});
	}

	// 'logger.log'

	function itShouldLogError(prefix) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '${prefix}' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(prefix));
		});
	}

	function itShouldLogWithReorError(key, code) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with invalid key '${key}'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(key));
		});
		it(`should call 'logger.log' with code '${code}'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(code));
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with 'Sectors' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Sectors'));
		});
	}

	function itShouldCallLoggerLogWithoutError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
	}

	// 'res'

	function itRespondsWithStatus(status) {
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itRespondsWithErrorMessage(key) {
		it(`should call 'res.send' with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itShouldCallResWithResult () {
		it(`should call 'res.json' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.json' with the result`, () => {
			expect(res.send).to.have.been.calledWith(createdSector);
		});
	}
});
