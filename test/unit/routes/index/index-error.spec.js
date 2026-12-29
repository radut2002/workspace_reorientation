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
const sut = require('../../../../routes/index').error;

describe('routes/index.js .error()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let userEmail, patientId, aNewStatus, infoRdv, requestOptions;

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			// excepted error
			error = new Error('Error');
			error.status = 500;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});


		// `res.render`

		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.be.lengthOf(2);
		});
		it('should call `res.render` with name of error file ro render', () => {
			expect(res.render.getCall(0).args[0]).to.equals('errorClean.pug');
		});
		it('should call `res.render` with object that contains `title`', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.deep.equals('Une erreur est survenue.');
		});
		it('should call `res.render` with object that contains `message`', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('message').which.deep.equals('Erreur/refusé par le serveur.');
		});
		it('should call `res.render` with object that contains `error`', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('error').which.is.instanceOf(Error);
		});
		it('should call `res.render` with object that contains `error` which has status 500', () => {
			expect(res.render.getCall(0).args[1].error).to.have.property('status').which.equals(error.status);
		});
		it('should call `res.render` with object that contains `error` which has message', () => {
			expect(res.render.getCall(0).args[1].error).to.have.property('message').which.deep.equals(error.message);
		});

	});

});
