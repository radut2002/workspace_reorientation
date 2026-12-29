'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').searchManagement;

describe('routes/pages.js .searchManagement()', () => {

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	let req, res, next;

	describe(`usually`, () => {
		before(() => {
			req = mockReq({});
			res = mockRes();
			next = sinon.spy();

			sut(req, res);
		});

		// `res.render`
		itShouldCallResRenderNormally();
	});
	

	// `res.render`

	function itShouldCallResRenderNormally() {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with 2 params`, () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'res.render' with the pug file name`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('searchManagement.pug');
		});
		it(`should call 'res.render' with 'title' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.deep.equals(req.i18n.__('_SEARCHMANAGEMENT_TITLE'));
		});
		it(`should call 'res.render' with 'rdvTypes' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rdvTypes');
		});
	}
});
