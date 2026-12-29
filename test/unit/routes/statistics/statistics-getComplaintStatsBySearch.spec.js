'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Libraries
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;
const mockReq = require('../../../requestHelper').mockReq;

// Lirairies
const placeManager = require('../../../../lib/placeManager');
const searchManager = require('../../../../lib/searchManager');
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const APPT_DESTINATION = require('../../../../lib/apptDestination').APPT_DESTINATION;
const roleTypes = require('../../../../lib/roles').roleTypes;
const RDV_STATUSES = require('../../../../lib/rdvManager').RDV_STATUSES;
const licenseTypes = require('../../../../lib/license').licenseTypes;
const moment = require('moment-timezone');

// System under test
const sut = require('../../../../routes/statistics').getComplaintStatsBySearch;

describe('routes/statistics.getComplaintStatsBySearch()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const userPlaceId = '99';
	const userEmail = 'user@reorientation.com';
	const institutionIds = [ 'i1' ];
	const hospitalIds = [ 'h1', 'h2' ];
	const clinicIds = [ 'c1', 'c2', 'c3' ];
	const statuses = [ RDV_STATUSES.SEEN, RDV_STATUSES.RETURNED ];
	const result = [
		{ complaintId: 101, complaint: 'complaint', total: 30, seen: 20, returned: 1}
	];
	const isTrialMode = false;
	const tzid = "America/New_York";
	let requestOptions, req, res, next, error, caseType, dates, userRole;

	describe(`when payload is invalid`, () => {
		describe('when payload is null', () => {
			before(() => {
				stubDependencies();

				requestOptions.body = null;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldNotCallPlaceManagerGetRootPlaceId();

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `searchManager.getComplaintStatsBySearch`
			itShouldNotCallSearchManagerGetComplaintStatsBySearch();

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.send`
			itShouldCallResSendWithInvalidPayloadError('_COMMON_MISSING_REQUEST_BODY');

			// `res.json``
			itShouldNotCallResJson();

			// `logger.log`
			itShouldCallLoggerLogWithAnInvalidPayloadError('request body');
		});

		describe(`when 'places'`, () => {
			describe('is missing the \'places\' property', () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.places;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places');
			});

			describe('is missing the \'places.chs\' property', () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.places.chs;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});

			describe('has \'chs\' which isn\'t an array', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.chs = 'hx';

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});

			describe('has \'chs\' which is empty', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.chs = [];

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});

			describe('is missing the \'places.clinics\' property', () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.places.clinics;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_CLINICS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.clinics');
			});

			describe('has \'clinics\' which is not an array', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.clinics = 'cx';

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_CLINICS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.clinics');
			});

			describe('has \'clinics\' which is empty', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.clinics = [];

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_CLINICS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.clinics');
			});

			describe('when user role is \'GESTINSTALLATION\' and \'places.chs\' contains more elements than the `lieuPratique` of the user', () => {
				before(() => {
					stubDependencies();

					requestOptions.user.role = roleTypes.GESTIONNAIREINSTALLATION;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});

			describe('when user role is \'GESTINSTALLATION\' and payload \'places.chs\' contains one element and is not the \'lieuPratique\' of the user', () => {
				before(() => {
					stubDependencies();

					requestOptions.user.role = roleTypes.GESTIONNAIREINSTALLATION;
					requestOptions.body.places.chs = ['h99'];

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});
		});

		describe(`when 'status`, () => {
			describe('is missing', () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.status;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_STATUSES_PANEL_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('status');
			});

			describe('is not an array', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.status = RDV_STATUSES.SEEN;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_STATUSES_PANEL_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('status');
			});

			describe('is empty', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.status = [];

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_STATUSES_PANEL_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('status');
			});
		});

		describe(`when 'dates'`, () => {
			describe(`is missing`, () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.dates;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_DATES_PANEL_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates');
			});

			describe(`is missing 'dateFrom'`, () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.dates.dateFrom;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_DATE_FROM');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates.dateFrom');
			});

			describe(`is missing 'dateTo'`, () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.dates.dateTo;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_DATE_TO');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates.dateTo');
			});
			describe(`has 'dateTo' before 'dateFrom`, () => {
				before(() => {
					stubDependencies();

					requestOptions.body.dates.dateTo = moment().subtract(3, 'day');
					requestOptions.body.dates.dateFrom = moment();

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_DATES_PANEL_TITLE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates');
			});
		});

		describe(`when 'caseType'`, () => {
			describe(`is missing`, () => {
				before(() => {
					stubDependencies();

					delete requestOptions.body.caseType;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_CASE_TYPE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('caseType');
			});

			describe(`is a random value`, () => {
				before(() => {
					stubDependencies();

					requestOptions.body.caseType = 'a random value';

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getRootPlaceId`
				itShouldNotCallPlaceManagerGetRootPlaceId();

				// `placeManager.getPlacesByTypes`
				itShouldNotCallPlaceManagerGetPlacesByTypes();

				// `searchManager.getComplaintStatsBySearch`
				itShouldNotCallSearchManagerGetComplaintStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_CASE_TYPE');

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('caseType');
			});
		});
	});

	describe('when \'placeManager.getRootPlaceId\' raises an error', () => {
		before(() => {
			stubDependencies();

			error = new Error('Some `placeManager.getRootPlaceId` error.');
			placeManager.getRootPlaceId
				.callsFake((userPlaceId, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `searchManager.getComplaintStatsBySearch`
		itShouldNotCallSearchManagerGetComplaintStatsBySearch();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();
	});

	describe('when \'placeManager.getPlacesByTypes\' raises an error', () => {
		before(() => {
			stubDependencies();

			error = new Error('Some `placeManager.getPlacesByTypes` error.');
			placeManager.getPlacesByTypes
				.callsFake((placeTypes, select, sort, callback) => callback(error));

			requestOptions.user.lieuPratique = '00';
			requestOptions.user.role = roleTypes.ADMIN;
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldNotCallPlaceManagerGetRootPlaceId();

		// `placeManager.getPlacesByTypes`
		itShouldCallPlaceManagerGetPlacesByTypesCorrectly();

		// `searchManager.getComplaintStatsBySearch`
		itShouldNotCallSearchManagerGetComplaintStatsBySearch();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();
	});

	describe('usually', () => {
		describe('as a non-admin', () => {
			before(() => {
				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdCorrectly();

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `searchManager.getComplaintStatsBySearch`
			itShouldCallSearchManagerGetComplaintStatsBySearchCorrectly();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.send`
			itShouldNotCallResSend();

			// `res.status`
			itShouldNotCallResStatus();

			// `res.json`
			itShouldCallResJsonNormally();
		});

		describe('as an admin', () => {
			before(() => {
				stubDependencies();

				requestOptions.user.lieuPratique = '00';
				requestOptions.user.role = roleTypes.ADMIN;

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldNotCallPlaceManagerGetRootPlaceId();

			// `placeManager.getPlacesByTypes`
			itShouldCallPlaceManagerGetPlacesByTypesCorrectly();

			// `searchManager.getComplaintStatsBySearch`
			itShouldCallSearchManagerGetComplaintStatsBySearchCorrectly();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.send`
			itShouldNotCallResSend();

			// `res.status`
			itShouldNotCallResStatus();

			// `res.json`
			itShouldCallResJsonNormally();
		});
	});

	function stubDependencies() {
		loggerHelper.reset();
		caseType = CASE_TYPES.ALL;
		dates = {
			dateFrom: moment().subtract(7, 'days').toISOString(),
			dateTo: moment().toISOString(),
		};
		userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
		requestOptions = {
			body: {
				dates: dates,
				places: {
					chs: [].concat(hospitalIds),
					clinics: [].concat(clinicIds)
				},
				status: [].concat(statuses),
				caseType: caseType,
				appointmentDestination: APPT_DESTINATION.PARTNER_CLINICS
			},
			user: {
				lieuPratique: userPlaceId,
				email: userEmail,
				role: userRole,
				institution: { timezone: tzid}
			},
			licenseType: licenseTypes.FULL
		};

		sinon.stub(placeManager, 'getRootPlaceId')
			.callsFake((userPlaceId, callback) => callback(null, institutionIds[0]));
		sinon.stub(placeManager, 'getPlacesByTypes')
			.callsFake((placeTypes, select, sort, callback) =>
				callback(null, institutionIds.map(institutionId => { return { placeId: institutionId }; }))
			);
		sinon.stub(searchManager, 'getComplaintStatsBySearch')
			.callsFake((dates, places, statuses, isTrialMode, caseType, externalAppointment, i18n, tzid, callback) => callback(null, result));

	}

	function restoresAllStubs() {
		placeManager.getPlacesByTypes.restore();
		placeManager.getRootPlaceId.restore();
		searchManager.getComplaintStatsBySearch.restore();
	}


	// `placeManager.getRootPlaceId`

	function itShouldNotCallPlaceManagerGetRootPlaceId() {
		it('should not call \'placeManager.getRootPlaceId\'', () => {
			expect(placeManager.getRootPlaceId).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRootPlaceIdCorrectly() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 arguments`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'placeManager.getRootPlaceId\' with matching type arguments', () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `placeManager.getPlacesByTypes`

	function itShouldNotCallPlaceManagerGetPlacesByTypes() {
		it('should not call `placeManager.getPlacesByTypes`', () => {
			expect(placeManager.getPlacesByTypes).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByTypesCorrectly() {
		it(`should call 'placeManager.getPlacesByTypes' once`, () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesByTypes' with 4 arguments`, () => {
			expect(placeManager.getPlacesByTypes.getCall(0).args).to.have.lengthOf(4);
		});
		it('should call \'placeManager.getPlacesByTypes\' with matching type arguments', () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.any,
				sinon.match.any,
				sinon.match.func
			);
		});
	}


	// `searchManager.getComplaintStatsBySearch`

	function itShouldNotCallSearchManagerGetComplaintStatsBySearch() {
		it('should not call \'searchManager.getComplaintStatsBySearch\'', () => {
			expect(searchManager.getComplaintStatsBySearch).not.to.have.been.called;
		});
	}

	function itShouldCallSearchManagerGetComplaintStatsBySearchCorrectly() {
		it('should call \'searchManager.getStatsBySearch\' with specified params', () => {
			expect(searchManager.getComplaintStatsBySearch).to.have.been.calledOnceWith(
				dates,
				sinon.match({
					chs: hospitalIds,
					clinics: clinicIds,
					ciusss: institutionIds
				}),
				statuses,
				isTrialMode,
				sinon.match.string,
				sinon.match.bool,
				i18n,
				tzid,
				sinon.match.func
			);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithAnInvalidPayloadError(matchingField) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match('warn'),
				sinon.match.string
			);
		});
		it(`should call 'logger.log' with matching field '${ matchingField }'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(matchingField)
			);
		});
		it(`should call 'logger.log' with '[Stats] prefix'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Stats]')
			);
		});
	}

	function itShouldCallLoggerLogWithInternalError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match('error'),
				sinon.match.string
			);
		});
		it(`should call 'logger.log' with '[Stats] prefix'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Stats]')
			);
		});
		it(`should call 'logger.log' with the error message`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(error.message)
			);
		});
	}

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match('info'),
				sinon.match.string
			);
		});
		it(`should call 'logger.log' with '[Stats] prefix'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Stats]')
			);
		});
	}


	// `res.status`

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.have.not.been.called;
		});
	}

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' with a ${status} status`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	// `res.send`

	function itShouldNotCallResSend() {
		it(`should not call 'res.send'`, () => {
			expect(res.send).to.have.not.been.called;
		});
	}

	function itShouldCallResSendWithInternalError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with error message`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message')
				.which.deep.equals(req.i18n.__('_INFO_UNKNOWN_ERROR'));
		});
		it(`should call 'res.send' with error type`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('type')
				.which.deep.equals(req.i18n.__('_INFO_TOAST_TYPE_ERROR'));
		});
	}

	function itShouldCallResSendWithInvalidPayloadError(localizedMatchingField) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with localized invalid field in 'message' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message')
				.which.deep.equals(
					req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__(localizedMatchingField)
					)
				);
		});
		it(`should call 'res.send' with 'type' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('type')
				.which.deep.equals(
					req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				);
		});
	}


	// `res.json`

	function itShouldNotCallResJson() {
		it(`should not call 'res.json'`, () => {
			expect(res.json).to.have.not.been.called;
		});
	}

	function itShouldCallResJsonNormally() {
		it('should call \'res.json\' once', () => {
			expect(res.json).to.have.been.calledOnce;
		});
		it('should call \'res.json\' with one argument', () => {
			expect(res.json.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call \'res.json\' with the expected json payload', () => {
			expect(res.json).to.have.been.calledWith(result);
		});
	}
});
