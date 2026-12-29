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
const i18n = require('../../../translationHelper').i18n;

// Libraries
const logger = require('../../../../lib/logger');
const licenseTypes = require('../../../../lib/license').licenseTypes;
const trialComplaints = require('../../../../lib/trialPathologies');
const ReorientationError = require('../../../../lib/ReorientationError');
const RDV_TYPES = require('../../../../lib/rdvTypes').RDV_TYPES;
const errorCodes = require('../../../../lib/errorCodes');
const placeTypes = require('../../../../lib/placeTypes');
const sectorManager = require('../../../../lib/sectorManager');
const rdvManager = require('../../../../lib/rdvManager');
const placeManager = require('../../../../lib/placeManager');

// System under test
const { roleTypes } = require('../../../../lib/roles');
const sut = require('../../../../routes/rdvs').takeRDV;

describe('routes/rdvs.js .takeRDV()', () => {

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
	let targetPlaceId, sessionUserLieuPratique, userEmail, rdvDate, complaintName, complaintId, requestOptions, responseOptions, patient, appointmentType, suspectedCovid;
	let rootPlace, hospitals, sectors;
	let tzid = "America/New_York";

	const testData = [	// Each possible error.
		{
			errorCode: 'TimeSlotUnavailable',
			resSendMessage: '_INFO_RENDEZ_VOUS_TIMESLOT_UNAVAILABLE',
			resSendType: '_INFO_TOAST_TYPE_UNAVAILABLE',
			status: 404
		},
		{
			errorCode: 'AlreadyTaken',
			resSendMessage: '_INFO_RENDEZ_VOUS_TIMESLOT_ALREADY_TAKEN',
			resSendType: '_INFO_TOAST_TYPE_CONFLICT',
			status: 409
		},
		{
			errorCode: 'PathologyIsExcluded',
			resSendMessage: '_INFO_RENDEZ_VOUS_TIMESLOT_EXCLUDED_PATHO',
			resSendType: '_INFO_TOAST_TYPE_CONFLICT',
			status: 409
		},
		{
			errorCode: 'anything',
			resSendMessage: '_INFO_UNKNOWN_ERROR',
			resSendType: '_INFO_TOAST_TYPE_ERROR',
			status: 500
		}
	];

	testData.forEach((item) => {
		describe(`when 'rdvManager.addRdv' returns a '${ item.errorCode }' error code`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

				error = new Error(`some ${item.errorCode} error`);
				error.code = item.errorCode;

				rdvManager.addRdv.callsFake((newRdv, tzid, i18n, callback) => callback(error));

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.isPlaceActive`
			itShouldCallPlaceManagerIsPlaceActiveNormally();

			// `placeManager.isPlacePandemic`
			itShouldCallPlaceManagerIsPlacePandemicNormally();

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdNormally();

			// `rdvManager.addRdv`
			itShouldCallRdvManagerAddRdvWithGoodParams();

			// `logger.log`
			itShouldCallLoggerLogWithError();

			// `res.send`
			itShouldCallResSendWithError(item.resSendMessage, item.resSendType);

			// `res.status`
			itShouldCallResStatusWith(item.status);

		});
	});

	describe(`when 'rdvManager.addRdv' raises a RecorientationError patientLimitReach`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			// expected error
			error = new ReorientationError(
				errorCodes.PatientLimitReach,
				'Patient limit reach for clinic with id xx',
				i18n.__('_ERR_PATIENT_LIMIT_REACH'),
				409
			);

			rdvManager.addRdv.callsFake((newRdv, tzid, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldCallPlaceManagerIsPlacePandemicNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.addRdv`
		itShouldCallRdvManagerAddRdvWithGoodParams();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithError('_ERR_PATIENT_LIMIT_REACH', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(409);
	});

	describe(`usually on 'full' mode`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldCallPlaceManagerIsPlacePandemicNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.addRdv`
		itShouldCallRdvManagerAddRdvWithGoodParams();

		it('should call `rdvManager.addRdv` with `newRdv` which contains the clinic id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('idClinic').which.equals(targetPlaceId);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv complaint id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('appointmentType').which.equals(appointmentType);
		});
		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`usually on 'trial' mode`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			requestOptions.licenseType = licenseTypes.TRIAL
			complaintId = trialComplaints[0];
			requestOptions.body.complaint.complaintId = complaintId;

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldCallPlaceManagerIsPlacePandemicNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.addRdv`
		itShouldCallRdvManagerAddRdvWithGoodParams();

		it('should call `rdvManager.addRdv` with `newRdv` which contains the clinic id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('idClinic').which.equals(targetPlaceId);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv complaint id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('appointmentType').which.equals(appointmentType);
		});
		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`usually on appointment with missing clinicId`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			complaintId = trialComplaints[0];
			requestOptions.body.complaint.complaintId = complaintId;
			requestOptions.body.idClinic = '';

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.isPlacePandemic`
		itShouldNotCallPlaceManagerIsPlacePandemic();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById(1);

		// `rdvManager.addRdv`
		itShouldCallRdvManagerAddRdvWithGoodParams();
		it('should call `rdvManager.addRdv` with `newRdv` which contains the clinic id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('idClinic').which.equals(null);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv complaint id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('appointmentType').which.equals(RDV_TYPES.OTHERS);
		});
		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`when a 'trial' requests an unauthorized complaint ID`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			requestOptions.licenseType = licenseTypes.TRIAL
			complaintId = '103';
			requestOptions.body.complaint.complaintId = complaintId;

			// expected error
			error = new ReorientationError(
				errorCodes.NoSuchComplaint,
				'The requested complaint is not available',
				null,
				400
			);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldNotCallPlaceManagerIsPlaceActive();

		// `placeManager.isPlacePandemic`
		itShouldNotCallPlaceManagerIsPlacePandemic();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById(1);

		// `rdvManager.addRdv`
		itShouldNotCallRdvManagerAddRdv();

		// `logger.log`
		itShouldCallLoggerLogWithLicenseErrorAndNoComplaintFoundError();

		// `res.send`
		itShouldCallResSendWithReorientationError('_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when 'placeManager.isPlaceActive' returns an inactive place`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			// expected error
			error = new ReorientationError(
				errorCodes.InactivePlace,
				'Requested place was either not found or inactive.',
				null,
				400
			);

			placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(null, false));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldNotCallPlaceManagerIsPlacePandemic();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById(1);

		// `rdvManager.addRdv`
		itShouldNotCallRdvManagerAddRdv();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithError('_ERR_PLACE_INACTIVE', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when rdv requested is not pandemic, 'placeManager.isPlacePandemic' should be skipped`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			requestOptions.body.suspectedCovid = 'false';
			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldNotCallPlaceManagerIsPlacePandemic();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.addRdv`
		itShouldCallRdvManagerAddRdvWithGoodParams();

		it('should call `rdvManager.addRdv` with `newRdv` which contains the clinic id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('idClinic').which.equals(targetPlaceId);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv complaint id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('appointmentType').which.equals(appointmentType);
		});
		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.send`
		itShouldCallResSendNormally();
	});

	describe(`when the pandemic mode is off but a pandemic case is requested`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			// expected error
			error = new ReorientationError(
				errorCodes.PandemicDeactivated,
				'The system does not currently support pandemic cases.',
				null,
				403
			);

			req = mockReq(requestOptions);

			responseOptions.locals.reorPandemicMode = false;
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldNotCallPlaceManagerIsPlacePandemic();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById(1);

		// `rdvManager.addRdv`
		itShouldNotCallRdvManagerAddRdv();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithError('_ERR_PANDEMIC_DEACTIVATED', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(403);
	});

	describe(`when 'placeManager.isPlacePandemic'raises a RecorientationError UnsupportedPandemicPlace`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, options, i18n, callback) => callback(null, {appointmentType: appointmentType}));

			// expected error
			error = new ReorientationError(
				errorCodes.UnsupportedPandemicPlace,
				'Requested place does not support pandemic cases.',
				null,
				400
			);

			placeManager.isPlacePandemic.callsFake((clinicId, callback) => callback(null, false));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.isPlacePandemic`
		itShouldCallPlaceManagerIsPlacePandemicNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById(1);

		// `rdvManager.addRdv`
		itShouldNotCallRdvManagerAddRdv();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithError('_ERR_PLACE_UNSUPPORTED_PANDEMIC', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	describe(`when 'placeManager.getPlaceById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// expected error
			error = new Error(`some 'placeManager.getPlaceById' error`);
			placeManager.getPlaceById.onCall(1).callsFake((clinicId, select, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.addRdv`
		itShouldNotCallRdvManagerAddRdv();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(500);
	});

	describe(`when clinic is not a member of sectors raises a RecorientationError NoSuchConfiguredSector`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			//remove sector in which clinic belong
			sectors = sectors.filter(item => item.sectorId !== 1);

			// expected error
			error = new ReorientationError(
				errorCodes.NoSuchConfiguredSector,
				'The clinic is not a member of the configured sectors.',
				null,
				400);

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.isPlaceActive`
		itShouldCallPlaceManagerIsPlaceActiveNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.addRdv`
		itShouldNotCallRdvManagerAddRdv();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();

		// `res.send`
		itShouldCallResSendWithError('_ERR_CONFIGURED_SECTORS', '_INFO_TOAST_TYPE_ERROR');

		// `res.status`
		itShouldCallResStatusWith(400);
	});

	function stubDependencies() {
		targetPlaceId = '11';
		sessionUserLieuPratique = '10';
		userEmail = 'abc.def@ghij.klm';
		rdvDate = '2019-01-01';
		complaintName = 'complaint';
		complaintId = '100';
		appointmentType = RDV_TYPES.REGULAR;
		suspectedCovid = 'true';

		responseOptions = {
			locals: {
				reorPandemicMode : true
			}
		}

		requestOptions = {
			params: { },
			body: {
				idClinic:  targetPlaceId,
				date : rdvDate,
				complaint : {
					name: complaintName,
					complaintId: complaintId
				},
				suspectedCovid: suspectedCovid
			},
			session: {
				user: {
					lieuPratique: sessionUserLieuPratique,
					role: roleTypes.INFTRIAGE,
				}
			},
			user: {
				lieuPratique: sessionUserLieuPratique,
				email: userEmail,
				institution: {
					timezone: "America/New_York"
				}
			},
			licenseType: licenseTypes.FULL
		};

		patient = {
			idPatient: 'aa'
		}

		rootPlace = {
			placeId: '01',
			childPlaces: ['10']
		}
		hospitals = [{
			placeId: '10',
			placeType: placeTypes.hospital,
			name: 'some name',
			description: 'some description',
			address: 'some address',
			formattedAddress: 'some formattedAddress',
			location: { type: 'Point', coordinates: [-73.00, 45.00] },
		}]
		sectors = [
			{
				sectorId: 1,
				clinicIds: ['11'],
				supportPandemic: false
			},
			{
				sectorId: 2,
				clinicIds: ['21'],
				supportPandemic: false
			},
			{
				sectorId: 3,
				clinicIds: ['31'],
				supportPandemic: false
			},
		]
		sinon.stub(rdvManager, 'addRdv').callsFake((newRdv, tzid, i18n, callback) => callback(null, patient));
		sinon.stub(placeManager, 'isPlaceActive').callsFake((clinicId, callback) => callback(null, true));
		sinon.stub(placeManager, 'isPlacePandemic').callsFake((clinicId, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesByTypes').callsFake((placesType, select, sort, callback) => callback(null, hospitals));
		sinon.stub(placeManager, 'getPlaceById').callsFake((clinicId, select, i18n, callback) => callback(null, rootPlace));
		sinon.stub(placeManager, 'getPlacesById').callsFake((placeIds, select, sort, callback) => callback(null, hospitals));
		sinon.stub(sectorManager, 'getSectorsById').callsFake((sectorIds, select, sort, callback) => callback(null, sectors));
	}

	function restoresAllStubs() {
		rdvManager.addRdv.restore();
		placeManager.isPlaceActive.restore();
		placeManager.isPlacePandemic.restore();
		placeManager.getPlaceById.restore();
		placeManager.getPlacesByTypes.restore();
		placeManager.getPlacesById.restore();
		sectorManager.getSectorsById.restore();
	}

	// `placeManager.isPlaceActive`

	function itShouldCallPlaceManagerIsPlaceActiveNormally() {
		it('should call `placeManager.isPlaceActive` once', () => {
			expect(placeManager.isPlaceActive).to.have.been.calledOnce;
		});
		it('should call `placeManager.isPlaceActive` with 2 params', () => {
			expect(placeManager.isPlaceActive.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `placeManager.isPlaceActive` with the `clinicId` as first param', () => {
			expect(placeManager.isPlaceActive.getCall(0).args[0]).to.equal(targetPlaceId);
		});
		it('should call `placeManager.isPlaceActive` with `callback` as second param', () => {
			expect(placeManager.isPlaceActive.getCall(0).args[1]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerIsPlaceActive() {
		it('should not call `placeManager.isPlaceActive` ', () => {
			expect(placeManager.isPlaceActive).to.not.have.been.called;
		});
	}

	// `placeManager.isPlacePandemic`

	function itShouldCallPlaceManagerIsPlacePandemicNormally() {
		it('should call `placeManager.isPlacePandemic` once', () => {
			expect(placeManager.isPlacePandemic).to.have.been.calledOnce;
		});
		it('should call `placeManager.isPlacePandemic` with 2 params', () => {
			expect(placeManager.isPlacePandemic.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `placeManager.isPlacePandemic` with the `clinicId` as first param', () => {
			expect(placeManager.isPlacePandemic.getCall(0).args[0]).to.equal(targetPlaceId);
		});
		it('should call `placeManager.isPlacePandemic` with `callback` as second param', () => {
			expect(placeManager.isPlacePandemic.getCall(0).args[1]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerIsPlacePandemic() {
		it('should not call `placeManager.isPlacePandemic` ', () => {
			expect(placeManager.isPlacePandemic).to.not.have.been.called;
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdNormally() {
		it(`should call 'placeManager.getPlaceById' on second call`, () => {
			expect(placeManager.getPlaceById).to.have.been.called;
		})
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with the 'lieupratique' as first param`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[0]).to.equal(sessionUserLieuPratique);
		});
		it(`should call 'placeManager.getPlaceById' with selec object as second param`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[1]).to.be.an('Object');
		});
		it(`should call 'placeManager.getPlaceById' with 'callback' as fourth param`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldNotCallPlaceManagerGetPlaceById(call) {
		it(`should not call 'placeManager.getPlaceById' on call ${call}`, () => {
			if (call === 1){
				expect(placeManager.getPlaceById).to.not.have.been.calledTwice;
			} else {
				expect(placeManager.getPlaceById).to.not.have.been.called;
			}
		});
	}


	// `rdvManager.addRdv`

	function itShouldCallRdvManagerAddRdvWithGoodParams() {
		it('should call `rdvManager.addRdv` once', () => {
			expect(rdvManager.addRdv).to.have.been.calledOnce;
		});
		it('should call `rdvManager.addRdv` with 4 params', () => {
			expect(rdvManager.addRdv.getCall(0).args).to.be.lengthOf(4);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the user lieuPratique', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('idPlaceCreator').which.equals(sessionUserLieuPratique);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the user\'s email', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('idCreator').which.equals(userEmail);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv time', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('rdvTime').which.equals(rdvDate);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv complaint', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('rdvComplaint').which.equals(complaintName);
		});
		it('should call `rdvManager.addRdv` with `newRdv` which contains the rdv complaint id', () => {
			expect(rdvManager.addRdv.getCall(0).args[0]).to.have.ownProperty('rdvComplaintId').which.equals(complaintId);
		});
		it('should call `rdvManager.addRdv` with a tzid', () => {
			expect(rdvManager.addRdv.getCall(0).args[1]).to.be.a('string').which.equals(tzid);
		});
		it('should call `rdvManager.addRdv` with i18n', () => {
			expect(rdvManager.addRdv.getCall(0).args[2]).to.be.a('Object');
		});
		it('should call `rdvManager.addRdv` with a callback that has 2 params', () => {
			expect(rdvManager.addRdv.getCall(0).args[3]).to.be.a('Function').of.length(2);
		});
	}

	function itShouldNotCallRdvManagerAddRdv() {
		it('should not call `rdvManager.addRdv`', () => {
			expect(rdvManager.addRdv).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogNormally() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevelOnCall('info', 0);
		_itShouldCallLoggerLogWithRDVMsgPrefixOnCall(0);
		_itShouldCallLoggerLogWithPatientIdOnCall(0);
		_itShouldCallLoggerLogWithCreatorIdOnCall(0);
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevelOnCall('error', 0);
		_itShouldCallLoggerLogWithRDVMsgPrefixOnCall(0);
	}

	function itShouldCallLoggerLogWithReorError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevelOnCall('warn', 0);
		_itShouldCallLoggerLogWithRDVMsgPrefixOnCall(0);
		_itShouldCallLoggerLogWithClinicIdOnCall(0);
		_itShouldCallLoggerLogWithErrorMessageOnCall(0);
		_itShouldCallLoggerLogWithErrorCodeOnCall(0);
	}

	function itShouldCallLoggerLogWithLicenseErrorAndNoComplaintFoundError() {
		_itShouldCallLoggerLogTwice();
		_itShouldCallLoggerLogWithLevelOnCall('error', 0);
		_itShouldCallLoggerLogWithLevelOnCall('warn', 1);
		_itShouldCallLoggerLogWithAuthorizationMsgPrefixOnCall(0);
		_itShouldCallLoggerLogWithUserLieuPratiqueOnCall(0);
		_itShouldCallLoggerLogWithRequestedComplaintIdOnCall(0);
		_itShouldCallLoggerLogWithRDVMsgPrefixOnCall(1);
	}

	function _itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}
	function _itShouldCallLoggerLogTwice() {
		it('should call `logger.log` twice', () => {
			expect(logger.log).to.have.been.calledTwice;
		});
	}
	function _itShouldCallLoggerLogWithLevelOnCall(level, callNb) {
		it(`should call "logger.log" with a "${ level }" level on first call`, () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(level, sinon.match.string);
		});
	}
	function _itShouldCallLoggerLogWithRDVMsgPrefixOnCall(callNb) {
		it('should call `logger.log` with `[RDV]` message prefix on first call', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
	}
	function _itShouldCallLoggerLogWithAuthorizationMsgPrefixOnCall(callNb) {
		it('should call `logger.log` with `[Authorization]` message prefix on first call', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match('[Authorization]'));
		});
	}
	function _itShouldCallLoggerLogWithPatientIdOnCall(callNb) {
		it('should call `logger.log` with the patient id (new rdv id) on first call', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(patient.idPatient));
		});
	}
	function _itShouldCallLoggerLogWithCreatorIdOnCall(callNb) {
		it('should call `logger.log` with the user id (the rdv creator\'s id) on first call', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
	}
	function _itShouldCallLoggerLogWithUserLieuPratiqueOnCall(callNb) {
		it('should call `logger.log` with the user `lieuPratique`', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(sessionUserLieuPratique));
		});
	}
	function _itShouldCallLoggerLogWithRequestedComplaintIdOnCall(callNb) {
		it('should call `logger.log` with the requested `complaintId` on first call', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(complaintId));
		});
	}
	function _itShouldCallLoggerLogWithClinicIdOnCall(callNb) {
		it('should call `logger.log` with the clinic id', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}
	function _itShouldCallLoggerLogWithErrorMessageOnCall(callNb) {
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}
	function _itShouldCallLoggerLogWithErrorCodeOnCall(callNb) {
		it('should call `logger.log` with `error.code`', () => {
			expect(logger.log.getCall(callNb)).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithResponseObj();
		_itShouldCallResSendWithResponseWhichContainsMessage('_INFO_RENDEZ_VOUS_TAKEN');
		_itShouldCallResSendWithResponseWhichContainsType('_INFO_TOAST_TYPE_SUCCESS');
		_itShouldCallResSendWithResponseWhichContainsPatientId();
	}

	function itShouldCallResSendWithError(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function itShouldCallResSendWithReorientationError( type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithErrorMessage();
		_itShouldCallResSendWithType(type);
	}

	function _itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithResponseObj() {
		it('should call `res.send` with `response` object', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('response');
		});
	}

	function _itShouldCallResSendWithResponseWhichContainsMessage(msg) {
		it('should call `res.send` with `response` which contains a message', () => {
			expect(res.send.getCall(0).args[0].response).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithErrorMessage() {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(error.localizedMessage);
		});
	}

	function _itShouldCallResSendWithResponseWhichContainsType(type) {
		it('should call `res.send` with `response` which contains a type', () => {
			expect(res.send.getCall(0).args[0].response).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}

	function _itShouldCallResSendWithType(type) {
		it('should call `res.send` with `response` which contains a type', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}

	function _itShouldCallResSendWithResponseWhichContainsPatientId() {
		it('should call `res.send` with `response` which contains the patient\'s id (new rdv id)', () => {
			expect(res.send.getCall(0).args[0].response).to.have.property('idPatient').which.equals(patient.idPatient);
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call "res.status" with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

	function itShouldRespondWithStatus(status) {
		it('should respond with a ' + status + ' status', () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function itShouldCallResSendWithReorientationErrorMsg(code, key) {
		it('should call `res.send` with an error message', () => {
			expect(res.send).to.have.been.calledWith({
				code: code,
				message: req.i18n.__(key),
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			});
		});
	}
});
