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
const placeTypes = require('../../../../lib/placeTypes');
const sectorManager = require('../../../../lib/sectorManager');
const placeManager = require('../../../../lib/placeManager');

// System under test
const sut = require('../../../../routes/places').getAddableClinics;

describe(`routes/places.js .getAddableClinics()`, () => {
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
	let requestOptions, hospitalSectorIds, getAllPlacesRes, placeId, sectorsWithClinicsRes, placeSectorIdsOrder;


	describe(`when 'placeManager.getAllPlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('random error');
			placeManager.getAllPlaces.callsFake((lieuPratique, inactive, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getAllPlaces`
		itShouldCallPlaceManagerGetAllPlacesNormally();

		// `sectorManager.getSectorsWithClinics`
		itShouldNotCallSectorManagerGetSectorsWithClincis();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'sectorManager.getSectorsWithClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('random error');
			sectorManager.getSectorsWithClinics.callsFake((sectorIds, isPandemicModeActivated, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getAllPlaces`
		itShouldCallPlaceManagerGetAllPlacesNormally();

		// `sectorManager.getSectorsWithClinics`
		itShouldCallSectorManagerGetSectorsWithClincisNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			req.reorPandemicMode = false;

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getAllPlaces`
		itShouldCallPlaceManagerGetAllPlacesNormally();

		// `sectorManager.getSectorsWithClinics`
		itShouldCallSectorManagerGetSectorsWithClincisNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldNotCallResStatus();

		// `res.send`
		itShouldCallResSendNormally();
	});

	function stubDependencies() {
		getAllPlacesRes = [
			{
				placeId: '11',
				placeType: placeTypes.clinic
			},
			{
				placeId: '21',
				placeType: placeTypes.clinic
			},
			{
				placeId: '31',
				placeType: placeTypes.clinic
			},
		];
		hospitalSectorIds = '02, 03';
		sectorsWithClinicsRes = [
			{
				clinics: ['11']
			},
			{
				clinics: ['21']
			},
			{
				clinics: ['11', '21']
			}
		];
		requestOptions = {
			params: { hospitalSectorIds: hospitalSectorIds },
			body: {},
			session: {
				user: {
					lieuPratique: '01'
				}
			}
		};

		sinon.stub(placeManager, 'getAllPlaces').callsFake((lieuPratique, inactive, callback) => callback(null, getAllPlacesRes));
		sinon.stub(sectorManager, 'getSectorsWithClinics').callsFake((sectorIds, isPandemicModeActivated, callback) => callback(null, sectorsWithClinicsRes));
	}

	function restoresAllStubs() {
		placeManager.getAllPlaces.restore();
		sectorManager.getSectorsWithClinics.restore();
	}


	// `placeManager.getAllPlaces`

	function itShouldCallPlaceManagerGetAllPlacesNormally() {
		it(`should call 'placeManager.getAllPlaces' once`, () => {
			expect(placeManager.getAllPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getAllPlaces' with 3 arguments`, () => {
			expect(placeManager.getAllPlaces.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.getAllPlaces' with matching argument type`, () => {
			expect(placeManager.getAllPlaces).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.bool,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getAllPlaces' with the user's lieuPratique as first arg`, () => {
			expect(placeManager.getAllPlaces.getCall(0).args[0]).to.equal('01');
		});
	}


	// `sectorManager.getSectorsWithClinics`

	function itShouldNotCallSectorManagerGetSectorsWithClincis() {
		it(`should not call 'sectorManager.getSectorsWithClinics'`, () => {
			expect(sectorManager.getSectorsWithClinics).to.have.not.been.called;
		});
	}

	function itShouldCallSectorManagerGetSectorsWithClincisNormally() {
		it(`should call 'sectorManager.getSectorsWithClinics' once`, () => {
			expect(sectorManager.getSectorsWithClinics).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.getSectorsWithClinics' with 3 arguments`, () => {
			expect(sectorManager.getSectorsWithClinics.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'sectorManager.getSectorsWithClinics' with matching args type`, () => {
			expect(sectorManager.getSectorsWithClinics).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}


	// 'logger.log'

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
		it(`should call 'logger.log' with user's lieuPratique`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('01'));
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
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

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.have.not.been.called;
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with an array`, () => {
			expect(res.send).to.have.been.calledWith(
				sinon.match.array
			);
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
