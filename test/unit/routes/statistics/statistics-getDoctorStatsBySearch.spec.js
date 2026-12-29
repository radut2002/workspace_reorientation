'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Librarie
const logger = require('../../../../lib/logger');

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Librairies
const placeManager = require('../../../../lib/placeManager');
const placeTypes = require('../../../../lib/placeTypes');
const searchManager = require('../../../../lib/searchManager');
const roleTypes = require('../../../../lib/roles').roleTypes;
const RDV_GROUPINGS = require('../../../../lib/rdvGroupings');
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const APPT_DESTINATION = require('../../../../lib/apptDestination').APPT_DESTINATION;
const moment = require('moment-timezone');

// System under test
const sut = require('../../../../routes/statistics').getDoctorStatsBySearch;

describe('routes/statistics.getDoctorStatsBySearch()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	const userPlaceId = '99';
	const userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
	const ciusssIds = ["21"];
	const chIds = ["31", "32", "33"];
	const result = [
		{ _id: 'doctor gray', period: '2019-01-01', count: 5 },
		{ _id: 'doctor gray', period: '2019-01-02', count: 5 },
		{ _id: 'doctor purple', period: '2019-01-01',  count: 5 },
		{ _id: 'doctor purple', period: '2019-01-02',  count: 5 }
	];

	let requestOptions, req, res, next, error, groupBy, caseType;
	let tzid = "America/New_York";

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('when payload is invalid', () => {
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

			// `searchManager.getDoctorStatsBySearch`
			itShouldNotCallSearchManagerGetDoctorStatsBySearch();

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.send`
			itShouldCallResSendWithInvalidPayloadError('_COMMON_MISSING_REQUEST_BODY')

			// `res.json``
			itShouldNotCallResJson();

			// `logger.log`
			itShouldCallLoggerLogWithAnInvalidPayloadError('request body');
		});

		describe('when \'dates\'', () => {
			describe('is null', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.dates = null;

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_DATES_PANEL_TITLE')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates');
			});

			describe('has null \'dateFrom\'', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.dates.dateFrom = null;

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_DATE_FROM')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates.dateFrom');
			});

			describe('has null \'dateTo\'', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.dates.dateTo = null;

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_DATE_TO')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates.dateTo');
			});

			describe('has \'dateTo\' before \'dateFrom\'', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.dates.dateTo = moment().subtract(2, 'day');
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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_DATES_PANEL_TITLE')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates');
			});
		});

		describe('when \'places\' is null', () => {
			before(() => {
				stubDependencies();

				requestOptions.body.places = null;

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

			// `searchManager.getDoctorStatsBySearch`
			itShouldNotCallSearchManagerGetDoctorStatsBySearch();

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.send`
			itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE')

			// `res.json``
			itShouldNotCallResJson();

			// `logger.log`
			itShouldCallLoggerLogWithAnInvalidPayloadError('places');
		});

		describe('when \'places.chs\'', () => {
			describe('is null', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.chs = null;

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});

			describe('isn\'t an array', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.chs = 'a string';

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});

			describe('is an empty array', () => {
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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_REFERRERS_SUB_TITLE')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.chs');
			});
		});

		describe('when \'groupBy\'', () => {
			describe('is null', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.groupBy = null;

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_BTN_GROUP_BY_LABEL')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('groupBy');
			});

			describe('is a random value', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.groupBy = 'something random';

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_BTN_GROUP_BY_LABEL')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('groupBy');
			});
		});

		describe('when \'caseType\'', () => {
			describe('is null', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.caseType = null;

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_CASE_TYPE')

				// `res.json``
				itShouldNotCallResJson();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('caseType');
			});

			describe('is a random value', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.caseType = 'something random';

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

				// `searchManager.getDoctorStatsBySearch`
				itShouldNotCallSearchManagerGetDoctorStatsBySearch();

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_CASE_TYPE')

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

			requestOptions.user.role =  roleTypes.GESTIONNAIRECLINIC;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getRootPlaceId error');
			placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `searchManager.getDoctorStatsBySearch`
		itShouldNotCallSearchManagerGetDoctorStatsBySearch();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();
	});

	describe(`when 'placeManager.getPlacesByTypes' raises an error`, () => {
		before(() => {
			stubDependencies();

			requestOptions.user.role =  roleTypes.ADMIN;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getPlacesByTypes error');
			placeManager.getPlacesByTypes.callsFake((placeTypes, select, sort, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldNotCallPlaceManagerGetRootPlaceId();

		// `placeManager.getPlacesByTypes`
		itShouldCallPlaceManagerGetPlacesByTypesCorrectly();

		// `searchManager.getDoctorStatsBySearch`
		itShouldNotCallSearchManagerGetDoctorStatsBySearch();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();
	});

	describe('when \'searchManager.getDoctorStatsBySearch\' with role other than admin raises an error', () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getDoctorStatsBySearch error');
			searchManager.getDoctorStatsBySearch.callsFake((dates, places, groupBy, caseType, i18n, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `searchManager.getDoctorStatsBySearch`
		itShouldCallSearchManagerGetDoctorStatsBySearchCorrectly();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();
	});

	describe('when \'searchManager.getDoctorStatsBySearch\' with role is admin raises an error', () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getDoctorStatsBySearch error');
			searchManager.getDoctorStatsBySearch.callsFake((dates, places, groupBy, caseType, i18n, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `searchManager.getDoctorStatsBySearch`
		itShouldCallSearchManagerGetDoctorStatsBySearchCorrectly();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();
	});

	describe('usually', () => {
		describe('when \'searchManager.getDoctorStatsBySearch\' with role other than admin', () => {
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

			// `searchManager.getDoctorStatsBySearch`
			itShouldCallSearchManagerGetDoctorStatsBySearchCorrectly();

			// `res.status`
			itShouldNotCallResStatus();

			// `res.send`
			itShouldNotCallResSend();

			// `res.json`
			itShouldCallResJsonNormally();

			// `logger.log`
			itShouldCallLoggerLogNormally();
		});

		describe('when \'searchManager.getDoctorStatsBySearch\' with role admin', () => {
			before(() => {
				stubDependencies();

				requestOptions.user.role =  roleTypes.ADMIN;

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

			// `searchManager.getDoctorStatsBySearch`
			itShouldCallSearchManagerGetDoctorStatsBySearchCorrectly();

			// `res.status`
			itShouldNotCallResStatus();

			// `res.send`
			itShouldNotCallResSend();

			// `res.json`
			itShouldCallResJsonNormally();

			// `logger.log`
			itShouldCallLoggerLogNormally();
		});
	});

	function stubDependencies() {
		loggerHelper.reset();

		groupBy = RDV_GROUPINGS.DAY;
		caseType = CASE_TYPES.ALL;

		requestOptions = {
			body: {
				dates: {
					dateFrom: moment().subtract(7, 'days').toISOString(),
					dateTo: moment().toISOString(),
				},
				places: {
					chs: chIds
				},
				groupBy: groupBy,
				caseType: caseType,
				appointmentDestination: APPT_DESTINATION.PARTNER_CLINICS
			},
			user: {
				lieuPratique: userPlaceId,
				role: userRole,
				institution: { timezone: tzid }
			}
		};

		sinon.stub(placeManager, 'getPlacesByTypes')
			.callsFake((placeTypes, select, sort, callback) => callback(null, ciusssIds));
		sinon.stub(placeManager, 'getRootPlaceId')
			.callsFake((userPlaceId, callback) => callback(null, ciusssIds[0]));
		sinon.stub(searchManager, 'getDoctorStatsBySearch')
			.callsFake((dates, places, groupBy, caseType, i18n, tzid, callback) => callback(null, result));


	}

	function restoresAllStubs() {
		placeManager.getPlacesByTypes.restore();
		placeManager.getRootPlaceId.restore();
		searchManager.getDoctorStatsBySearch.restore();
	}


	// `placeManager.getRootPlaceId`

	function itShouldNotCallPlaceManagerGetRootPlaceId() {
		it('should not call \'placeManager.getRootPlaceId\'', () => {
			expect(placeManager.getRootPlaceId).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRootPlaceIdCorrectly() {
		it('should call \'placeManager.getRootPlaceId\' with specified userPlaceIds', () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnceWith(
				userPlaceId,
				sinon.match.func
			);
		});
	}


	// `placeManager.getPlacesByTypes`

	function itShouldNotCallPlaceManagerGetPlacesByTypes() {
		it('should not call \'placeManager.getPlacesByTypes\'', () => {
			expect(placeManager.getPlacesByTypes).not.to.have.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByTypesCorrectly() {
		it('should call \'placeManager.getPlacesByTypes\' once', () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledOnce;
		});
		it('should call \'placeManager.getPlacesByTypes\' with matching type arguments', () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.any,
				sinon.match.func
			);
		});
		it('should call \'placeManager.getPlacesByTypes\' with ciusss place type as first argument', () => {
			expect(placeManager.getPlacesByTypes.getCall(0).args[0]).to.deep.equal(placeTypes.ciusss);
		});
	}

	// `searchManager.getDoctorStatsBySearch`

	function itShouldNotCallSearchManagerGetDoctorStatsBySearch() {
		it('should not call \'searchManager.getDoctorStatsBySearch\'', () => {
			expect(searchManager.getDoctorStatsBySearch).not.to.have.been.called;
		});
	}

	function itShouldCallSearchManagerGetDoctorStatsBySearchCorrectly() {
		it('should call \'searchManager.getDoctorStatsBySearch\' once', () => {
			expect(searchManager.getDoctorStatsBySearch).to.have.been.calledOnce;
		});
		it('should call \'searchManager.getDoctorStatsBySearch\' with 7 arguments', () => {
			expect(searchManager.getDoctorStatsBySearch.getCall(0).args).to.have.lengthOf(7);
		});
		it('should call \'searchManager.getDoctorStatsBySearch\' with specified params', () => {
			expect(searchManager.getDoctorStatsBySearch).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.string,
				sinon.match.func
			);
		});
		it('should call \'searchManager.getDoctorStatsBySearch\' with \'groupBy\' as 3rd argument', () => {
			expect(searchManager.getDoctorStatsBySearch.getCall(0).args[2]).to.deep.equal(groupBy)
		});
		it('should call \'searchManager.getDoctorStatsBySearch\' with \'caseType\' as 4th argument', () => {
			expect(searchManager.getDoctorStatsBySearch.getCall(0).args[3]).to.deep.equal(caseType)
		});
		it('should call \'searchManager.getDoctorStatsBySearch\' with the timezone as 6th argument', () => {
			expect(searchManager.getDoctorStatsBySearch.getCall(0).args[5]).to.deep.equal(tzid)
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogWithAnInvalidPayloadError(matchingField) {
		it(`should call 'logger.log'`, () => {
			expect(logger.log).to.have.been.called;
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

	function itShouldCallResSendWithUnauthorizedPayloadError(localizedMatchingField) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with localized unauthorized field in 'message' property`, () => {
			expect(res.send.getCall(0).args[0])
				.to.have.property('message')
				.which.deep.equals(
				req.i18n.__n(
					'_ERR_UNAUTHORIZED_REQUEST_FIELDS',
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
