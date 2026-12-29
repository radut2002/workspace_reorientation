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

// Libraries
const logger = require('../../../../lib/logger');

// System under test
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/places').getSchedulesForClinic;

describe(`routes/places.js .getSchedulesForClinic()`, () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	const userLieuPratique = '12';
	let req, res, next, error;
	let place, requestOptions, idClinic, targetPlaceId;

	describe(`when 'placeManager.getPlacesAndDependents' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getPlacesAndDependents error');
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// 'placeManager.getPlaceById'
		itShouldNotHaveInvokePlaceManagerGetPlaceById();

		// 'res'
		itLogsTheErrorMessage();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`when 'placeManager.getPlaceById' raises an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getPlaceById error');
			placeManager.getPlaceById.callsFake((placeId, select, i18n, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// 'placeManager.getPlaceById'
		itInvokesPlaceManagerGetPlaceByIdCorrectly();

		// 'res'
		itLogsTheErrorMessage();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe(`usually`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// 'placeManager.getPlacesAndDependents'
		itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly();

		// 'placeManager.getPlaceById'
		itInvokesPlaceManagerGetPlaceByIdCorrectly();

		// 'res'
		itShouldCallResWithResult();
		itShouldCallResJsonWithPropertiesInResponse(['_id', 'isSchedule']);
	});

	function stubDependencies() {
		idClinic = '01';
		targetPlaceId = idClinic;
		place = {
			placeId: idClinic,
			schedules: [
				{
					dateFrom: "2015-06-22T04:00:00.000Z",
					dateTo: "2020-05-04T03:59:59.999Z",
					approvalDate: null,
					approvedFrom: "",
					_id: "5e1dbd59c5a44c005986e17f"
				},
				{
					_id: "5ea975538468eea64c9a641a",
					dateFrom: "2020-05-04T04:00:00.000Z",
					dateTo: "2020-06-11T03:59:59.999Z",
					approvalAt: "2020-04-29T12:38:43.395Z",
					approvedBy: "somedude@logibec.com",
					modifiedAt: "2020-03-02T16:11:18.270Z",
					modifiedBy: "somedude@logibec.com"
				},
			],
			plannedHours: [
				{
					modificationApplied: false,
					_id: "5f19c3a0d86b930e98d44915",
					effectiveDate: "2020-07-25T04:00:00.000Z",
					modifiedAt: "2020-07-23T17:06:40.166Z",
					modifiedBy: "somedude@logibec.com"
				}
			]
		};
		requestOptions = {
			params: { idClinic: idClinic },
			session: { user: { lieuPratique: userLieuPratique }},
		};
		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((placeId, callback) => callback(null, [ userLieuPratique, idClinic ]));
		sinon.stub(placeManager, 'getPlaceById').callsFake((placeId, select, i18n, callback) => callback(null, place));
	}

	function restoresAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		placeManager.getPlaceById.restore();
	}


	// 'placeManager.getPlacesAndDependents'

	function itShouldCallPlaceManagerGetPlacesAndDependentsCorrectly() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with matching types params`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with the user's lieuPratique`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.have.deep.equal(userLieuPratique);
		});
	}

	function itShouldNotCallPlaceManagerGetPlacesAndDependents() {
		it(`should not call 'placeManager.getPlacesAndDependents'`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.not.been.called;
		});
	}


	// 'placeManager.getPlaceById'

	function itInvokesPlaceManagerGetPlaceByIdCorrectly() {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaceById' with 4 params`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with matching types params`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlaceById' with the specified clinic ID`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[0]).to.equal(req.params.idClinic);
		});
	}

	function itShouldNotHaveInvokePlaceManagerGetPlaceById() {
		it('should not invoke `placeManager.getPlaceById`', () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}


	// 'logger.log'

	function itLogsTheErrorMessage() {
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with an error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itLogsTheTargetClinicId() {
		it('logs the target clinic ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}

	// 'error'
	function itRespondsWithErrorCode(key) {
		it(`responds with error code ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				code: key
			}));
		});
	}

	// 'res'

	function itRespondsWithStatus(status) {
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itRespondsWithErrorMessage(key) {
		it(`should call 'res.send' with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itShouldCallResWithResult () {
		it(`should call 'res.json' once`, () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function itShouldCallResJsonWithPropertiesInResponse(properties) {
		properties.forEach((prop) => {
			it(`should return "${ prop }" property for all items in result.`, () => {
				expect(res.json.getCall(0).args[0]).to.all.satisfy(function (item) {
					return (item.hasOwnProperty(prop));
				});
			});
		});
	}
});
