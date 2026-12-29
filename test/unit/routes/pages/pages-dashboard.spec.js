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
const roleTypes = require('../../../../lib/roles').roleTypes;
const userManager = require('../../../../lib/userManager');
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/pages').dashboard;

describe('routes/pages.js .dashboard()', () => {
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
	let requestOptions, sectorsClinics, userLieuPratique, userEmail, nbDeactivatedUsers, placeDocument;

	for (let role in roleTypes) {
		/*
		The  `continue` jumps over one iteration of the loop.
		https://www.w3schools.com/js/js_break.asp
		*/
		if (roleTypes[role] === roleTypes.ADMIN || roleTypes[role] === roleTypes.UNSET) {
			continue;
		}

		describe(`when user role is '${role}'`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.user.role = role;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				// Act
				sut(req, res, next);
			});

			after(restoreDependencies);

			// `placeManager.getSectorsWithClinics`
			itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

			// `placeManager.getAllSectorsWithClinics`
			itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

			// `userManager.countDesactivatedUsers`
			itShouldCallUserManagerCountDeactivatedUsersNormally();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdNormally();

			// `res.render`
			itShouldCallResRenderNormally();

			// `next`
			itShouldNotCallNext();
		});
	}

	describe(`when user role is 'ADMIN'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.user.role = roleTypes.ADMIN;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally();

		// `userManager.countDeactivatedUsers`
		itShouldCallUserManagerCountDeactivatedUsersNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `res.render`
		itShouldCallResRenderNormallyWithoutRootPlace();

		// `next`
		itShouldNotCallNext();
	});

	describe(`when 'placeManager.getSectorsWithClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.getSectorsWithClinics` error');
			placeManager.getSectorsWithClinics.callsFake((lieuPratique, i18n, isActive, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getSectorsWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `userManager.countDeactivatedUsers`
		itShouldCallUserManagerCountDeactivatedUsersNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'placeManager.getAllSectorsWithClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.user.role = roleTypes.ADMIN;

			error = new Error('some `placeManager.getAllSectorsWithClinics` error');
			placeManager.getAllSectorsWithClinics.callsFake((i18n, isActive, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally();

		// `userManager.countDeactivatedUsers`
		itShouldCallUserManagerCountDeactivatedUsersNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'userManager.countDesactivatedUsers' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `userManager.countDesactivatedUsers` error');
			userManager.countDeactivatedUsers.callsFake((lieuPratique, email, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			// Act
			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getSectorsWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `userManager.countDeactivatedUsers`
		itShouldCallUserManagerCountDeactivatedUsersNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});


	function stubDependencies() {
		userLieuPratique = '03';
		userEmail = 'a@b.c';
		requestOptions = {
			params: {

			},
			user: {
				email: userEmail,
				role: roleTypes.GESTIONNAIREETABLISSEMENT,
				lieuPratique: userLieuPratique
			},
			session: {
				user: {

				}
			}
		};

		sectorsClinics = [{
			sectorId: 1,
			clinicIds: ['02'],
			name: 'some sector',
			description: 'some sector description',
			clinics: [{
				name: 'some clinic',
				description: 'some clinic description',
				placeType: 'clinic',
				placeId: '02',
				address: 'some clinic address'
			}]
		}];
		nbDeactivatedUsers = 0;
		placeDocument = {
			placeId: '02'
		};
		
		// stubs
		sinon.stub(placeManager, 'getSectorsWithClinics').callsFake((lieuPratique, i18n, isActive, callback) => callback(null, sectorsClinics));
		sinon.stub(placeManager, 'getAllSectorsWithClinics').callsFake((i18n, isActive, callback) => callback(null, sectorsClinics));
		sinon.stub(userManager, 'countDeactivatedUsers').callsFake((lieuPratique, email, callback) => callback(null, nbDeactivatedUsers));
		sinon.stub(placeManager, 'getPlaceById').callsFake((placeId, select, i18n, callback) => callback(null, placeDocument));
	}

	function restoreDependencies() {
		placeManager.getSectorsWithClinics.restore();
		placeManager.getAllSectorsWithClinics.restore();
		userManager.countDeactivatedUsers.restore();
		placeManager.getPlaceById.restore();
	}


	// `placeManager.getSectorsWithClinics``

	function itShouldCallPlaceManagerGetSectorsWithClinicsNormally() {
		it(`should call 'placeManager.getSectorsWithClinics' once`, () => {
			expect(placeManager.getSectorsWithClinics).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getSectorsWithClinics' with 4 params`, () => {
			expect(placeManager.getSectorsWithClinics.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getSectorsWithClinics' with the good params`, () => {
			expect(placeManager.getSectorsWithClinics).to.have.been.calledWith(
				userLieuPratique,
				sinon.match.any,
				false,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetSectorsWithClinics() {
		it(`should not call 'placeManager.getSectorsWithClinics'`, () => {
			expect(placeManager.getSectorsWithClinics).to.not.have.been.called;
		});
	}


	// `userManager.countDeactivatedUsers`

	function itShouldCallUserManagerCountDeactivatedUsersNormally() {
		it(`should call 'userManager.countDeactivatedUsers' once`, () => {
			expect(userManager.countDeactivatedUsers).to.have.been.calledOnce;
		});
		it(`should call 'userManager.countDeactivatedUsers' with 3 params`, () => {
			expect(userManager.countDeactivatedUsers.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'userManager.countDeactivatedUsers' with the good params`, () => {
			expect(userManager.countDeactivatedUsers).to.have.been.calledWith(
				userLieuPratique,
				userEmail,
				sinon.match.func
			);
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdNormally() {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it('should call `placeManager.getPlaceById` with 4 params', () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with the good params`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledWith(
				userLieuPratique,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlaceById' with 'select'`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[1]).which.have.property('description').which.equals(1);
			expect(placeManager.getPlaceById.getCall(0).args[1]).which.have.property('placeId').which.equals(1);
			expect(placeManager.getPlaceById.getCall(0).args[1]).which.have.property('_id').which.equals(0);
		});
	}

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it(`should not call 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}


	// `placeManager.getAllSectorsWithClinics`

	function itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally() {
		it(`should call 'placeManager.getAllSectorsWithClinics' with 3 params`, () => {
			expect(placeManager.getAllSectorsWithClinics.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'placeManager.getAllSectorsWithClinics' with 'i18n'`, () => {
			expect(placeManager.getAllSectorsWithClinics.getCall(0).args[0]).to.exist;
		});
		it(`should call 'placeManager.getAllSectorsWithClinics' with 'isActive'`, () => {
			expect(placeManager.getAllSectorsWithClinics.getCall(0).args[1]).to.be.false;
		});
		it(`should call 'placeManager.getAllSectorsWithClinics' with 'callback'`, () => {
			expect(placeManager.getAllSectorsWithClinics.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerGetAllSectorsWithClinics() {
		it(`should not call 'placeManager.getAllSectorsWithClinics' once`, () => {
			expect(placeManager.getAllSectorsWithClinics).to.not.have.been.called;
		});
	}


	// `res.render`

	function itShouldCallResRenderNormally() {
		_itShouldCallResRenderOnce();
		_itShouldCallResRenderWithTwoParams();
		_itShouldCallResRenderWithGoodFirstArg();
		_itShouldCallResRenderWithSectorsInSecondArg();
		_itShouldCallResRenderWithDeactivatedUserCountInSecondArg();
		_itShouldCallResRenderWithRootPlaceInSecondArg();
	}

	function itShouldCallResRenderNormallyWithoutRootPlace() {
		_itShouldCallResRenderOnce();
		_itShouldCallResRenderWithTwoParams();
		_itShouldCallResRenderWithGoodFirstArg();
		_itShouldCallResRenderWithSectorsInSecondArg();
		_itShouldCallResRenderWithDeactivatedUserCountInSecondArg();
		_itShouldCallResRenderWithUndefinedRootPlaceInSecondArg();
	}

	function itShouldNotCallResRender() {
		it(`shoudl not call 'res.render'`, () => {
			expect(res.render).to.not.have.been.called;
		});
	}

	function _itShouldCallResRenderOnce() {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResRenderWithTwoParams() {
		it(`should call 'res.render' with 2 params`, () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
	}

	function _itShouldCallResRenderWithGoodFirstArg() {
		it(`should call 'res.render' with dashboard.pug file name in first arg`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equals('dashboard.pug');
		});
	}

	function _itShouldCallResRenderWithSectorsInSecondArg() {
		it(`should call 'res.render' with 'sectors' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('sectors').which.equals(sectorsClinics);
		});
	}

	function _itShouldCallResRenderWithDeactivatedUserCountInSecondArg() {
		it(`should call 'res.render' with 'deactivatedUserCount' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('deactivatedUserCount').which.equals(nbDeactivatedUsers);
		});
	}

	function _itShouldCallResRenderWithRootPlaceInSecondArg() {
		it(`should call 'res.render' with 'rootPlace' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rootPlace').which.equals(placeDocument);
		});
	}

	function _itShouldCallResRenderWithUndefinedRootPlaceInSecondArg() {
		it(`should call 'res.render' with undefined 'rootPlace' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rootPlace').which.is.undefined;
		});
	}


	// `next`

	function itShouldNotCallNext() {
		it(`should not call 'next'`, () => {
			expect(next).to.not.have.been.called;
		});
	}

	function itShouldCallNextWithError() {
		it(`should call 'next' once`, () => {
			expect(next).to.have.been.calledOnce;
		});
		it(`Should call 'next' with the error as param`, () => {
			expect(next).to.have.been.calledWith(error);
		});
	}
});
