'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;
const complaintManager = require('../../../../lib/complaintManager');
const placeManager = require('../../../../lib/placeManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const licenseTypes = require('../../../../lib/license').licenseTypes;
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const sut = require('../../../../routes/pages').scheduleGlobal;

describe('routes/pages.js .scheduleGlobal()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let req, res, next, error;
	let requestOptions, requestedRootPlaceId, requestedEtablissement, hospitalIds, requestedComplaintId, complaintRes, sessionUserLieuPratique, localizedComplaintRes, placesRes;

	describe(`when a \'trial\' requests an unauthorized complaint ID`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			error = new ReorientationError(
				errorCodes.NoSuchComplaint,
				'The requested complaint is not available',
				null,
				400
			);

			requestedComplaintId = '103';
			requestOptions.params.complaintId = requestedComplaintId;
			requestOptions.licenseType = licenseTypes.TRIAL;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.usesExternalSystems`
		itShouldNotCallPlaceManagerUsesExternalSystems();

		// `placeManager.hasDoctorRedirection`
		itShouldNotCallPlaceManagerHasDoctorRedirection();

		// `complaintManager.getComplaintById`
		itShouldNotCallComplaintManagerGetComplaintById();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldCallLoggerLogCorrectly();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.getPlaceById' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				null,
				'Some `placeManager.getPlaceById` error',
				null,
				123
			);

			placeManager.getPlaceById.callsFake((rootPlaceId, select, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldNotCallPlaceManagerUsesExternalSystems();

		// `placeManager.hasDoctorRedirection`
		itShouldNotCallPlaceManagerHasDoctorRedirection();

		// `complaintManager.getComplaintById`
		itShouldNotCallComplaintManagerGetComplaintById();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.usesExternalSystems' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				null,
				'Some `placeManager.hasDoctorRedirection` error',
				null,
				123
			);
			placeManager.usesExternalSystems.callsFake((hospitalIds, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldNotCallPlaceManagerHasDoctorRedirection();

		// `complaintManager.getComplaintById`
		itShouldNotCallComplaintManagerGetComplaintById();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.hasDoctorRedirection' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				null,
				'Some `placeManager.hasDoctorRedirection` error',
				null,
				123
			);

			placeManager.hasDoctorRedirection.callsFake((hospitalIds, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldNotCallComplaintManagerGetComplaintById();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when \'complaintManager.getComplaintById\' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				null,
				'Some \'complaintManager.getComplaintById\' error',
				null,
				500
			);

			complaintManager.getComplaintById.callsFake((complaintId, select, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);


		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'complaintManager.getComplaintById' returns a 'Not Found' error code`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = {
				code: 'Not found',
				message: 'Some `complaintManager.getComplaintById` error',
				status: 500
			};

			complaintManager.getComplaintById.callsFake((complaintId, select, callback) => callback(error));

			// expected error status
			error.status = 404;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithTypicalError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'complaintManager.getComplaintById' returns a random error code`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = {
				code: errorCodes.Unspecified,
				message: 'Some `complaintManager.getComplaintById` error',
				status: 123
			};

			complaintManager.getComplaintById.callsFake((complaintId, select, callback) => callback(error));

			// expected error status
			error.status = 500;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldNotCallComplaintManagerLocalizeComplaint();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithTypicalError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.getAllSectorsWithClinics' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			sessionUserLieuPratique = '12';
			requestedRootPlaceId = sessionUserLieuPratique;
			requestedEtablissement.placeId = sessionUserLieuPratique
			requestOptions.user.role = roleTypes.ADMIN;
			requestOptions.user.lieuPratique = sessionUserLieuPratique;

			error = new ReorientationError(
				null,
				'Some `placeManager.getAllSectorsWithClinics` error',
				null,
				123
			);

			placeManager.getAllSectorsWithClinics.callsFake((i18n, boolean, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`when 'placeManager.getSectorsWithClinics' returns an error`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();


			error = new ReorientationError(
				null,
				'Some `placeManager.getSectorsWithClinics` error',
				null,
				123
			);

			placeManager.getSectorsWithClinics.callsFake((lieuPratique, i18n, boolean, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldCallNextWithReorientationError();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldNotCallResRender();

	});

	describe(`usually when user is 'ADMIN'`, () => {

		before(() => {
			loggerHelper.reset();

			stubDependencies();

			sessionUserLieuPratique = '12';
			requestedRootPlaceId = sessionUserLieuPratique;
			requestedEtablissement.placeId = sessionUserLieuPratique
			requestOptions.user.role = roleTypes.ADMIN;
			requestOptions.user.lieuPratique = sessionUserLieuPratique;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally();

		// `placeManager.getSectorWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormally();

	});

	describe(`usually when user is other than 'ADMIN'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormally();
	});

	describe(`usually when user is other than 'ADMIN' - does not use external systems`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			placeManager.usesExternalSystems.callsFake((hospitalIds, callback) => callback(null, false));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldNotCallPlaceManagerHasDoctorRedirection();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormally();
	});

	describe(`usually when user is other than 'ADMIN' and pandemic mode is on, no suspected covid and complaint ID not in pandemic pathologies`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.reorPandemicMode = true;
			requestOptions.query = { complementaryComplaintId: 1 }; // other than 402

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormally();
	});

	describe(`usually when user is other than 'ADMIN' and pandemic mode is on, no suspected covid and complaint ID is in pandemic pathologies`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.reorPandemicMode = true;
			requestOptions.query = { complementaryComplaintId: 400 }; // other than 402

			localizedComplaintRes.complaintId = 204;	// 204 is in the pandemicPathologies
			complaintManager.localizeComplaint.returns(localizedComplaintRes);

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormallyWithAllTheClinic();
	});

	describe(`usually when user is other than 'ADMIN' and pandemic mode is on, suspected covid to true and complaint`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.reorPandemicMode = true;
			requestOptions.query = { complementaryComplaintId: 402 }; // must be 402

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormallyWithoutHomeClinics();
	});

	describe(`usually when user is other than 'ADMIN' and pandemic mode is on, suspected covid to true, complaint to 402 and a clinic supporting COVID and not being 'home'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.reorPandemicMode = true;
			requestOptions.query = { complementaryComplaintId: 402 }; // must be 402
			placesRes = [
				{
					placeId: 'xx',
					clinics: [],
					home: true,
					supportPandemic: true
				}, {
					placeId: 'yy',
					clinics: [],
					home: false,
					supportPandemic: false
				}, {
					placeId: 'zz',
					clinics: [],
					home: false,
					supportPandemic: true
				}, {
					placeId: 'rr',
					clinics: [],
					home: true,
					supportPandemic: false
				}
			];

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `placeManager.usesExternalSystems`
		itShouldCallPlaceManagerUsesExternalSystemsNormally();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormallyWithoutHomeClinics();
	});

	describe(`usually when user is other than 'ADMIN' or 'GESTIONNAIREETABLISSEMENT' and pandemic mode is on, suspected covid to true and complaint`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			requestOptions.reorPandemicMode = true;
			requestOptions.query = { complementaryComplaintId: 402 }; // must be 402
			requestOptions.user.role = roleTypes.GESTIONNAIREINSTALLATION;
			hospitalIds = [sessionUserLieuPratique];
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreDependencies);

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.hasDoctorRedirection`
		itShouldCallPlaceManagerHasDoctorRedirectionNormally();

		// `complaintManager.getComplaintById`
		itShouldCallComplaintManagerGetComplaintByIdNormally();

		// `complaintManager.localizeComplaint`
		itShouldCallComplaintManagerLocalizeComplaintNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `next`
		itShouldNotCallNext();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `res.render`
		itShouldCallResRenderNormallyWithoutHomeClinics();
	});

	function stubDependencies() {
		sessionUserLieuPratique = 'aa';
		requestedComplaintId = 'xxx';
		requestedRootPlaceId = sessionUserLieuPratique;
		hospitalIds = ['bb', 'cc'];
		requestedEtablissement = {
			placeId: sessionUserLieuPratique,
			childPlaces: hospitalIds
		};
		requestOptions = {
			params: {
				complaintId: requestedComplaintId
			},
			user: {
				role: roleTypes.GESTIONNAIREETABLISSEMENT,
				lieuPratique: sessionUserLieuPratique
			},
			licenseType: licenseTypes.FULL,
			reorPandemicMode: false
		};

		complaintRes = {
			id: requestedComplaintId
		};

		localizedComplaintRes = {
			name: 'some pathologie',
			complaintId: requestedComplaintId
		};

		placesRes = [{
			placeId: 'xx',
			clinics: [],
			home: false,
			supportPandemic: false
		}, {
			placeId: 'yy',
			clinics: [],
			home: false,
			supportPandemic: true
		}];
		sinon.stub(placeManager, 'getPlaceById').callsFake((rootPlaceId, select, i18n, callback) => callback(null, requestedEtablissement));
		sinon.stub(placeManager, 'usesExternalSystems').callsFake((hospitalIds, callback) => callback(null, true));
		sinon.stub(placeManager, 'hasDoctorRedirection').callsFake((hospitalIds, callback) => callback(null, true));
		sinon.stub(complaintManager, 'getComplaintById').callsFake((complaintId, select, callback) => callback(null, complaintRes));
		sinon.stub(complaintManager, 'localizeComplaint').returns(localizedComplaintRes);
		sinon.stub(placeManager, 'getAllSectorsWithClinics').callsFake((i18n, activeOnly, callback) => callback(null, placesRes));
		sinon.stub(placeManager, 'getSectorsWithClinics').callsFake((userPlaceId, i18n, activeOnly, callback) => callback(null, placesRes));
	}

	function restoreDependencies() {
		placeManager.getPlaceById.restore();
		placeManager.hasDoctorRedirection.restore();
		placeManager.usesExternalSystems.restore();
		complaintManager.getComplaintById.restore();
		complaintManager.localizeComplaint.restore();
		placeManager.getAllSectorsWithClinics.restore();
		placeManager.getSectorsWithClinics.restore();
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdNormally() {
		it('should call \'placeManager.getPlaceById\' once', () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it('should call \'placeManager.getPlaceById\' with 4 params', () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.be.lengthOf(4);
		});
		it('should call \'placeManager.getPlaceById\' with the requested \'rootPlaceId\'', () => {
			expect(placeManager.getPlaceById.getCall(0).args[0]).to.be.equal(requestedRootPlaceId);
		});
		it('should call \'placeManager.getPlaceById\' with a \'select\' that is null', () => {
			expect(placeManager.getPlaceById.getCall(0).args[1]).to.not.be.null;
		});
		it('should call \'placeManager.getPlaceById\' with a \'callback\'', () => {
			expect(placeManager.getPlaceById.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it('should not call \'placeManager.getPlaceById\'', () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}


	// `placeManager.usesExternalSystems`

	function itShouldCallPlaceManagerUsesExternalSystemsNormally() {
		it(`should call 'placeManager.usesExternalSystems' once`, () => {
			expect(placeManager.usesExternalSystems).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallPlaceManagerUsesExternalSystems() {
		it(`should not call 'placeManager.usesExternalSystems'`, () => {
			expect(placeManager.usesExternalSystems).to.have.not.been.called;
		});
	}


	// `placeManager.hasDoctorRedirection`

	function itShouldCallPlaceManagerHasDoctorRedirectionNormally() {
		it('should call \'placeManager.hasDoctorRedirection\' once', () => {
			expect(placeManager.hasDoctorRedirection).to.have.been.calledOnce;
		});
		it('should call \'placeManager.hasDoctorRedirection\' with 2 params', () => {
			expect(placeManager.hasDoctorRedirection.getCall(0).args).to.be.lengthOf(2);
		});
		it('should call \'placeManager.hasDoctorRedirection\' with the requested \'requestedHospitalIds\'', () => {
			expect(placeManager.hasDoctorRedirection.getCall(0).args[0]).which.deep.equals(hospitalIds);
		});
		it('should call \'placeManager.hasDoctorRedirection\' with a \'callback\'', () => {
			expect(placeManager.hasDoctorRedirection.getCall(0).args[1]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerHasDoctorRedirection() {
		it('should not call \'placeManager.hasDoctorRedirection\'', () => {
			expect(placeManager.hasDoctorRedirection).to.not.have.been.called;
		});
	}


	// `complaintManager.getComplaintById`

	function itShouldCallComplaintManagerGetComplaintByIdNormally() {
		it('should call \'complaintManager.getComplaintById\' once', () => {
			expect(complaintManager.getComplaintById).to.have.been.calledOnce;
		});
		it('should call \'complaintManager.getComplaintById\' with 3 params', () => {
			expect(complaintManager.getComplaintById.getCall(0).args).to.be.lengthOf(3);
		});
		it('should call \'complaintManager.getComplaintById\' with the requested \'complaintId\'', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[0]).to.be.equal(requestedComplaintId);
		});
		it('should call \'complaintManager.getComplaintById\' with a \'select\' that is null', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[1]).to.be.null;
		});
		it('should call \'complaintManager.getComplaintById\' with a \'callback\'', () => {
			expect(complaintManager.getComplaintById.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallComplaintManagerGetComplaintById() {
		it('should not call \'complaintManager.getComplaintById\'', () => {
			expect(complaintManager.getComplaintById).to.not.have.been.called;
		});
	}


	// `complaintManager.localizeComplaint`

	function itShouldCallComplaintManagerLocalizeComplaintNormally() {
		it('shoul call \'complaintManager.localizeComplaint\' once', () => {
			expect(complaintManager.localizeComplaint).to.have.been.calledOnce;
		});
		it('shoul call \'complaintManager.localizeComplaint\' with 2 params', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args).to.have.lengthOf(2);
		});
		it('shoul call \'complaintManager.localizeComplaint\' with the found complaint', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args[0]).to.equals(complaintRes);
		});
		it('shoul call \'complaintManager.localizeComplaint\' with locale (i18n)', () => {
			expect(complaintManager.localizeComplaint.getCall(0).args[1]).to.be.a('String');
		});
	}

	function itShouldNotCallComplaintManagerLocalizeComplaint() {
		it('should not call \'complaintManager.localizeComplaint\'', () => {
			expect(complaintManager.localizeComplaint).to.not.have.been.called;
		});
	}


	// `placeManager.getAllSectorsWithClinics`

	function itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally() {
		it('should call \'placeManager.getAllSectorsWithClinic\' once', () => {
			expect(placeManager.getAllSectorsWithClinics).to.have.been.calledOnce;
		});
		it('should call \'placeManager.getAllSectorsWithClinic\' with 3 params', () => {
			expect(placeManager.getAllSectorsWithClinics.getCall(0).args).to.have.lengthOf(3);
		});
		it('should call \'placeManager.getAllSectorsWithClinic\' with the good params', () => {
			expect(placeManager.getAllSectorsWithClinics).to.have.been.calledWith(
				sinon.match.any,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetAllSectorsWithClinics() {
		it('should not call \'placeManager.getAllSectorsWithClinic\'', () => {
			expect(placeManager.getAllSectorsWithClinics).to.not.have.been.called;
		});
	}


	// `placeManager.getSectorWithClinics`

	function itShouldCallPlaceManagerGetSectorsWithClinicsNormally() {
		it('should call \'placeManager.getSectorsWithClinic\' once', () => {
			expect(placeManager.getSectorsWithClinics).to.have.been.called;
		});
		it('should call \'placeManager.getSectorsWithClinic\' with 4 params', () => {
			expect(placeManager.getSectorsWithClinics.getCall(0).args).to.have.lengthOf(4);
		});
		it('should call \'placeManager.getSectorsWithClinic\' with the good params', () => {
			expect(placeManager.getSectorsWithClinics).to.have.been.calledWith(
				sessionUserLieuPratique,
				sinon.match.any,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetSectorsWithClinics() {
		it('should not call \'placeManager.getSectorsWithClinic\'', () => {
			expect(placeManager.getSectorsWithClinics).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldCallNextWithReorientationError() {
		_itShouldCallNextOnce();
		_itShouldCallNextWithReorientationErrorType();
		_itShouldCallNextWithErrorCode();
		_itShouldCallNextWithErrorMessage();
		_itShouldCallNextWithErrorStatus();
	}

	function itShouldCallNextWithTypicalError() {
		_itShouldCallNextOnce();
		_itShouldCallNextWithErrorCode();
		_itShouldCallNextWithErrorMessage();
		_itShouldCallNextWithErrorStatus();
	}

	function itShouldNotCallNext() {
		it('should not call \'next\'', () => {
			expect(next).to.not.have.been.called
		});
	}

	function _itShouldCallNextOnce() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
	}

	function _itShouldCallNextWithReorientationErrorType() {
		it('should call \'next\' with a ReorientationError', () => {
			expect(next.getCall(0).args[0]).to.be.instanceOf(ReorientationError);
		});
	}

	function _itShouldCallNextWithErrorCode() {
		it('should call \'next\' with the error code', function () {
			expect(next.getCall(0).args[0]).to.have.property('code').which.equals(error.code);
		});
	}

	function _itShouldCallNextWithErrorMessage() {
		it('should call \'next\' with the error message', function () {
			expect(next.getCall(0).args[0]).to.have.property('message').which.equals(error.message);
		});
	}

	function _itShouldCallNextWithErrorStatus() {
		it('should call \'next\' with the error status', function () {
			expect(next.getCall(0).args[0]).to.have.property('status').which.equals(error.status);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogCorrectly() {
		it('should call \'logger.log\' once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it('should call \'logger.log\' with 2 params', () => {
			expect(logger.log.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'logger.log\' with \'error\' level', () => {
			expect(logger.log).to.have.been.calledWith(
				'error',
				sinon.match.string
			);
		});
		it('should call \'logger.log\' with \'[Authorization]\' prefix message', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Authorization]')
			);
		});
		it('should call \'logger.log\' with the user \'lieuPratique\'', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(sessionUserLieuPratique)
			);
		});
		it('should call \'logger.log\' with the requested \'complaintId\'', () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(requestedComplaintId)
			);
		});
	}

	function itShouldNotCallLoggerLog() {
		it('should not call \'logger.log\'', () => {
			expect(logger.log).to.not.have.been.called;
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
		it('should call \'res.render\' with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('schedule.pug');
		});
		it('should call \'res.render\' with \'title\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(req.i18n.__('_SCHEDULE_TITLE'));
		});
		it('should call \'res.render\' with \'complaint\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('selectedComplaint').which.equals(localizedComplaintRes);
		});
		it('should call \'res.render\' with \'sectors\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('sectors').which.deep.equals(placesRes.filter(item => !item.supportPandemic));
		});
		it('should call \'res.render\' with \'languageCode\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('languageCode').which.is.a('String');
		});
	}

	function itShouldCallResRenderNormallyWithAllTheClinic() {
		it('should call \'res.render\' once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call \'res.render\' with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'res.render\' with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('schedule.pug');
		});
		it('should call \'res.render\' with \'title\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(req.i18n.__('_SCHEDULE_TITLE'));
		});
		it('should call \'res.render\' with \'complaint\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('selectedComplaint').which.equals(localizedComplaintRes);
		});
		it('should call \'res.render\' with \'sectors\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('sectors').which.deep.equals(placesRes);
		});
		it('should call \'res.render\' with \'languageCode\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('languageCode').which.is.a('String');
		});
	}

	function itShouldCallResRenderNormallyWithoutHomeClinics() {
		it('should call \'res.render\' once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call \'res.render\' with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'res.render\' with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('schedule.pug');
		});
		it('should call \'res.render\' with \'title\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.contains(req.i18n.__('_SCHEDULE_TITLE'));
		});
		it('should call \'res.render\' with \'complaint\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('selectedComplaint').which.equals(localizedComplaintRes);
		});
		it('should call \'res.render\' with \'sectors\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('sectors').which.deep.equals(placesRes.filter(sector =>
				sector.clinics.some(clinic => clinic.supportPandemic && !clinic.home))
				.map(sector => {
					return Object.assign({}, sector, { clinics: sector.clinics.filter(clinic => clinic.supportPandemic && !clinic.home) });
				}));
		});
		it('should call \'res.render\' with \'languageCode\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('languageCode').which.is.a('String');
		});
	}

	function itShouldNotCallResRender() {
		it('should not call \'res.render\'', function () {
			expect(res.render).to.not.be.called;
		});
	}

});
