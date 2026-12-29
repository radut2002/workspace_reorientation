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
const sut = require('../../../../routes/pages').selectInit;

describe('routes/pages.js .selectInit()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let req, res, next;

	describe('usually', () => {

		before(() => {
			req = mockReq();
			res = mockRes();
			next = sinon.spy();
			
			sut(req, res, next);
		});

		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `res.render` with the good params', () => {
			expect(res.render).to.have.been.calledWith('selectInit.pug', {
				title: req.i18n.__('_SELECTINIT_TITLE')
			});
		});

	});
	
});
