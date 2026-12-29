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
const sut = require('../../../../routes/statistics').getAppointmentsList;

describe('routes/statistics.getAppointmentsList()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	const userPlaceId = '99';
	const userRole = roleTypes.GESTIONNAIRECLINIC;
	const ciusssIds = ["21"];
	const chIds = ["31", "32", "33"];
	const clinicIds = ["41", "42", "43", "44"];

	//results, patials
	const result = [
		{idPatient: "435245", rdvTime: "2020-06-18T18:00:00.000Z", rdvComplaintId: 100, complaintName: 'Some Complaint Name' },
		{idPatient: "435454", rdvTime: "2020-06-18T19:00:00.000Z", rdvComplaintId: 100, complaintName: 'Some Complaint Name' },
		{idPatient: "543533", rdvTime: "2020-06-18T20:00:00.000Z", rdvComplaintId: 100, complaintName: 'Some Complaint Name' },
		{idPatient: "234324", rdvTime: "2020-06-18T21:00:00.000Z", rdvComplaintId: 100, complaintName: 'Some Complaint Name' },
	];

	let requestOptions, req, res, next, error, groupBy, caseType, userLocale;
	let tzid = "America/New_York";

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	// See statistics-getStatsBySearch.spec.js for unit tests on payload, placeManager.getRootPlaceId and placeManager.getPlacesByTypes
	// those subroutines are shared by both route
	describe(`when 'searchManager.getAppointmentsList' raises an error`, () => {
		before(() => {
			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getAppointmentsList error');
			searchManager.getAppointmentsList.callsFake((dates, places, status, caseType, externalAppointment, role, i18n, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdCorrectly();

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `searchManager.getAppointmentsList`
		itShouldCallSearchManagerGetAppointmentsListCorrectly();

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

		// `searchManager.getAppointmentsList`
		itShouldCallSearchManagerGetAppointmentsListCorrectly();

		// `res.status`
		itShouldNotCallResStatus();

		// `res.send`
		itShouldNotCallResSend();

		// `res.json`
		itShouldCallResJsonNormally();

		// `logger.log`
		itShouldCallLoggerLogNormally();
	});

	function stubDependencies() {
		loggerHelper.reset();

		sinon.stub(placeManager, 'getPlacesByTypes')
			.callsFake((placeTypes, select, sort, callback) => callback(null, ciusssIds));
		sinon.stub(placeManager, 'getRootPlaceId')
			.callsFake((userPlaceId, callback) => callback(null, ciusssIds[0]));
		sinon.stub(searchManager, 'getAppointmentsList')
			.callsFake((dates, places, status, caseType, externalAppointment, role, i18n, tzid, callback) => callback(null, result));

		groupBy = RDV_GROUPINGS.CLINIC;
		caseType = CASE_TYPES.ALL;
		userLocale = 'fr';
		requestOptions = {
			body: {
				dates: {
					dateFrom: moment().subtract(7, 'days').toISOString(),
					dateTo: moment().toISOString(),
				},
				places: {
					chs: chIds,
					clinics: clinicIds
				},
				status: ["firstStatus", "secondStatus"],
				groupBy: groupBy,
				caseType: caseType,
				appointmentDestination: APPT_DESTINATION.PARTNER_CLINICS
			},
			user: {
				lieuPratique: userPlaceId,
				role: userRole,
				institution: { timezone: tzid },
				locale: userLocale
			}
		};
	}

	function restoresAllStubs() {
		placeManager.getPlacesByTypes.restore();
		placeManager.getRootPlaceId.restore();
		searchManager.getAppointmentsList.restore();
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

	// `searchManager.getAppointmentsList`

	function itShouldNotCallSearchManagerGetAppointmentsList() {
		it('should not call \'searchManager.\'', () => {
			expect(searchManager.getAppointmentsList).not.to.have.been.called;
		});
	}

	function itShouldCallSearchManagerGetAppointmentsListCorrectly() {
		it('should call \'searchManager.getAppointmentsList\' once', () => {
			expect(searchManager.getAppointmentsList).to.have.been.calledOnce;
		});
		it('should call \'searchManager.getAppointmentsList\' with 9 arguments', () => {
			expect(searchManager.getAppointmentsList.getCall(0).args).to.have.lengthOf(9);
		});
		it('should call \'searchManager.getAppointmentsList\' with specified params', () => {
			expect(searchManager.getAppointmentsList).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.array,
				sinon.match.string,
				sinon.match.string,
				sinon.match.string,
				sinon.match.object,
				sinon.match.string,
				sinon.match.func
			);
		});
		it('should call \'searchManager.getAppointmentsList\' with \'caseType\' as 4th argument', () => {
			expect(searchManager.getAppointmentsList.getCall(0).args[3]).to.deep.equal(caseType)
		});

		it('should call \'searchManager.getAppointmentsList\' with the timezone as 8th argument', () => {
			expect(searchManager.getAppointmentsList.getCall(0).args[7]).to.deep.equal(tzid)
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogWithAnInvalidPayloadError(matchingField) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match('error'),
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
