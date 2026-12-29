'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librairies
const userManager = require('../../../../lib/userManager');

// Testing helpers
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').setUserLocation;

describe('routes/pages.js .setUserLocation()', () => {
 
	it('is a 3 paramters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, user, userEmail, active;

	describe(`usually`, () => {
		before(() => {

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		//userManager
		itShouldCallUserManagerGetUserByEmailWithMultipleLocations();

		// `next`
		itShouldNotCallNext();

		// `res.render`
		itShouldCallResRenderNormally();
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns an error `, () => {
		before(() => {

			stubDependencies();

			error = new Error('some random error');
			userManager.getUserByEmailWithMultipleLocations.callsFake((emailUser, active, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		//userManager
		itShouldCallUserManagerGetUserByEmailWithMultipleLocations();

		// `next`
		itShouldCallNextWithError();

		// `res.render`
		itShouldNotCallResRenderNormally();
	});

	function stubDependencies() {
		userEmail = 'b@c.d';
		active = true;
		requestOptions = {
			session: {
				user: {
					email: userEmail
				}
			}
		};

		user = {
			multipleLocations: [{
				placeId: "01",
				role: "gestInstallation",
			}]
		};

		sinon.stub(userManager, 'getUserByEmailWithMultipleLocations').callsFake((email, active, callback) => callback(null, user));
	}

	function restoreDependencies() {
		userManager.getUserByEmailWithMultipleLocations.restore();
	}


	// `res.render`

	function itShouldCallResRenderNormally() {
		it('should call \'res.render\' once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call \'res.render\' with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'res.render\' with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('setUserLocation.pug');
		});
		const props = ['userLocations', 'userRoles'];
		props.forEach(prop => {
			it(`should call 'res.render' with property '${prop}'`, () => {
				expect(res.render.getCall(0).args[1]).to.have.property(prop).which.exist;
			});
		});
	}

	function itShouldNotCallResRenderNormally() {
		it('should not call \'res.render\'', function () {
			expect(res.render).to.not.be.called;
		});
	}

	// `next`

	function itShouldNotCallNext() {
		it('should not call \'next\'', () => {
			expect(next).to.not.have.been.called
		});
	}

	function itShouldCallNextWithError() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call \'next\' with the error', function () {
			expect(next.getCall(0).args[0]).to.deep.equal(error);
		});
	}

	function itShouldCallUserManagerGetUserByEmailWithMultipleLocations() {
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' once`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations).to.have.been.calledOnce;
		});
	}
});