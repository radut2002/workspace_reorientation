'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librairies
const placeManager = require('../../../../lib/placeManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const userManager = require('../../../../lib/userManager');
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').userManagement;

describe('routes/pages.js .userManagement()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 paramters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, sessionUserLieuPratique, placesRes, userRole, rootPlaceIdRes, usersRes, userEmail, places;

	describe(`usually`, () => {
		describe(`when user has ADMIN role`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreDependencies);

			// `placeManager.getRootPlaceId`
			itShouldNotCallPlaceManagerGetRootPlaceId();

			// `placeManager.getPlacesById`
			itShouldNotCallPlaceManagerGetPlacesById();

			// `userManager.getAllUsers`
			itShouldCallUserManagerGetAllUsersNormally();

			// `placeManager.getRegistrablePlaces`
			itShouldCallPlaceManagerGetRegistrablePlacesNormally();

			// `next`
			itShouldNotCallNext();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.render`
			itShouldCallResRenderNormally(true);
		});
		describe(`when user has GESTIONNAIRE ETABLISSEMENT role`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
				requestOptions.user.role = userRole;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreDependencies);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally();

			// `placeManager.getPlacesById`
			itShouldCallPlaceManagerGetPlacesByIdNormally();

			// `userManager.getAllUsers`
			itShouldCallUserManagerGetAllUsersNormally();

			// `placeManager.getRegistrablePlaces`
			itShouldCallPlaceManagerGetRegistrablePlacesNormally();

			// `next`
			itShouldNotCallNext();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.render`
			itShouldCallResRenderNormally(false);
		});
	});

	describe(`when 'placeManager.getRootPlaceId' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `userManager.getAllUsers`
		itShouldNotCallUserManagerGetAllUsers();

		// `placeManager.getRegistrablePlaces`
		itShouldNotCallPlaceManagerGetRegistrablePlaces();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'placeManager.getPlacesById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getPlacesById.callsFake((ids, select, sort, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `userManager.getAllUsers`
		itShouldNotCallUserManagerGetAllUsers();

		// `placeManager.getRegistrablePlaces`
		itShouldNotCallPlaceManagerGetRegistrablePlaces();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'placeManager.getAllUsers' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			userManager.getAllUsers.callsFake((user, array, callback) => callback(error, null))

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `userManager.getAllUsers`
		itShouldCallUserManagerGetAllUsersNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldNotCallPlaceManagerGetRegistrablePlaces();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'placeManager.getRegistrablePlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getRegistrablePlaces.callsFake((callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `userManager.getAllUsers`
		itShouldCallUserManagerGetAllUsersNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();
	});

	function stubDependencies() {
		sessionUserLieuPratique = 'aa';
		userRole = roleTypes.ADMIN;
		userEmail = 'b@c.d';

		requestOptions = {
			params: {},
			user: {
				role: userRole,
				lieuPratique: sessionUserLieuPratique,
				email: userEmail
			}
		};

		rootPlaceIdRes = '123';

		placesRes = [
			{
				name: 'some place',
				sendEmail: false
			}
		];

		usersRes = [
			{
				email: 'a@b.c'
			}
		];

		places = [
			{
				placeId: '01',
				name: 'hospital name',
				placeType: 'hospital'
			},
			{
				placeId: '02',
				name: 'clinic name',
				placeType: 'clinic'
			}
		];
		sinon.stub(placeManager, 'getRootPlaceId').callsFake((lieuPratique, callback) => callback(null, rootPlaceIdRes));
		sinon.stub(placeManager, 'getPlacesById').callsFake((ids, select, sort, callback) => callback(null, placesRes));
		sinon.stub(userManager, 'getAllUsers').callsFake((user, array, callback) => callback(null, usersRes));
		sinon.stub(placeManager, 'getRegistrablePlaces').callsFake((callback) => callback(null, places));
	}

	function restoreDependencies() {
		placeManager.getRootPlaceId.restore();
		placeManager.getPlacesById.restore();
		userManager.getAllUsers.restore();
		placeManager.getRegistrablePlaces.restore();
	}


	// `placeManager.getRootPlaceId`

	function itShouldNotCallPlaceManagerGetRootPlaceId() {
		it(`should not call 'placeManager.getRootPlaceId'`, () => {
			expect(placeManager.getRootPlaceId).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 arguments`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getRootPlaceId' with matching type arguments`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `placeManager.getPlacesById`

	function itShouldNotCallPlaceManagerGetPlacesById() {
		it(`should not call 'placeManager.getPlacesById'`, () => {
			expect(placeManager.getPlacesById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByIdNormally() {
		it(`should call 'placeManager.getPlacesById' once`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesById' with 4 arguments`, () => {
			expect(placeManager.getPlacesById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlacesById' with matching type arguments`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `userManager.getAllUsers`

	function itShouldNotCallUserManagerGetAllUsers() {
		it(`should not call 'userManager.getAllUsers'`, () => {
			expect(userManager.getAllUsers).to.have.not.been.called;
		});
	}

	function itShouldCallUserManagerGetAllUsersNormally() {
		it(`should call 'userManager.getAllUsers' once`, () => {
			expect(userManager.getAllUsers).to.have.been.calledOnce;
		});
		it(`should call 'userManager.getAllUsers' with 3 argument`, () => {
			expect(userManager.getAllUsers.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'userManager.getAllUsers' with amtching type arguments`, () => {
			expect(userManager.getAllUsers).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.array,
				sinon.match.func
			);
		});
	}

	// `placeManager.getRegistrablePlaces`

	function itShouldNotCallPlaceManagerGetRegistrablePlaces() {
		it(`should not call 'placeManager.getRegistrablePlaces'`, () => {
			expect(placeManager.getRegistrablePlaces).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRegistrablePlacesNormally() {
		it(`should call 'placeManager.getRegistrablePlaces' once`, () => {
			expect(placeManager.getRegistrablePlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRegistrablePlaces' with 1 argument`, () => {
			expect(placeManager.getRegistrablePlaces.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'placeManager.getRegistrablePlaces' with amtching type arguments`, () => {
			expect(placeManager.getRegistrablePlaces).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	// `next`

	function itShouldNotCallNext() {
		it(`should not call 'next'`, () => {
			expect(next).to.not.have.been.called
		});
	}

	function itShouldCallNextWithError() {
		it(`should call 'next' once`, () => {
			expect(next).to.have.been.calledOnce;
		});
		it(`should call 'next' with the error`, () => {
			expect(next.getCall(0).args[0]).to.deep.equal(error);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 2 params`, () => {
			expect(logger.log.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith(
				'info',
				sinon.match.string
			);
		});
		it(`should call 'logger.log' with '[User]' prefix message`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[User]')
			);
		});
		it(`should call 'logger.log' with the user 'email'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(userEmail)
			);
		});
		it(`should call 'logger.log' with the user 'lieuPratique'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(sessionUserLieuPratique)
			);
		});
		it(`should call 'logger.log' with the user 'email'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(userEmail)
			);
		});
	}


	// `res.render`

	function itShouldCallResRenderNormally(isSendEmail) {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with 2 params`, () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'res.render' with the pug file name`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('userManagement.pug');
		});
		const props = ['title', 'allUsers', 'sendEmail'];
		props.forEach(prop => {
			it(`should call 'res.render' with property '${prop}'`, () => {
				expect(res.render.getCall(0).args[1]).to.have.property(prop).which.exist;
			});
		});
		it(`should call 'res.render' with the according page title`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(req.i18n.__('_USERMANAGEMENT_TITLE'));
		});
		it(`should call 'res.render' with property 'sendEmail' set to ${isSendEmail ? 'true' : 'false'}`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('sendEmail').which.equals(isSendEmail);
		});
	}

	function itShouldNotCallResRender() {
		it(`should not call 'res.render'`, function () {
			expect(res.render).to.not.be.called;
		});
	}
});
