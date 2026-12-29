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
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const sut = require('../../../../routes/exclusionBlocks').getAllExclusionBlocks;

describe('routes/exclusionBlocks.js .getAllExclusionBlocks()', () =>  {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let requestOptions, exclusionBlocs;
	let req, res, next, error;

	describe('when `exclusionBlocManager.getAllExclusionBlockDetails` raises an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some low-level error');
			exclusionBlocManager.getAllExclusionBlockDetails.callsFake((i18n, complaintsIncluded, callback) => callback(error))

			sut(req, res, next);
		});

		after(restoreAllStubs);

		itShouldInvokeExclusionBlocManagerGetAllExclusionBlocDetailsNormally()
		itShouldRespondWithStatus(500);
		itLogsTheErrorMessage();
		itRespondsWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

	});

	describe('normaly', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		itShouldInvokeExclusionBlocManagerGetAllExclusionBlocDetailsNormally();
		itShouldCallResWithResult();

	});

	function stubDependencies() {
		requestOptions = {};
		exclusionBlocs = [
			{
				"blocId": 1,
				"name": "bloc name 1",
				"description": "some description",
				"neededRessources": ["the needed ressources"],
				"complaints": [
					{
						"complaintId": 101,
						"name": "first complaint"
					},
					{
						"complaintId": 102,
						"name": "second complaint"
					}
				]
			},
			{
				"blocId": 2,
				"name": "bloc name 2",
				"description": "some description",
				"neededRessources": ["the needed ressources"],
				"complaints": [
					{
						"complaintId": 201,
						"name": "first complaint"
					},
					{
						"complaintId": 202,
						"name": "second complaint"
					}
				]
			}
		];

		sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails').callsFake((i18n, complaintsIncluded, callback) => callback(null, exclusionBlocs));
	}

	function restoreAllStubs() {
		exclusionBlocManager.getAllExclusionBlockDetails.restore();
	}

	function itShouldInvokeExclusionBlocManagerGetAllExclusionBlocDetailsNormally() {
		it('should invoke `exclusionBlocManager.getAllExclusionBlockDetails` normally', () => {
			expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.been.called;
		});
	}

	function itShouldRespondWithStatus(status) {
		it('should respond with a ' + status + ' status', () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itLogsTheErrorMessage() {
		it('logs the error message (level=error)', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match(error.message));
		});
	}

	function itRespondsWithError(messageKey, typeKey) {
		it(`responds with error message ${ messageKey } and type ${ typeKey }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(messageKey),
				type: req.i18n.__(typeKey)
			}));
		});
	}

	function itShouldCallResWithResult () {
		it('should call `res` with the result', () => {
			expect(res.json).to.have.been.calledWith(exclusionBlocs);
		});
	}

})
