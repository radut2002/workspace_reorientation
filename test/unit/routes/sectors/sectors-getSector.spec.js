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
const sut = require('../../../../routes/sectors').getSector;

describe(`routes/sectors.js .getSector()`, () => {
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
	let sectorId, sector, requestOptions, rootPlaceId, getPlaceByIdRes, getPlacesByIdRes;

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

		// `sectorManager.getSectorById`
		itShouldNotInvokeSectorManagerGetSectorByIdCorrectly();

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

		// `sectorManager.getSectorById`
		itShouldNotInvokeSectorManagerGetSectorByIdCorrectly();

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

		// `sectorManager.getSectorById`
		itShouldNotInvokeSectorManagerGetSectorByIdCorrectly();

		// `logger.log`
		itLogsTheErrorMessage();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCalResStatusWith(500);
	});

	describe(`when 'sectorManager.getSectorById raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getSectorById error');
			sectorManager.getSectorById.callsFake((sectorId, select, i18n, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itInvokesPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlaceById`
		itInvokesPlaceManagerGetPlacesByIdCorrectly();

		// `placeManager.getPlacesById`
		itInvokesPlaceManagerGetPlacesByIdCorrectly();

		// `sectorManager.getSectorById`
		itInvokesSectorManagerGetSectorByIdCorrectly();

		// `logger.log`
		itLogsTheErrorMessage();

		// `res.send`
		itShouldCallResSendWithError();

		// `res.status`
		itShouldCalResStatusWith(500);
	});

	describe(`when 'placeManager.getPlacesById' raises an error. `, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			getPlacesByIdRes = [
				{
					sectorIds: [2, 3]
				}
			];
			placeManager.getPlacesById.callsFake((placesIds, select, i18n, callback) => callback(null, getPlacesByIdRes));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itInvokesPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlaceById`
		itInvokesPlaceManagerGetPlaceByIdCorrectly();

		// `placeManager.getPlacesById`
		itInvokesPlaceManagerGetPlacesByIdCorrectly();

		// `sectorManager.getSectorById`
		itShouldNotInvokeSectorManagerGetSectorByIdCorrectly();

		// `logger.log`
		itShouldLogReorError(errorCodes.Forbidden, 'Forbidden access on requested sector.');

		// `res.send`

		// `res.status`
		itShouldCalResStatusWith(403);
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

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

		// `sectorManager.getSectorById`
		itInvokesSectorManagerGetSectorByIdCorrectly();

		// `logger.log`
		itLogsTheInfoMessageWithTheSectorId();

		// `res.send`
		itShouldCallResWithResult();
	});

	function stubDependencies() {
		sectorId = 1;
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
	}

	function restoresAllStubs() {
		placeManager.getRootPlaceId.restore();
		placeManager.getPlaceById.restore();
		placeManager.getPlacesById.restore();
		sectorManager.getSectorById.restore();
	}


	// 'sectorManager.getSectorById'
	function itInvokesSectorManagerGetSectorByIdCorrectly() {
		it(`should call 'sectorManager.getSectorById' once`, () => {
			expect(sectorManager.getSectorById).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.getSectorById' with 4 params`, () => {
			expect(sectorManager.getSectorById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'sectorManager.getSectorById' with matching types params`, () => {
			expect(sectorManager.getSectorById).to.have.been.calledWith(
				sinon.match.number,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'sectorManager.getSectorById' with the specified sector ID`, () => {
			expect(sectorManager.getSectorById.getCall(0).args[0]).to.deep.equal(req.params.sectorId);
		});
	}

	function itShouldNotInvokeSectorManagerGetSectorByIdCorrectly() {
		it(`should not call 'sectorManager.getSectorById' once`, () => {
			expect(sectorManager.getSectorById).to.not.have.been.calledOnce;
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


	// 'logger.log'
	function itLogsTheInfoMessageWithTheSectorId() {

		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match.has(sectorId.toString()));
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

	function itShouldLogReorError(code, message) {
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

	function itShouldCallResWithResult () {
		it(`should call 'res.json' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}
});
