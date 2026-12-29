'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../loggerHelper');
const i18n = require('../../translationHelper').i18n;

// Librairies
const fossReportService = require('../../../lib/fossReportService');
const ReorientationError = require('../../../lib/ReorientationError');
const errorCodes = require('../../../lib/errorCodes');
const utils = require('../../../lib/utils');

// System under test
const sut = fossReportService.getReport;

describe('fossReportService.getReport', () => {
	let fossReportJson, url, version, error, resultingError, resultingReport;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'utils.httpsGet' returns an error`, () => {
		before(done => {
			stubDependencies();
			
			error = new Error('some error');
			utils.httpsGet.callsFake((url, callback) => callback(error, null));

			sut(url, version, i18n, (err, result) => {
					resultingError = err;
					resultingReport = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `utils.httpsGet`
		itShouldCallUtilsHttpsGetNormally();

		// `utils.isJson`
		itShouldNotCallUtilsIsJson();

		// `resultingError`
		itShouldResultWithError();

		// `resultingReport`
		itShouldNotResultWithReport();
	});

	describe(`when 'utils.httpsGet' returns a 'OutOfRangeInput' error`, () => {
		before(done => {
			stubDependencies();

			utils.isJson.returns(false);

			error = new Error('OutOfRangeInput');
			error.code = 'OutOfRangeInput';
			const buffer = new Buffer.from(error.toString('utf8'))
			utils.httpsGet.callsFake((url, callback) => callback(null, buffer));

			sut(url, version, i18n, (err, result) => {
					resultingError = err;
					resultingReport = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `utils.httpsGet`
		itShouldCallUtilsHttpsGetNormally();

		// `utils.isJson`
		itShouldCallUtilsIsJsonNormally();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.WrongReportPath, 409);

		// `resultingReport`
		itShouldNotResultWithReport();
	});

	describe(`when 'utils.httpsGet' returns a 'BlobNotFound' error`, () => {
		before(done => {
			stubDependencies();

			utils.isJson.returns(false);

			error = new Error('BlobNotFound');
			error.code = 'BlobNotFound';
			const buffer = new Buffer.from(error.toString('utf8'))
			utils.httpsGet.callsFake((url, callback) => callback(null, buffer));

			sut(url, version, i18n, (err, result) => {
					resultingError = err;
					resultingReport = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `utils.httpsGet`
		itShouldCallUtilsHttpsGetNormally();

		// `utils.isJson`
		itShouldCallUtilsIsJsonNormally();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.NoSuchReport, 404);

		// `resultingReport`
		itShouldNotResultWithReport();
	});

	describe(`when 'utils.httpsGet' returns a 'WrongReportFormat' error`, () => {
		before(done => {
			stubDependencies();
			
			utils.isJson.returns(false);

			const buffer = new Buffer.from('some-random-report')
			utils.httpsGet.callsFake((url, callback) => callback(null, buffer));

			sut(url, version, i18n, (err, result) => {
					resultingError = err;
					resultingReport = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `utils.httpsGet`
		itShouldCallUtilsHttpsGetNormally();

		// `utils.isJson`
		itShouldCallUtilsIsJsonNormally();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.WrongReportFormat, 422);

		// `resultingReport`
		itShouldNotResultWithReport();
	});
	
	describe(`usually`, () => {
		before(done => {
			stubDependencies();
			
			sut(url, version, i18n, (err, result) => {
					resultingError = err;
					resultingReport = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `utils.httpsGet`
		itShouldCallUtilsHttpsGetNormally();

		// `utils.isJson`
		itShouldCallUtilsIsJsonNormally();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingReport`
		itShouldResultWithReport();
	});

	function stubDependencies() {
		url = 'some-url.com';
		version = '0.000.0';

		const buffer = new Buffer.from([
			{
				"component": "angular-ui-router",
				"version": "0.2.18",
				"url": "https://repo1.maven.org/maven2/org/webjars/angular-ui-router",
				"licenseName": "MIT-Style License"
			}
		]);
		fossReportJson = JSON.stringify(buffer);
		sinon.stub(utils, 'httpsGet').callsFake((url, callback) => callback(null, fossReportJson));
		sinon.stub(utils, 'isJson').returns(true);
	}

	function restoresAllStubs() {
		utils.httpsGet.restore();
		utils.isJson.restore();
	}


	// `utils.httpsGet`

	function itShouldCallUtilsHttpsGetNormally() {
		it(`should call 'utils.httpsGet' once`, () => {
			expect(utils.httpsGet).to.have.been.calledOnce;
		});
		it(`should call 'utils.httpsGet'`, () => {
			expect(utils.httpsGet.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'utils.httpsGet'`, () => {
			expect(utils.httpsGet).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `utils.isJson`

	function itShouldNotCallUtilsIsJson() {
		it(`should not call 'utils.isJson'`, () => {
			expect(utils.isJson).to.have.not.been.called;
		});
	}

	function itShouldCallUtilsIsJsonNormally() {
		it(`should call 'utils.isJson' once`, () => {
			expect(utils.isJson).to.have.been.calledOnce;
		});
		it(`should call 'utils.isJson' with 1 argument`, () => {
			expect(utils.isJson.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'utils.isJson' with matching type argument`, () => {
			expect(utils.isJson).to.have.been.calledWith(
				sinon.match.any
			);
		});
	}
	

	// `resultingError`

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	function itShouldResultWithReorError(code, status) {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with a Reorientation error`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with error code '${code}'`, () => {
			expect(resultingError.code).to.equal(code);
		});
		it(`should result with error status '${status}'`, () => {
			expect(resultingError.status).to.equal(status);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	// `resultingReport`

	function itShouldNotResultWithReport() {
		it(`should not result with a report`, () => {
			expect(resultingReport).to.not.exist;
		});
	}

	function itShouldResultWithReport() {
		it(`should result with a report`, () => {
			expect(resultingReport).to.exist;
		});
	}
});
