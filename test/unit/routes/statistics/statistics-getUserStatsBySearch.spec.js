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
const mockReq = require('../../../requestHelper').mockReq;

// Librairies
const placeManager = require('../../../../lib/placeManager');
const searchManager = require('../../../../lib/searchManager');
const CASE_TYPES = require('../../../../lib/caseTypes').CASE_TYPES;
const APPT_DESTINATION = require('../../../../lib/apptDestination').APPT_DESTINATION;
const moment = require('moment-timezone');

// System under test
const sut = require('../../../../routes/statistics').getUserStatsBySearch;

describe('routes/statistics.getUserStatsBySearch()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const tzid = "America/New_York";
	const userPlaceId = '99';
	const places = ['01', '02', '03', '04']
	const statuses = ["firstStatus", "secondStatus"];
	const result = [
		{
			total:2,
			returned:0,
			cancelled:0,
			user:{
				firstName:"Gestionnaire",
				lastName:"Etablissement Est"
			}
		},
		{
			total:4,
			returned:1,
			cancelled:1,
			user:{
				firstName:"Infirmier",
				lastName:"Installation Ouest"
			}
		}
	];

	let requestOptions, req, res, next, error, caseType;

	describe('when payload is invalid', () => {
		describe('when \'payload\' is null', () => {
			before(() => {
				stubDependencies();

				requestOptions.body = null

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldNotCallPlaceManagerGetPlacesAndDependents();

			// `searchManager.getUserStatsBySearch`
			itShouldNotCallSearchManagerGetUserStatsBySearch();

			// `logger.log`
			itShouldCallLoggerLogWithAnInvalidPayloadError('request body');

			// `res.send`
			itShouldCallResSendWithInvalidPayloadError('_COMMON_MISSING_REQUEST_BODY')

			// `res.status`
			itShouldCallResStatusWith(400);

			// `res.json`
			itShouldNotCallResJson();
		});

		describe(`when 'status'`, () => {
			describe('is null', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.status = null;

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('status');

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_STATUSES_PANEL_TITLE')

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.json`
				itShouldNotCallResJson();
			});
			describe('is something else than an array', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.status = 'random string';

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('status');

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_STATUSES_PANEL_TITLE')

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.json`
				itShouldNotCallResJson();
			});
			describe('is an empty array', () => {
				before(() => {
					stubDependencies();

					requestOptions.body.status = [];

					req = mockReq(requestOptions);
					res = mockRes();
					next = sinon.spy();

					sut(req, res, next);
				});

				after(restoresAllStubs);

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

				// `logger.log`
				itShouldCallLoggerLogWithAnInvalidPayloadError('status');

				// `res.send`
				itShouldCallResSendWithInvalidPayloadError('_ADVMANAGEMENT_STATUSES_PANEL_TITLE')

				// `res.status`
				itShouldCallResStatusWith(400);

				// `res.json`
				itShouldNotCallResJson();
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

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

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

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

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

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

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

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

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

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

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

				// `placeManager.getPlacesAndDependents`
				itShouldNotCallPlaceManagerGetPlacesAndDependents();

				// `searchManager.getUserStatsBySearch`
				itShouldNotCallSearchManagerGetUserStatsBySearch();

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
	});

	describe('when \'placeManager.getPlacesAndDependents\' raises an error', () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getPlacesAndDependents error');
			placeManager.getPlacesAndDependents.callsFake((lieuPratique, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `searchManager.getUserStatsBySearch`
		itShouldNotCallSearchManagerGetUserStatsBySearch();

		// `logger.log`
		itShouldCallLoggerLogWithInternalError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithInternalError();

		// `res.json`
		itShouldNotCallResJson();
	});

	describe('when \'searchManager.getUserStatsBySearch\' raises an error', () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getUserStatsBySearch error');
			searchManager.getUserStatsBySearch.callsFake((dates, places, status, caseType, externalAppointment, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

		// `searchManager.getUserStatsBySearch`
		itShouldCallSearchManagerGetUserStatsBySearchNormally();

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
		describe('when returns a valid json payload', () => {
			before(() => {
				stubDependencies();
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsNormally();

			// `searchManager.getUserStatsBySearch`
			itShouldCallSearchManagerGetUserStatsBySearchNormally();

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
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, places));

		sinon.stub(searchManager, 'getUserStatsBySearch')
			.callsFake((dates, places, status, caseType, externalAppointement, tzid, callback) => callback(null, result));

		caseType = CASE_TYPES.ALL;
		requestOptions = {
			body: {
				dates: {
					dateFrom: moment().subtract(7, 'days').toISOString(),
					dateTo: moment().toISOString(),
				},
				status: statuses,
				caseType: caseType,
				appointmentDestination: APPT_DESTINATION.PARTNER_CLINICS
			},
			user: {
				lieuPratique: userPlaceId,
				institution: { timezone: tzid }
			}
		};
	}

	function restoresAllStubs() {
		searchManager.getUserStatsBySearch.restore();
		placeManager.getPlacesAndDependents.restore();

	}


	// `placeManager.getPlacesAndDependents`

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it(`should not call 'placeManager.getPlacesAndDependents'`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesAndDependentsNormally() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 arguments`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with mathing type arguments`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `searchManager.getUserStatsBySearch`

	function itShouldNotCallSearchManagerGetUserStatsBySearch() {
		it('should not call \'searchManager.getUserStatsBySearch\'', () => {
			expect(searchManager.getUserStatsBySearch).not.to.have.been.called;
		});
	}

	function itShouldCallSearchManagerGetUserStatsBySearchNormally() {
		it('should call \'searchManager.getUserStatsBySearch\' once', () => {
			expect(searchManager.getUserStatsBySearch).to.have.been.called;
		});
		it('should call \'searchManager.getUserStatsBySearch\' with 7 arguments', () => {
			expect(searchManager.getUserStatsBySearch.getCall(0).args).to.have.lengthOf(7);
		});
		it('should call \'searchManager.getUserStatsBySearch\' with matching type arguments', () => {
			expect(searchManager.getUserStatsBySearch).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.array,
				sinon.match.array,
				sinon.match.string,
				sinon.match.bool,
				sinon.match.string,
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
