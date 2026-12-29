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
const sectorManager = require('../../../../lib/sectorManager');
const sut = require('../../../../routes/sectors').getSectorsWithClinics;

describe(`routes/sectors.js .getSectorsWithClinics()`, () => {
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
	let sectorIds, expectedSectorIds, sectors, requestOptions;

	describe(`when 'sectorManager.getSectorsWithClinics raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			req.reorPandemicMode = false;

			error = new Error('some "sectorManager.getSectorsWithClinics" error');
			sectorManager.getSectorsWithClinics.callsFake((sectorIds, isPandemicModeActivated, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'sectorManager.getSectorsWithClinics'
		itInvokesSectorManagerGetSectorsWithClinicsCorrectly();

		// 'res'
		itLogsTheErrorMessage();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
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

		// 'sectorManager.getSectorsWithClinics'
		itInvokesSectorManagerGetSectorsWithClinicsCorrectly();

		// `logger.log`
		itLogsTheInfoMessageWithExpectedSectorIds();

		// 'res'
		itShouldCallResWithResult();
	});

	function stubDependencies() {
		sectorIds = "1,2,3";
		expectedSectorIds = sectorIds.split(',').map(Number);
		sectors = [
			{sectorId: 1},
			{sectorId: 2},
			{sectorId: 3}
		]
		requestOptions = {
			params: { sectorId: sectorIds}
		};
		sinon.stub(sectorManager, 'getSectorsWithClinics').callsFake((sectorIds, isPandemicModeActivated, callback) => callback(null, sectors));
	}

	function restoresAllStubs() {
		sectorManager.getSectorsWithClinics.restore();
	}

	// 'sectorManager.getSectorsWithClinics'
	function itInvokesSectorManagerGetSectorsWithClinicsCorrectly() {
		it(`should call 'sectorManager.getSectorsWithClinics' once`, () => {
			expect(sectorManager.getSectorsWithClinics).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.getSectorsWithClinics' with 3 params`, () => {
			expect(sectorManager.getSectorsWithClinics.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'sectorManager.getSectorsWithClinics' with matching types params`, () => {
			expect(sectorManager.getSectorsWithClinics).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.bool,
				sinon.match.func
			);
		});
		it(`should call 'sectorManager.getSectorsWithClinics' with the specified sector ids`, () => {
			expect(sectorManager.getSectorsWithClinics.getCall(0).args[0]).to.deep.equal(expectedSectorIds);
		});
	}

	// 'logger.log'
	function itLogsTheInfoMessageWithExpectedSectorIds() {

		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with expected ids`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(expectedSectorIds.join(',')));
		});
	}

	function itLogsTheErrorMessage() {
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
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
			expect(res.json).to.have.been.calledOnce;
		});
	}
});
