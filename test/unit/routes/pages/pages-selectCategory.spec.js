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

// System under test
const complaintManager = require('../../../../lib/complaintManager');
const trialPathologies = require('../../../../lib/trialPathologies');
const licenseTypes = require('../../../../lib/license').licenseTypes;
const sut = require('../../../../routes/pages').selectCategory;

describe('routes/pages.js .selectCategory()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('should be a function', () => {
		expect(sut).to.be.a('Function');
	});

	let req, res, next, error;
	let requestOptions, complaints, licenseType;

	describe('usually', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `complaintManager.getLocalizedComplaintShortNames`
		itShouldCallComplaintManagerGetLocalizedComplaintShortNamesNormally();

		// `res.render`
		itShouldCallResRenderNormally();

		// `next`
		itShouldNotCallNext();

	});

	describe('when `complaintManager.getLocalizedComplaintShortNames` returns an error', () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some complaintManager.getLocalizedComplaintShortNames error');
			complaintManager.getLocalizedComplaintShortNames.callsFake((i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `complaintManager.getLocalizedComplaintShortNames`
		itShouldCallComplaintManagerGetLocalizedComplaintShortNamesNormally();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();

	});

	function stubDependencies() {
		licenseType = licenseTypes.FULL;
		requestOptions = {
			params: {},
			body: {},
			query: {},
			user: {},
			licenseType: licenseType
		};

		complaints = [
			{
				complaintId: '007',
				name: 'Complexe de l\'agent secret'
			},
			{
				complaintId: '123',
				name: 'random'
			}
		];

		sinon.stub(complaintManager, 'getLocalizedComplaintShortNames').callsFake((locale, callback) => callback(null, complaints));
	}

	function restoreDependencies() {
		complaintManager.getLocalizedComplaintShortNames.restore();
	}


	// `complaintManager.getLocalizedComplaintShortNames`

	function itShouldCallComplaintManagerGetLocalizedComplaintShortNamesNormally() {
		it('should call `complaintManager.getLocalizedComplaintShortNames` once', () => {
			expect(complaintManager.getLocalizedComplaintShortNames).to.have.been.calledOnce;
		});
		it('should call `complaintManager.getLocalizedComplaintShortNames` with 2 params', () => {
			expect(complaintManager.getLocalizedComplaintShortNames.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `complaintManager.getLocalizedComplaintShortNames` with locale as first param', () => {
			expect(complaintManager.getLocalizedComplaintShortNames.getCall(0).args[0]).to.be.a('String');
		});
		it('should call `complaintManager.getLocalizedComplaintShortNames` with callback as second param', () => {
			expect(complaintManager.getLocalizedComplaintShortNames.getCall(0).args[1]).to.be.a('Function');
		});
	}

	// `res.render`
	
	function itShouldCallResRenderNormally() {
		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `res.render` with the pug file name (in first param)', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('selectCategory.pug');
		});
		it('should call `res.render` with the title name (in second param)', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.deep.equals(req.i18n.__('_SELECTCATEGORY_TITLE'));
		});
		it('should call `res.render` with the complaint map (in second param)', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('complaintMap');
		});
		it('should call `res.render` with complaint map that contains as much as complaints as `complaints` (in second param)', () => {
			const complaintMap = res.render.getCall(0).args[1].complaintMap;
			expect(Object.keys(complaintMap)).to.have.lengthOf(complaints.length);
		});
		it('should call `res.render` with the complaint map which contains the complaintId (in second param)', () => {
			const complaintMap = res.render.getCall(0).args[1].complaintMap;
			const complaintMapKeys = Object.keys(complaintMap);
			expect(complaintMapKeys).to.be.an('Array').which.contains(complaints[0].complaintId);
		});
		it('should call `res.render` with the licenseType (in second param)', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('licenseType').which.equals(licenseType);
		});
		it('should call `res.render` with the trialPathologies (in second param)', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('trialPathologies').which.equals(trialPathologies);
		});
		it('should call `res.render` with the licenseTypes (in second param)', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('licenseTypes').which.equals(licenseTypes);
		});
	}

	function itShouldNotCallResRender() {
		it('should not call `res.render`', () => {
			expect(res.render).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldCallNextWithError() {
		it('should call `next` once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call `next` with one param', () => {
			expect(next.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `next` with the error', () => {
			expect(next).to.have.been.calledWith(error);
		});
	}

	function itShouldNotCallNext() {
		it('should not call `next`', () => {
			expect(next).to.not.have.been.called;
		});
	}
});
