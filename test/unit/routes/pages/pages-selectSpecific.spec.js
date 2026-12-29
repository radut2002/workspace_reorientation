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
const ReorientationError = require('../../../../lib/ReorientationError');
const trialPathologies = require('../../../../lib/trialPathologies');
const licenseTypes = require('../../../../lib/license').licenseTypes;
const complaintManager = require('../../../../lib/complaintManager');
const sut = require('../../../../routes/pages').selectSpecific;

describe('routes/pages.js .selectSpecific()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, requestedComplaintId, requestedComplementaryComplaintId, sessionUserLieuPratique;
	let complaintCIs, complaintRes, localizedComplaintRes;
	let complementaryComplaintCIs, complementaryComplaintRes, localizedComplementaryComplaintRes;
	let localizedComplaintResWithcomplementaryCIs;

	describe('usually for `full` license type', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdFirstCallNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintFirstCallNormally();

		// `res.render`
		itShouldCallResRenderNormallyForPandemicModeSetToFalse();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();

	});

	describe('usually for `trial` license type', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestedComplaintId = trialPathologies[0];
			requestOptions.params.complaintId = requestedComplaintId;
			requestOptions.licenseType = licenseTypes.TRIAL;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdFirstCallNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintFirstCallNormally();

		// `res.render`
		itShouldCallResRenderNormallyForPandemicModeSetToFalse();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();

	});

	describe('when a `trial` requests an unauthorized complaint ID', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			error = new ReorientationError(
				errorCodes.NoSuchComplaint,
				'The requested complaint is not available',
				null,
				400
			);

			requestedComplaintId = '103';
			requestOptions.params.complaintId = requestedComplaintId;
			requestOptions.licenseType = licenseTypes.TRIAL;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.getComplaintById`
		itShouldNotCallComplaintManagerGetComplaintById();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaintOnce();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();

	});

	describe('when on first call to `complaintManager.getComplaintById` returns an error for pandemic mode set to false', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				null,
				'The requested complaint is not available',
				null,
				500
			);

			complaintManager.getComplaintById.onCall(0).callsFake((complaintId, select, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdFirstCallNormally();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaintOnce();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldCallNextWithError();

	});

	describe('when on second call to `complaintManager.getComplaintById` returns an error for pandemic mode set to true', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.reorPandemicMode = true;
			requestOptions.query = {
				complementaryComplaintId: requestedComplementaryComplaintId
			};
			error = new ReorientationError(
				null,
				'The requested complaint is not available',
				null,
				500
			);

			complaintManager.getComplaintById.onCall(1).callsFake((complaintId, select, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdSecondCallNormally();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaintTwice();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldCallNextWithError();

	});

	describe('usually for for pandemic mode set to true', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.reorPandemicMode = true;
			requestOptions.query = {
				complementaryComplaintId: requestedComplementaryComplaintId
			};

			complaintManager.getComplaintById.onCall(1).callsFake((complaintId, select, callback) => callback(null, complementaryComplaintRes));
			complaintManager.localizeComplaint.onCall(1).returns(localizedComplementaryComplaintRes);

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdSecondCallNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintSecondCallNormally();

		// `res.render`
		itShouldCallResRenderNormallyForPandemicModeSetToTrue();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();

	});

	function stubDependencies() {
		requestedComplaintId = 'aa';
		requestedComplementaryComplaintId = 'xx';
		sessionUserLieuPratique = 'bb';

		requestOptions = {
			params: {
				complaintId: requestedComplaintId
			},
			body: {},
			user: {
				lieuPratique: sessionUserLieuPratique
			},
			licenseType: licenseTypes.FULL,
			reorPandemicMode: false
		};

		complaintCIs = ['exclusion criteria no 1 for complaint', 'exclusion criteria no 2 for complaint'];

		complaintRes = {
			id: requestedComplaintId
		};

		localizedComplaintRes = {
			name: 'localized complaint',
			CIs: complaintCIs
		}

		complementaryComplaintCIs = ['exclusion criteria no 1 for complementary complaint', 'exclusion criteria no 2 for complementary complaint'];

		complementaryComplaintRes = {
			id: requestedComplementaryComplaintId
		};

		localizedComplementaryComplaintRes = {
			name: 'localized complementary complaint',
			CIs: complementaryComplaintCIs
		}

		localizedComplaintResWithcomplementaryCIs = {
			name: 'localized complaint',
			CIs: complementaryComplaintCIs
		}

		sinon.stub(complaintManager, 'getComplaintById').callsFake((complaintId, select, callback) => callback(null, complaintRes));
		sinon.stub(complaintManager, 'localizeComplaint').returns(localizedComplaintRes);
	}

	function restoresAllStubs() {
		complaintManager.getComplaintById.restore();
		complaintManager.localizeComplaint.restore();
	}

	// `complaintManager.getComplaintById`

	function itShouldCallComplaintManagerGetComplaintByIdFirstCallNormally() {
		it('should call `complaintManager.getComplaintById` once', () => {
			expect(complaintManager.getComplaintById).to.have.been.calledOnce;
		});
		it('should call `complaintManager.getComplaintById` with 3 params', () => {
			expect(complaintManager.getComplaintById.getCall(0).args).to.have.lengthOf(3);
		});
		it('should call `complaintManager.getComplaintById` with the requested complaint ID', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[0]).to.equals(requestedComplaintId);
		});
		it('should call `complaintManager.getComplaintById` with a callback', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallComplaintManagerGetComplaintById() {
		it('should not call `complaintManager.getComplaintById`', () => {
			expect(complaintManager.getComplaintById).to.not.have.been.called;
		});
	}

	function itShouldCallComplaintManagerGetComplaintByIdSecondCallNormally() {
		it('should call `complaintManager.getComplaintById` once', () => {
			expect(complaintManager.getComplaintById).to.have.been.calledTwice;
		});
		it('should call `complaintManager.getComplaintById` with 3 params', () => {
			expect(complaintManager.getComplaintById.getCall(0).args).to.have.lengthOf(3);
		});
		it('should call `complaintManager.getComplaintById` with the requested complaint ID', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[0]).to.equals(requestedComplaintId);
		});
		it('should call `complaintManager.getComplaintById` with a callback', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[2]).to.be.a('Function');
		});
		it('should call `complaintManager.getComplaintById` with 3 params', () => {
			expect(complaintManager.getComplaintById.getCall(1).args).to.have.lengthOf(3);
		});
		it('should call `complaintManager.getComplaintById` with the requested complaint ID', () => {
			expect(complaintManager.getComplaintById.getCall(1).args[0]).to.equals(requestedComplementaryComplaintId);
		});
		it('should call `complaintManager.getComplaintById` with a callback', () => {
			expect(complaintManager.getComplaintById.getCall(1).args[2]).to.be.a('Function');
		});
	}

	// `complaintManager.localizeComplaint`

	function itShouldCallComplaintManagerLocalizeComplaintFirstCallNormally() {
		it('should call `complaintManager.localizeComplaint` once', () => {
			expect(complaintManager.localizeComplaint).to.have.been.calledOnce;
		});
		it('should call `complaintManager.localizeComplaint` with 2 params', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `complaintManager.localizeComplaint` with the found complaint', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args[0]).to.equals(complaintRes);
		});
		it('should call `complaintManager.localizeComplaint` with locale (i18n)', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args[1]).to.be.a('String');
		});
	}

	function itShouldCallComplaintManagerLocalizeComplaintSecondCallNormally() {
		it('should call `complaintManager.localizeComplaint` once', () => {
			expect(complaintManager.localizeComplaint).to.have.been.calledTwice;
		});
		it('should call `complaintManager.localizeComplaint` with 2 params', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `complaintManager.localizeComplaint` with the found complaint', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args[0]).to.equals(complaintRes);
		});
		it('should call `complaintManager.localizeComplaint` with locale (i18n)', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args[1]).to.be.a('String');
		});
		it('should call `complaintManager.localizeComplaint` with 2 params', () => {
			expect(complaintManager.localizeComplaint.getCall(1).args).to.have.lengthOf(2);
		});
		it('should call `complaintManager.localizeComplaint` with the found complaint', () => {
			expect(complaintManager.localizeComplaint.getCall(1).args[0]).to.equals(complementaryComplaintRes);
		});
		it('should call `complaintManager.localizeComplaint` with locale (i18n)', () => {
			expect(complaintManager.localizeComplaint.getCall(1).args[1]).to.be.a('String');
		});
	}

	function itShouldNotCallComplaintManagerLocalizeComplaintOnce() {
		it('should not call `complaintManager.localizeComplaint` once', () => {
			expect(complaintManager.localizeComplaint).to.not.have.been.calledOnce;
		});
	}

	function itShouldNotCallComplaintManagerLocalizeComplaintTwice() {
		it('should not call `complaintManager.localizeComplaint` twice', () => {
			expect(complaintManager.localizeComplaint).to.not.have.been.calledTwice;
		});
	}
	// `res.render`

	function itShouldCallResRenderNormallyForPandemicModeSetToFalse() {
		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `res.render` with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('selectSpecific.pug');
		});
		it('should call `res.render` with `title` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(localizedComplaintRes.name);
		});
		it('should call `res.render` with `complaint` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('complaint').which.deep.equals(localizedComplaintRes);
		});
		it('should call `res.render` with `complementaryComplaintId` in third arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('complementaryComplaintId');
		});
		it('should call `res.render` with `pandemicPathologies` in fourth arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('pandemicPathologies');
		});
	}

	function itShouldCallResRenderNormallyForPandemicModeSetToTrue() {
		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `res.render` with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('selectSpecific.pug');
		});
		it('should call `res.render` with `title` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(localizedComplaintResWithcomplementaryCIs.name);
		});
		it('should call `res.render` with `complaint` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('complaint').which.deep.equals(localizedComplaintResWithcomplementaryCIs);
		});
		it('should call `res.render` with `complementaryComplaintId` in third arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('complementaryComplaintId').which.equals(requestedComplementaryComplaintId);
		});
		it('should call `res.render` with `pandemicPathologies` in fourth arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('pandemicPathologies');
		});
	}

	function itShouldNotCallResRender() {
		it('should not call `res.render`', () => {
			expect(res.render).to.not.have.been.called;
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogWithError() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it('should call `logger.log` with `error` level', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it('should call `logger.log` with `[Authorization]` prefix message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Authorization]'));
		});
		it('should call `logger.log` with the user `lieuPratique`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserLieuPratique));
		});
		it('should call `logger.log` with the requested `complaintId`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(requestedComplaintId));
		});
	}

	function itShouldNotCallLoggerLog() {
		it('should not call `logger.log`', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldCallNextWithError() {
		it('should call `next` once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call `next` with a `ReorientationError`', () => {
			expect(next.getCall(0).args[0]).to.be.instanceOf(ReorientationError);
		});
		it('should call `next` with the error code', () => {
			expect(next.getCall(0).args[0]).to.have.property('code').which.equals(error.code);
		});
		it('should call `next` with the error message', () => {
			expect(next.getCall(0).args[0]).to.have.property('message').which.equals(error.message);
		});
		it('should call `next` with the error status', () => {
			expect(next.getCall(0).args[0]).to.have.property('status').which.equals(error.status);
		});
	}

	function itShouldNotCallNext() {
		it('should not call `next`', () => {
			expect(next).to.not.have.been.called;
		});
	}


});
