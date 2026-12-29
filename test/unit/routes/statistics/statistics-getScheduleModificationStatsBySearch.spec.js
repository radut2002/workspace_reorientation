'use strict';

// Testing libraries
const chai = require('chai')
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Librairies
const logger = require('../../../../lib/logger');
const moment = require('moment-timezone');
const errorCodes = require('../../../../lib/errorCodes');
const roleTypes = require('../../../../lib/roles').roleTypes;
const placeManager = require('../../../../lib/placeManager');
const searchManager = require('../../../../lib/searchManager');

// System under test
const sut = require('../../../../routes/statistics').getScheduleModificationsStatsBySearch;

describe('statistics.getScheduleModificationsStatsBySearch()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let requestOptions, req, res, next, error, scheduleModsStatsRes, rdvStatsResult, dateFrom, dateTo, clinics;
	const tzid = "America/New_York";

	describe(`manager errors`, () => {
		describe(`when 'placeManager.getRootPlaceId' returns an error`, () => {
			before(() => {
				stubDependencies();

				error = new Error(`some 'placeManager.getRootPlaceId' error`);
				placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally();

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `searchManager.getRdvStatsForDateInterval`
			itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

			// `searchManager.getScheduleModificationsStatsBySearch`
			itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

			// `res.json`
			itShouldNotCallResJson();

			// `res.status`
			itShouldCallResStatus(500);

			// `res.send`
			itShouldCallResSendWithError();

			// `logger.log`
			itShouldCallLoggerLogWithError('error');
		});

		describe(`when 'placeManager.getPlacesByTypes' returns an error`, () => {
			before(() => {
				stubDependencies();

				requestOptions.user.role = roleTypes.ADMIN;

				error = new Error(`some 'placeManager.getPlacesByTypes' error`);
				placeManager.getPlacesByTypes.callsFake((type, select, sort, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldNotCallPlaceManagerGetRootPlaceId();

			// `placeManager.getPlacesByTypes`
			itShouldCallPlaceManagerGetPlacesByTypesNormally();

			// `searchManager.getRdvStatsForDateInterval`
			itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

			// `searchManager.getScheduleModificationsStatsBySearch`
			itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

			// `res.json`
			itShouldNotCallResJson();

			// `res.status`
			itShouldCallResStatus(500);

			// `res.send`
			itShouldCallResSendWithError();

			// `logger.log`
			itShouldCallLoggerLogWithError('error');
		});

		describe(`when 'searchManager.getRdvStatsForDateInterval' returns an error`, () => {
			before(() => {
				stubDependencies();

				error = new Error(`some 'searchManager.getRdvStatsForDateInterval' error`);
				searchManager.getRdvStatsForDateInterval.callsFake((dates, placeIds, tzid, callback) => callback(error, null));

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally();

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `searchManager.getRdvStatsForDateInterval`
			itShouldCallSearchManagerGetRdvStatsForDateIntervalNormally();

			// `searchManager.getScheduleModificationsStatsBySearch`
			itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

			// `res.json`
			itShouldNotCallResJson();

			// `res.status`
			itShouldCallResStatus(500);

			// `res.send`
			itShouldCallResSendWithError();

			// `logger.log`
			itShouldCallLoggerLogWithError('error');
		});

		describe(`when 'searchManager.getScheduleModificationsStatsBySearch' returns an error`, () => {
			before(() => {
				stubDependencies();

				error = new Error(`some 'searchManager.getScheduleModificationsStatsBySearch' error`);
				searchManager.getScheduleModificationsStatsBySearch.callsFake((date, places, tz, callback) => callback(error, null))

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally();

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `searchManager.getRdvStatsForDateInterval`
			itShouldCallSearchManagerGetRdvStatsForDateIntervalNormally();

			// `searchManager.getScheduleModificationsStatsBySearch`
			itShouldCallSearchManagerGetScheduleModificationsStatsBySearchNormally();

			// `res.json`
			itShouldNotCallResJson();

			// `res.status`
			itShouldCallResStatus(500);

			// `res.send`
			itShouldCallResSendWithError();

			// `logger.log`
			itShouldCallLoggerLogWithError('error');
		});
	});

	describe(`when payload ain't valid`, () => {
		describe(`missing 'body'`, () => {
			before(() => {
				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				delete req.body;

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldNotCallPlaceManagerGetRootPlaceId();

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `searchManager.getRdvStatsForDateInterval`
			itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

			// `searchManager.getScheduleModificationsStatsBySearch`
			itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

			// `res.json`
			itShouldNotCallResJson();

			// `res.status`
			itShouldCallResStatus(400);

			// `res.send`
			itShouldCallResSendWithInvalidPayloadError('_COMMON_MISSING_REQUEST_BODY');

			// `logger.log`
			itShouldCallLoggerLogWithAnInvalidPayloadError('request body');
		});
		describe(`places`, () => {
			describe(`missing 'places'`, () => {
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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_ETABLISSEMENT_PANEL_TITLE');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places');
			});
			describe(`'places.clinics' is not an array`, () => {
				before(() => {
					stubDependencies();

					requestOptions.body.places.clinics = '01';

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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_CLINICS_SUB_TITLE');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.clinics');
			});
			describe(`'places.clinics' is an empty array`, () => {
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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_CLINICS_SUB_TITLE');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('places.clinics');
			});
		});
		describe(`dates`, () => {
			describe(`missing 'dates'`, () => {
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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_DATES_PANEL_TITLE');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates');
			});
			describe(`missing 'dates.dateFrom'`, () => {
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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_DATE_FROM');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates.dateFrom');
			});
			describe(`missing 'dates.dateTo'`, () => {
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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_LBL_DATE_TO');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates.dateTo');
			});
			describe(`'dates.dateTo' is before 'dates.dateTo'`, () => {
				before(() => {
					stubDependencies();

					dateFrom = moment.tz(tzid).startOf('day');
					dateTo = moment.tz(tzid).startOf('day').subtract(1, 'week');
					requestOptions.body.dates.dateFrom = dateFrom;
					requestOptions.body.dates.dateTo = dateTo;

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

				// `searchManager.getRdvStatsForDateInterval`
				itShouldNotCallSearchManagerGetRdvStatsForDateInterval();

				// `searchManager.getScheduleModificationsStatsBySearch`
				itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch();

				// `res.json`
				itShouldNotCallResJson();

				// `res.status`
				itShouldCallResStatus(400);

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_DATE_TO_BEFORE_DATE_FROM_ERROR_MSG');

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('dates');
			});
		});
	});

	describe(`usually`, () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `searchManager.getRdvStatsForDateInterval`
		itShouldCallSearchManagerGetRdvStatsForDateIntervalNormally();

		// `searchManager.getServiceOfferingStatsBySearch`
		itShouldCallSearchManagerGetScheduleModificationsStatsBySearchNormally();

		// `res.json`
		itShouldCallResJsonNormally();

		// `res.status`
		itShouldNotCallResStatus();

		// `res.send`
		itShouldNotCallResSend();

		// `logger.log`
		itShouldCallLoggerLogWithoutError('info');
	});


	function stubDependencies() {
		dateFrom = moment.tz(tzid).startOf('day').subtract(1, 'days');
		dateTo = moment.tz(tzid).startOf('day');
		clinics = ['01'];
		requestOptions = {
			body: {
				dates: {
					dateFrom: dateFrom,
					dateTo: dateTo
				},
				places: {
					chs: [],
					clinics: clinics
				}
			},
			user: {
				institution: {
					timezone: tzid
				},
				role: roleTypes.GESTIONNAIREETABLISSEMENT
			}
		};
		rdvStatsResult = { '01': {} };
		rdvStatsResult['01'][moment.tz(tzid).startOf('day').subtract(1, 'days').format('YYYY-MM-DD')] = 2;
		rdvStatsResult['01'][moment.tz(tzid).startOf('day').format('YYYY-MM-DD')] = 2;
		scheduleModsStatsRes = [
			{
				clinicId: '01',
				detailedDaysForClinic: {}
			}
		];
		scheduleModsStatsRes[0].detailedDaysForClinic[moment.tz(tzid).startOf('day').subtract(1, 'days').format('YYYY-MM-DD')] = {
			date: moment.tz(tzid).startOf('day').subtract(1, 'days').toISOString(),
			day: "sat",
			openSlotAgreement: 2,
			punctualOpenings: 0,
			punctualClosures: 0,
			baseServiceOffering: 2,
			serviceOffering: 2
		};
		scheduleModsStatsRes[0].detailedDaysForClinic[moment.tz(tzid).startOf('day').format('YYYY-MM-DD')] = {
			date: moment.tz(tzid).startOf('day').toISOString(),
			day: "sun",
			openSlotAgreement: 2,
			punctualOpenings: 0,
			punctualClosures: 0,
			baseServiceOffering: 2,
			serviceOffering: 2
		};

		sinon.stub(placeManager, 'getRootPlaceId').callsFake((lieuPratique, callback) => callback(null, '100'));
		sinon.stub(placeManager, 'getPlacesByTypes').callsFake((ciusssId, select, sort, callback) => callback(null, '100'));
		sinon.stub(searchManager, 'getRdvStatsForDateInterval').callsFake((dates, places, tzid, callback) => callback(null, rdvStatsResult));
		sinon.stub(searchManager, 'getScheduleModificationsStatsBySearch').callsFake((date, places, tzid, callback) => callback(null, scheduleModsStatsRes));
	}

	function restoresAllStubs() {
		loggerHelper.reset();
		placeManager.getRootPlaceId.restore();
		placeManager.getPlacesByTypes.restore();
		searchManager.getScheduleModificationsStatsBySearch.restore();
		searchManager.getRdvStatsForDateInterval.restore();
	}


	// `placeManager.getRootPlaceId`

	function itShouldNotCallPlaceManagerGetRootPlaceId() {
		it(`should not call 'placeManager.getRootPlaceId'`, () => {
			expect(placeManager.getRootPlaceId).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
	}


	// `placeManager.getPlacesByTypes`

	function itShouldNotCallPlaceManagerGetPlacesByTypes() {
		it(`should not call 'placeManager.getPlacesByTypes'`, () => {
			expect(placeManager.getPlacesByTypes).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByTypesNormally() {
		it(`should call 'placeManager.getPlacesByTypes' once`, () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledOnce;
		});
	}


	// `searchManager.getRdvStatsForDateInterval`

	function itShouldNotCallSearchManagerGetRdvStatsForDateInterval() {
		it(`should not call 'searchManager.getRdvStatsForDateInterval'`, () => {
			expect(searchManager.getRdvStatsForDateInterval).to.have.not.been.called;
		});
	}

	function itShouldCallSearchManagerGetRdvStatsForDateIntervalNormally() {
		it(`should call 'searchManager.getRdvStatsForDateInterval' once`, () => {
			expect(searchManager.getRdvStatsForDateInterval).to.have.been.calledOnce;
		});
	}


	// `searchManager.getScheduleModificationsStatsBySearch`

	function itShouldNotCallSearchManagerGetScheduleModificationsStatsBySearch() {
		it(`should not call 'searchManager.getScheduleModificationsStatsBySearch'`, () => {
			expect(searchManager.getScheduleModificationsStatsBySearch).to.have.not.been.called;
		});
	}

	function itShouldCallSearchManagerGetScheduleModificationsStatsBySearchNormally() {
		it(`should call 'searchManager.getScheduleModificationsStatsBySearch' once`, () => {
			expect(searchManager.getScheduleModificationsStatsBySearch).to.have.been.calledOnce;
		});
		it(`should call 'searchManager.getScheduleModificationsStatsBySearch' with 4 arguments`, () => {
			expect(searchManager.getScheduleModificationsStatsBySearch.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'searchManager.getScheduleModificationsStatsBySearch' with matching type arguments`, () => {
			expect(searchManager.getScheduleModificationsStatsBySearch).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'searchManager.getScheduleModificationsStatsBySearch' with dates containing 'dateFrom' param`, () => {
			expect(searchManager.getScheduleModificationsStatsBySearch.getCall(0).args[0]).to.have.property('dateFrom');
		});
		it(`should call 'searchManager.getScheduleModificationsStatsBySearch' with dates containing 'dateTo' param`, () => {
			expect(searchManager.getScheduleModificationsStatsBySearch.getCall(0).args[0]).to.have.property('dateTo');
		});
	}


	// `res.json`

	function itShouldNotCallResJson() {
		it(`should not call 'res.json'`, () => {
			expect(res.json).to.have.not.been.called;
		});
	}

	function itShouldCallResJsonNormally() {
		it(`should call 'res.json' once`, () => {
			expect(res.json).to.have.been.calledOnce;
		});
		it(`should call 'res.json' with 1 argument`, () => {
			expect(res.json.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.json' with matching type argument`, () => {
			expect(res.json).to.have.been.calledWith(
				sinon.match.array
			);
		});
	}


	// `res.send`

	function itShouldNotCallResSend() {
		it(`should not call 'res.send'`, () => {
			expect(res.send).to.have.not.been.called;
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

	function itShouldCallResSendWithError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.send' with 'message' property`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message');
		});
		it(`should call 'res.send' with 'type' property`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type')
				.which.deep.equals(
					req.i18n.__('_INFO_TOAST_TYPE_ERROR')
				);
		});
	}


	// `res.status`

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.not.have.been.called;
		});
	}

	function itShouldCallResStatus(status) {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with one argument`, () => {
			expect(res.status.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'res.status' with status '${status}'`, () => {
			expect(res.status.getCall(0).args[0]).to.equal(status);
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithoutError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[Stats]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Stats]'));
		});
	}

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
		it(`should call 'logger.log' with matching field '${matchingField}'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(matchingField)
			);
		});
		it(`should call 'logger.log' with 'Bad Request' error code`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(errorCodes.BadRequest)
			);
		});
		it(`should call 'logger.log' with '[Stats] prefix'`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Stats]')
			);
		});
	}

	function itShouldCallLoggerLogWithError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[Stats]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Stats]'));
		});
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}
});
