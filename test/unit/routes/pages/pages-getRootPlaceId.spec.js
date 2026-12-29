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
const { roleTypes } = require('../../../../lib/roles');
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/pages').getRootPlaceId;

describe('routes/pages.js .getRootPlaceId()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	let req, res, next, error, requestOptions, rootPlaceId, resultingResult, resultingError, sessionUserLieuPratique, userRole;

	Object.values(roleTypes).forEach(role => {
		describe(`usually - for '${role}' role'`, () => {
			before(() => {
				loggerHelper.reset();
				
				stubDependencies(role);
	
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();
	
				sut(req, res, next, (err, req, res, next, result) => {
					resultingResult = result;
					resultingError = err;
				});
			});
			
			after(restoreDependencies);
	
			if (role === roleTypes.ADMIN) {
				// `resultingResult`
				itShouldResultWithNullRootPlaceId();
			} else {
				// `placeManager.getRootPlaceId`
				itShouldCallPlaceManagerGetRootPlaceIdNormally();

				// `resultingResult`
				itShouldResultWithRootPlaceId();
			}
	
			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	describe(`when 'placeManager.getRootPlaceId' returns an error`, () => {
		before(() => {
			loggerHelper.reset();
			
			stubDependencies(roleTypes.GESTIONNAIREETABLISSEMENT);

			error = new Error('some error');
			placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next, (err, req, res, next, result) => {
				resultingResult = result;
				resultingError = err;
			});
		});
		
		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `resultingError`
		itShouldResultWithError();
	});
	
	function stubDependencies(role) {
		sessionUserLieuPratique = 'aa';
		userRole = role;
		requestOptions = {
			user: {
				role: userRole,
				lieuPratique: sessionUserLieuPratique
			}
		};
		rootPlaceId = '00';

		sinon.stub(placeManager, 'getRootPlaceId').callsFake((lieuPratique, callback) => callback(null, rootPlaceId));
	}

	function restoreDependencies() {
		placeManager.getRootPlaceId.restore();
	}
	

	// `placeManager.getRootPlaceId`

	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 params`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
	}


	// `resultingResult`

	function itShouldResultWithNullRootPlaceId() {
		it(`should result with null root place ID`, () => {
			expect(resultingResult).to.be.null;
		});
	}

	function itShouldResultWithRootPlaceId() {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
		it(`should result with the root place ID`, () => {
			expect(resultingResult).to.deep.equal(rootPlaceId);
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
	}
});
