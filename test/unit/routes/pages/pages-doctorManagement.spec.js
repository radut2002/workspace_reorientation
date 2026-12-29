'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;

// Librairies
require('dotenv').config();
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const doctorManager = require('../../../../lib/doctorManager');
const placeManager = require('../../../../lib/placeManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').doctorManagement;

describe('routes/pages.js .placeManagement()', () => {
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
	let requestOptions, sessionUserLieuPratique, doctorsRes, rootPlaceId, etablissement, userEmail;

	describe(`when 'REOR_PARTNER_DOCTORS_MODE' set to false it raises an error`, () => {
		before(() => {
			stubDependencies();

			process.env.REOR_PARTNER_DOCTORS_MODE = false;
			error = new ReorientationError(
				errorCodes.UnavailablePartnerDoctorMode,
				'The requested partner doctor page is not available',
				i18n.__('_ERR_UNAVAILABLE_PARTNER_DOCTOR_PAGE'),
				400
			);

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `doctorManager.getDoctors`
		itShouldNotCallDoctorManagerGetDoctors();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.getPlaceById' raises an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error('Some `placeManager.getPlaceById` error.');
			placeManager.getPlaceById
				.callsFake((placeIds, select, i18n, callback)  => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `doctorManager.getDoctors`
		itShouldNotCallDoctorManagerGetDoctors();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'doctorManager.getDoctors' raises an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error('Some `placeManager.getDoctors` error.');
			doctorManager.getDoctors
				.callsFake((search, hospitalIds, select, sort, callback)  => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `doctorManager.getDoctors`
		itShouldCallDoctorManagerGetDoctorsNormally();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.getPlacesByTypes' raises an error`, () => {
		before(() => {
			stubDependencies();
			requestOptions.user.role =  roleTypes.ADMIN;

			error = new Error('Some `placeManager.getPlacesByTypes` error.');
			placeManager.getPlacesByTypes
				.callsFake((placeTypes, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `doctorManager.getDoctors`
		itShouldCallDoctorManagerGetDoctorsNormally();

		// `placeManager.getPlacesByTypes`
		itShouldCallPlaceManagerGetPlacesByTypesNormally();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.getPlacesById' raises an error`, () => {
		before(() => {
			stubDependencies();

			error = new Error('Some `placeManager.getPlacesById` error.');
			placeManager.getPlacesById
				.callsFake((placeTypes, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `doctorManager.getDoctors`
		itShouldCallDoctorManagerGetDoctorsNormally();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldCallNextWithError();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`usually with a role admin`, () => {
		before(() => {
			stubDependencies();
			requestOptions.user.role =  roleTypes.ADMIN;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `doctorManager.getDoctors`
		itShouldCallDoctorManagerGetDoctorsNormally();

		// `placeManager.getPlacesByTypes`
		itShouldCallPlaceManagerGetPlacesByTypesNormally();

		// `placeManager.getPlacesById`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldCallResRenderNormally();

	});

	describe(`usually with a role GESTINSTALLATION`, () => {
		before(() => {
			stubDependencies();
			requestOptions.user.role =  roleTypes.GESTIONNAIREINSTALLATION;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `doctorManager.getDoctors`
		itShouldCallDoctorManagerGetDoctorsNormally();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldCallResRenderNormally();

	});

	describe(`usually with a role GESTETABLISSEMENT`, () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `doctorManager.getDoctors`
		itShouldCallDoctorManagerGetDoctorsNormally();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.render`
		itShouldCallResRenderNormally();

	});

	function stubDependencies() {
		process.env.REOR_PARTNER_DOCTORS_MODE = true;
		rootPlaceId = 'xx';
		sessionUserLieuPratique = 'aa';
		userEmail = 'email@zzz.org';
		etablissement = {
			placeId: rootPlaceId,
			childPlaces: [ 'aa', 'bb', 'cc']
		};
		requestOptions = {
			user: {
				role: roleTypes.GESTIONNAIREETABLISSEMENT,
				lieuPratique: sessionUserLieuPratique,
				email: userEmail
			}
		};

		doctorsRes = [
			{
				name: 'Doctor A'
			},
			{
				name: 'Doctor B'
			}
		];

		sinon.stub(placeManager, 'getPlaceById').callsFake((placeIds, select, i18n, callback) => callback(null, etablissement));
		sinon.stub(doctorManager, 'getDoctors').callsFake((search, hospitalIds, select, sort, callback) => callback(null, doctorsRes));
		sinon.stub(placeManager, 'getPlacesByTypes').callsFake((placeTypes, select, sort, callback) => callback(null, []));
		sinon.stub(placeManager, 'getPlacesById').callsFake((hospitalIds, select, sort, callback) => callback(null, []));
	}

	function restoresAllStubs() {
		placeManager.getPlaceById.restore();
		doctorManager.getDoctors.restore();
		placeManager.getPlacesByTypes.restore();
		placeManager.getPlacesById.restore();
	}

	// `placeManager.getPlaceById`

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it(`should not call 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlaceByIdNormally() {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
	}

	// `doctorManager.getDoctors`

	function itShouldNotCallDoctorManagerGetDoctors() {
		it(`should not call 'doctorManager.getDoctors'`, () => {
			expect(doctorManager.getDoctors).to.not.have.been.called;
		});
	}

	function itShouldCallDoctorManagerGetDoctorsNormally() {
		it(`should call 'doctorManager.getDoctors' once`, () => {
			expect(doctorManager.getDoctors).to.have.been.calledOnce;
		});
		it(`should call 'doctorManager.getDoctors' with 5 params`, () => {
			expect(doctorManager.getDoctors.getCall(0).args).to.have.lengthOf(5);
		});
	}

	// `placeManager.getPlacesByTypes`

	function itShouldNotCallPlaceManagerGetPlacesByTypes() {
		it(`should not call 'placeManager.getPlacesByTypes'`, () => {
			expect(placeManager.getPlacesByTypes).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByTypesNormally() {
		it(`should call 'placeManager.getPlacesByTypes' once`, () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesByTypes' with 4 params`, () => {
			expect(placeManager.getPlacesByTypes.getCall(0).args).to.have.lengthOf(4);
		});
	}


	// `placeManager.getPlacesById`

	function itShouldNotCallPlaceManagerGetPlacesById() {
		it(`should not call 'placeManager.getPlacesById'`, () => {
			expect(placeManager.getPlacesById).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByIdNormally() {
		it(`should call 'placeManager.getPlacesById' once`, () => {
			expect(placeManager.getPlacesById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesById' with 4 params`, () => {
			expect(placeManager.getPlacesById.getCall(0).args).to.have.lengthOf(4);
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
		it('should call \'next\' with the error', () => {
			expect(next.getCall(0).args[0]).to.deep.equal(error);
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		it('should call \'logger.info\' once', () => {
			expect(logger.log).to.have.been.called;
		});
		it('should call \'logger.info\' with 2 params', () => {
			expect(logger.log.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'logger.log\' with \'info\' level', () => {
			expect(logger.log).to.have.been.calledWith(
				'info',
				sinon.match.string
			);
		});
		it('should call \'logger.log\' with \'[Doctors]\' prefix message', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Doctors]')
			);
		});
		it('should call \'logger.log\' with the user \'email\'', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(userEmail)
			);
		});
		it('should call \'logger.log\' with the user \'lieuPratique\'', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(sessionUserLieuPratique)
			);
		});
	}


	// `res.render`

	function itShouldCallResRenderNormally() {
		it('should call \'res.render\' once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call \'res.render\' with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
	}

	function itShouldNotCallResRender() {
		it('should not call \'res.render\'', function () {
			expect(res.render).to.not.be.called;
		});
	}
});
