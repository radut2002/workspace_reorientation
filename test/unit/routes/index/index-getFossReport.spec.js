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
const i18n = require('../../../translationHelper').i18n;
const mockReq = require('../../../requestHelper').mockReq;


// Libraries
require('dotenv').config();
const logger = require('../../../../lib/logger');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
var moment = require('moment-timezone');
moment.tz.setDefault("America/New_York");

// System under test
const fossReportService = require('../../../../lib/fossReportService');
const sut = require('../../../../routes/index').getFossReport;

describe('routes/index.js .getFossReport()', () => {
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
	let expectedUrl, version, expectedVersion, requestOptions, result;


	describe('when `fossReportService.getReport` returns an error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `fossReportService.getReport` error');
			error.code = 'some code';

			fossReportService.getReport.callsFake((url, version, i18n, callback)  => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `fossReportService.getReport`
		itShouldCallFossReportServiceGetReportNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

	});

	describe('when `fossReportService.getReport` returns a WrongReportPath error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				errorCodes.WrongReportPath,
				`Wrong path for report having version "${version}".`,
				i18n.__('_ERR_FOSS_REPORT_WRONG_PATH', version),
				409
			);

			fossReportService.getReport.callsFake((url, version, i18n, callback)  => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `fossReportService.getReport`
		itShouldCallFossReportServiceGetReportNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(409);

	});

	describe('when `fossReportService.getReport` returns a NoSuchReport error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				errorCodes.NoSuchReport,
				`Could not find report having version "${ version }".`,
				i18n.__('_ERR_FOSS_REPORT_NOT_FOUND', version),
				404
			);

			fossReportService.getReport.callsFake((url, version, i18n, callback)  => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `fossReportService.getReport`
		itShouldCallFossReportServiceGetReportNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(404);

	});

	describe('when `fossReportService.getReport` returns a WrongReportFormat error', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				errorCodes.WrongReportFormat,
				`Report having version "${ version }" is not in JSON format.`,
				i18n.__('_ERR_FOSS_REPORT_WRONG_FORMAT', version),
				422
			);

			fossReportService.getReport.callsFake((url, version, i18n, callback)  => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `fossReportService.getReport`
		itShouldCallFossReportServiceGetReportNormally();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(422);

	});

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `fossReportService.getReport`
		itShouldCallFossReportServiceGetReportNormally();

		// `res.status`
		itShouldCallResStatusWith(200);

	});

	function stubDependencies() {
		version = '1.1.1';
		expectedVersion = '1.1.0';
		process.env.REOR_FOSS_REPORT_PATH = 'https://reorientationwe9aa6.blob.core.windows.net/azure-foss';
		expectedUrl = `${process.env.REOR_FOSS_REPORT_PATH}/reorientation_foss_${expectedVersion}.json`;
		requestOptions = {
			appVersion: version
		};
		result = [
			{
				component:"angular-ui-router",
				version:"0.2.18",
				url: "https://repo1.maven.org/maven2/org/webjars/angular-ui-router",
				licenseName:"MIT-Style License"
			},
			{
				component:"bootstrap-switch",
				version:"3.3.2",
				url: "https://repo1.maven.org/maven2/org/webjars/bootstrap-switch",
				licenseName:"Apache License 2.0"
			}
		]

		sinon.stub(fossReportService, 'getReport').callsFake((url, version, i18n, callback) => callback(null, result));

	}

	function restoresAllStubs() {
		fossReportService.getReport.restore();
	}

	// `fossReportService.getReport`

	function itShouldCallFossReportServiceGetReportNormally() {
		it('should call `fossReportService.getReport` once', () => {
			expect(fossReportService.getReport).to.have.been.calledOnce;
		});
		it('should call `fossReportService.getReport` with 5 params', () => {
			expect(fossReportService.getReport.getCall(0).args).to.have.lengthOf(4);
		});
		it('should call `fossReportService.getReport` with `url`', () => {
			expect(fossReportService.getReport.getCall(0).args[0]).to.equal(expectedUrl);
		});
		it('should call `fossReportService.getReport` with `version`', () => {
			expect(fossReportService.getReport.getCall(0).args[1]).to.equal(expectedVersion);
		});
		it('should call `fossReportService.getReport` with `i18n`', () => {
			expect(fossReportService.getReport.getCall(0).args[2]).to.be.a('Object');
		});
		it('should call `fossReportService.getReport` with `callback`', () => {
			expect(fossReportService.getReport.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithAppMsgPrefix();
		_itShouldCallLoggerLogWithErrorMsg();
	}

	function _itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call "logger.log" with an "${ level }" level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithAppMsgPrefix() {
		it('should call `logger.log` with `[App]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[App]'));
		});
	}

	function _itShouldCallLoggerLogWithErrorMsg() {
		it('should call `logger.log` with message that contains `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	// `res.status`

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call "res.status" with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

});
