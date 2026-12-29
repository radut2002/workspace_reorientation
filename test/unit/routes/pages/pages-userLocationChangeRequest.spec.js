'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librairies
const logger = require('../../../../lib/logger');
const userManager = require('../../../../lib/userManager');
const placeManager = require('../../../../lib/placeManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').userLocationChangeRequest;

describe('routes/pages.js .userLocationChangeRequest()', () => {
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
	let requestOptions, user, places, sessionUserEmail, sessionUserLieuPratique, sessionUserRole;

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldNotCallNext();

		// `res.render`
		itShouldCallResRenderNormally(false);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldNotCallPlaceManagerGetRegistrablePlaces();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldCallNextWithError();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns null user`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldNotCallPlaceManagerGetRegistrablePlaces();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `next`
		itShouldCallNextWithReorError(errorCodes.NoSuchUser, 404);

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns a user without multiple locations`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			user = {};
			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, user));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldNotCallNext();

		// `res.render`
		itShouldCallResRenderNormally(true);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns a user with one empty multiple locations`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			user = {
				multipleLocations: []
			};
			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, user));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldNotCallNext();

		// `res.render`
		itShouldCallResRenderNormally(true);
	});

	describe(`when 'userManager.getUserByEmailWithMultipleLocations' returns a user with one place in multiple locations`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			user = {
				multipleLocations: [
					{
						placeId: "02",
						role: "gestInstallation",
						status: true
					}
				]
			};
			userManager.getUserByEmailWithMultipleLocations.callsFake((email, active, callback) => callback(null, user));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldNotCallNext();

		// `res.render`
		itShouldCallResRenderNormally(false);
	});

	describe(`when 'placeManager.getRegistrablePlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getRegistrablePlaces.callsFake((callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldCallNextWithError();

		// `res.render`
		itShouldNotCallResRender();
	});

	describe(`when 'placeManager.getRegistrablePlaces' returns places that are all included in the user multiple locations`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			places = [
				{
					placeId: '01',
					placeType: 'hospital'
				},
				{
					placeId: '02',
					placeType: 'hospital'
				}
			];
			placeManager.getRegistrablePlaces.callsFake((callback) => callback(null, places));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `userManager.getUserByEmailWithMultipleLocaitons`
		itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally();

		// `placeManager.getRegistrablePlaces`
		itShouldCallPlaceManagerGetRegistrablePlacesNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `next`
		itShouldNotCallNext();

		// `res.render`
		itShouldCallResRenderNormally(false);
	});

	function stubDependencies() {
		sessionUserEmail = 'b@c.d';
		sessionUserLieuPratique = '01';
		sessionUserRole = roleTypes.GESTIONNAIREETABLISSEMENT;
		requestOptions = {
			session: {
				user: {
					email: sessionUserEmail,
					lieuPratique: sessionUserLieuPratique,
					role: sessionUserRole
				}
			}
		};
		user = {
			multipleLocations: [
				{
					placeId: "01",
					role: "gestInstallation",
					status: true
				},
				{
					placeId: "02",
					role: "gestInstallation",
					status: true
				}
			]
		};
		places = [
			{
				placeId: '01',
				placeType: 'hospital'
			},
			{
				placeId: '02',
				placeType: 'hospital'
			},
			{
				placeId: '03',
				placeType: 'clinic'
			}
		];

		sinon.stub(userManager, 'getUserByEmailWithMultipleLocations').callsFake((email, active, callback) => callback(null, user));
		sinon.stub(placeManager, 'getRegistrablePlaces').callsFake((callback) => callback(null, places));
	}

	function restoreDependencies() {
		userManager.getUserByEmailWithMultipleLocations.restore();
		placeManager.getRegistrablePlaces.restore();
	}


	// `userManager.getUserByEmailWithMultipleLocaitons`

	function itShouldCallUserManagerGetUserByEmailWithMultipleLocationsNormally() {
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' once`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations).to.have.been.calledOnce;
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with 3 arguments`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with matching type arguments`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.bool,
				sinon.match.func
			);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with the user email as first param`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args[0]).to.equal(sessionUserEmail);
		});
		it(`should call 'userManager.getUserByEmailWithMultipleLocations' with false as second param`, () => {
			expect(userManager.getUserByEmailWithMultipleLocations.getCall(0).args[1]).to.be.false;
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
		it(`should call 'placeManager.getRegistrablePlaces' with matching type argument`, () => {
			expect(placeManager.getRegistrablePlaces).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' prefix message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the user 'email'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserEmail));
		});
		it(`should call 'logger.log' with the user 'lieuPratique'`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserLieuPratique));
		});
	}

	function itShouldCallLoggerLogWithReorError() {
		it(`should call 'logger.log' twice`, () => {
			expect(logger.log).to.have.been.calledTwice;
		});
		it(`should call 'logger.log' with 'info' level on first call`, () => {
			expect(logger.log.getCall(0)).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' prefix message on first call`, () => {
			expect(logger.log.getCall(0)).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the user 'email' on first call`, () => {
			expect(logger.log.getCall(0)).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserEmail));
		});
		it(`should call 'logger.log' with the user 'lieuPratique' on first call`, () => {
			expect(logger.log.getCall(0)).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserLieuPratique));
		});
		it(`should call 'logger.log' with 'warn' level on second call`, () => {
			expect(logger.log.getCall(1)).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' prefix message on second call`, () => {
			expect(logger.log.getCall(1)).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the user 'email' on second call`, () => {
			expect(logger.log.getCall(1)).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserEmail));
		});
		it(`should call 'logger.log' with the user 'lieuPratique' on second call`, () => {
			expect(logger.log.getCall(1)).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserLieuPratique));
		});
	}

	// `res.render`

	function itShouldCallResRenderNormally(transferValid) {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with 2 params`, () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'res.render' with the pug file name`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('userLocationChangeRequest.pug');
		});
		const props = ['places', 'localizedUserRole', 'isCaptchaValidation', 'captchaSiteKey', 'emailRegEx', 'passwordRegEx', 'phoneNumber', 'extensionRegEx', 'firstNameLastNameRegEx'];
		props.forEach(prop => {
			it(`should call 'res.render' with property '${prop}'`, () => {
				expect(res.render.getCall(0).args[1]).to.have.property(prop).which.exist;
			});
		});
		it(`should call 'res.render' with property 'isTransferValid' being '${transferValid}'`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('isTransferValid').which.equals(transferValid);
		});
	}

	function itShouldNotCallResRender() {
		it(`should not call 'res.render'`, () => {
			expect(res.render).to.not.be.called;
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
		it(`should call 'next' with an error`, () => {
			expect(next.getCall(0).args[0]).to.be.instanceOf(Error);
		});
	}

	function itShouldCallNextWithReorError(code, status) {
		it(`should call 'next' once`, () => {
			expect(next).to.have.been.calledOnce;
		});
		it(`should call 'next' with REOR error`, () => {
			expect(next.getCall(0).args[0]).to.be.instanceOf(ReorientationError);
		});
		it(`should call 'next' with the error having code '${code}'`, () => {
			expect(next.getCall(0).args[0].code).to.equal(code);
		});
		it(`should call 'next' with the error having status '${status}'`, () => {
			expect(next.getCall(0).args[0].status).to.equal(status);
		});
	}
});
