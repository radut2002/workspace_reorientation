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
const errorCodes = require('../../../../lib/errorCodes');
const sectorManager = require('../../../../lib/sectorManager');
const placeManager = require('../../../../lib/placeManager');
const auditEventManager = require('../../../../lib/auditEventManager');
const sut = require('../../../../routes/sectors').updateSector;

describe(`routes/sectors.js .updateSector()`, () => {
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
	let sectorId, sector, requestOptions, rootPlaceId, getPlaceByIdRes, getPlacesByIdRes, payload, responseOptions;

	describe(`user authority check`, () => {
		describe(`when 'placeManager.getRootPlaceId' raises an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				placeManager.getRootPlaceId.callsFake((placeId, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);


			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itShouldNotInvokePlaceManagerGetPlaceByIdCorreclty();

			// `placeManager.getPlacesById`
			itShouldNotInvokePlaceManagerGetPlacesByIdCorreclty();

			// `logger.log`
			itLogsTheErrorMessage();

			// `res.send`
			itShouldCallResSendWithError();

			// `res.status`
			itShouldCalResStatusWith(500);
		});

		describe(`when 'placeManager.getPlaceById' raises an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				placeManager.getPlaceById.callsFake((placeId, select, i18n, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);


			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itShouldNotInvokePlaceManagerGetPlacesByIdCorreclty();

			// `logger.log`
			itLogsTheErrorMessage();

			// `res.send`
			itShouldCallResSendWithError();

			// `res.status`
			itShouldCalResStatusWith(500);

		});

		describe(`when 'placeManager.getPlacesById' raises an error`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('some random error');
				placeManager.getPlacesById.callsFake((placeIds, select, sort, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);


			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// `logger.log`
			itLogsTheErrorMessage();

			// `res.send`
			itShouldCallResSendWithError();

			// `res.status`
			itShouldCalResStatusWith(500);
		});
	});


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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

				// `placeManager.getRootPlaceId`
				itInvokesPlaceManagerGetRootPlaceIdCorrectly();

				// `placeManager.getPlaceById`
				itInvokesPlaceManagerGetPlaceByIdCorrectly();

				// `placeManager.getPlacesById`
				itInvokesPlaceManagerGetPlacesByIdCorrectly();

				// 'sectorManager.updateSector'
				itShouldNotCallSectorManagerUpdateSector();

				// 'auditEventManager.createAuditEvent'
				itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);
			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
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

			// `placeManager.getRootPlaceId`
			itInvokesPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlaceById`
			itInvokesPlaceManagerGetPlaceByIdCorrectly();

			// `placeManager.getPlacesById`
			itInvokesPlaceManagerGetPlacesByIdCorrectly();

			// 'sectorManager.updateSector'
			itShouldNotCallSectorManagerUpdateSector();

			// 'auditEventManager.createAuditEvent'
			itShouldNotCallAuditEventManagerCreateAuditEvent(2);

			// 'res'
			itShouldCalResStatusWith(400);
			itShouldLogWithReorError('language.fr.description', errorCodes.InvalidParameter);
		});
	});

	describe(`when 'sectorManager.updateSector' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body = payload;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error(`some 'sectorManager.updateSector' error`);

			sectorManager.updateSector.callsFake((fakeSectorId, payload, i18n, callback) => callback(error, null));
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itInvokesPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlaceById`
		itInvokesPlaceManagerGetPlaceByIdCorrectly();

		// `placeManager.getPlacesById`
		itInvokesPlaceManagerGetPlacesByIdCorrectly();

		// 'sectorManager.updateSector'
		itShouldCallSectorManagerUpdateSectorNormally();

		// 'auditEventManager.createAuditEvent'
		itShouldNotCallAuditEventManagerCreateAuditEvent();

		// 'res'
		itShouldCalResStatusWith(500);
		itShouldLogError('[Sectors]');
	});

	describe(`when 'auditEventManager.createAuditEvent' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.body = payload;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			error = new Error(`some 'auditEventManager.createAuditEvent' error`);

			auditEventManager.createAuditEvent.callsFake((auditEvent, callback) => callback(error, null));
			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itInvokesPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlaceById`
		itInvokesPlaceManagerGetPlaceByIdCorrectly();

		// `placeManager.getPlacesById`
		itInvokesPlaceManagerGetPlacesByIdCorrectly();

		// 'sectorManager.updateSector'
		itShouldCallSectorManagerUpdateSectorNormally();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventNormally(1);

		// 'res'
		itShouldCalResStatusWith(500);
		itShouldLogError('[Sectors]');
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			req.body = payload;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itInvokesPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlaceById`
		itInvokesPlaceManagerGetPlaceByIdCorrectly();

		// `placeManager.getPlacesById`
		itInvokesPlaceManagerGetPlacesByIdCorrectly();

		// 'sectorManager.updateSector'
		itShouldCallSectorManagerUpdateSectorNormally();

		// 'auditEventManager.createAuditEvent'
		itShouldCallAuditEventManagerCreateAuditEventNormally(1);

		// `res.send`
		itLogsTheInfoMessageWith('[Sectors] Updated sector');

		// `res.status`
		itShouldCalResStatusWith(200);
	});

	function stubDependencies() {
		sectorId = '1';
        payload = {
			language: {
				"fr": {"name":"un nom", "description": "une description"},
				"en": {"name": "a name", "description": "a desc"}
			}
		}
		sector = {
			sectorId: sectorId,
			fr: {
				name: 'secteur 51',
				description: 'secteur 51'
			},
			en: {
				name: 'area 51',
				description: 'area 51'
			}
		}
		requestOptions = {
			params: { sectorId: sectorId },
			user: {
				lieuPratique: 'xx'
			}
		};
        responseOptions = {
			locals: {
				supportedLocales: [
					{ code: 'fr' }
				]
			}
		};
		rootPlaceId = '00';
		getPlaceByIdRes = { childPlaces: ['01'] };
		getPlacesByIdRes = [
			{
				sectorIds: [1 ,2 ,3]
			}
		];
		sinon.stub(placeManager, 'getRootPlaceId').callsFake((placeId, callback) => callback(null, rootPlaceId));
		sinon.stub(placeManager, 'getPlaceById').callsFake((placeId, select, i18n, callback) => callback(null, getPlaceByIdRes));
		sinon.stub(placeManager, 'getPlacesById').callsFake((placeIds, select, i18n, callback) => callback(null, getPlacesByIdRes));
		sinon.stub(sectorManager, 'getSectorById').callsFake((sectorId, select, i18n, callback) => callback(null, sector));

        sinon.stub(sectorManager, 'getNextSectorId').callsFake((callback) => callback(null, sectorId));
        sinon.stub(sectorManager, 'updateSector').callsFake((sectorId, payload, i18n, callback) => callback(null, req, res, next, sector));

        sinon.stub(auditEventManager, 'createAuditEvent').callsFake((reorAuditEvent, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		placeManager.getRootPlaceId.restore();
		placeManager.getPlaceById.restore();
		placeManager.getPlacesById.restore();
		sectorManager.getSectorById.restore();
        sectorManager.getNextSectorId.restore();
        sectorManager.updateSector.restore();
        auditEventManager.createAuditEvent.restore();
	}

    // 'sectorManager.updateSector'

	function itShouldCallSectorManagerUpdateSectorNormally(){
		it(`should call 'sectorManager.updateSector' once`, () => {
			expect(sectorManager.updateSector).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.updateSector' with 4 params`, () => {
			expect(sectorManager.updateSector.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'sectorManager.updateSector' with matching types params`, () => {
			expect(sectorManager.updateSector).to.have.been.calledWith(
                sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallSectorManagerUpdateSector() {
		it(`should not call 'sectorManager.updateSector'`, () => {
			expect(sectorManager.updateSector).to.have.not.been.called;
		});
	}

	// `placeManager.getRootPlaceId`
	function itInvokesPlaceManagerGetRootPlaceIdCorrectly() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 params`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getRootPlaceId' with matching types params`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `placeManager.getPlaceById`
	function itInvokesPlaceManagerGetPlaceByIdCorrectly() {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with matching types params`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotInvokePlaceManagerGetPlaceByIdCorreclty() {
		it(`should not call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.not.have.been.calledOnce;
		});
	}

	// `placeManager.getPlacesById`
	function itInvokesPlaceManagerGetPlacesByIdCorrectly() {
		it(`should call 'placeManager.getPlacesById' once`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesById' with 4 params`, () => {
			expect(placeManager.getPlacesById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlacesById' with matching types params`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotInvokePlaceManagerGetPlacesByIdCorreclty() {
		it(`should not call 'placeManager.getPlacesById' once`, () => {
			expect(placeManager.getPlacesById).to.not.have.been.calledOnce;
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
	function itLogsTheInfoMessageWith(message) {

		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with ${message}`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(message));
		});
	}

	function itLogsTheErrorMessage() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Sectors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Sectors]'));
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
		it(`should call 'logger.log' with the iID of the sector`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(sectorId.toString()));
		});
	}

	function itShouldLogWithReorError(code, message) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Sectors]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Sectors]'));
		});
		it(`should call 'logger.log' with an error code`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(code));
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(message));
		});
		it(`should call 'logger.log' with the iID of the sector`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(sectorId.toString()));
		});
	}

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

	// 'res.status'

	function itShouldCalResStatusWith(status) {
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	// 'res.send'

	function itShouldCallResSendWithError() {
		it(`should call 'res.send' with error message`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR')
			}));
		});
		it(`should call 'res.send' with error type`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			}));
		});
	}
});
