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
const moment = require('moment');

// System under test
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/places').addPunctualOpening;

describe('routes/places.js .addPunctualOpening()', () => {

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
	let targetPlaceId, userPlaceId, requestOptions;

	describe('when payload has a missing punctualDate', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			delete requestOptions.body.punctualDate;
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itRespondsWithStatus(400);
		itDidNotInvokesPlaceManagerIsPlaceActive();
		itDidNotInvokePlaceManagerGetPlacesAndDependents();
		itDidNotInvokePlaceManagerAddPlacePunctualOpening();

	});

	describe('when payload has a invalid punctualDate', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.punctualDate = 'this is not a date';
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itRespondsWithStatus(400);
		itDidNotInvokesPlaceManagerIsPlaceActive();
		itDidNotInvokePlaceManagerGetPlacesAndDependents();
		itDidNotInvokePlaceManagerAddPlacePunctualOpening();

	});

	describe('when `placeManager.isPlaceActive` raises an error', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some isPlaceActive error');
			placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
		itDidNotInvokePlaceManagerGetPlacesAndDependents();
		itDidNotInvokePlaceManagerAddPlacePunctualOpening();

	});

	describe('when `placeManager.getPlacesAndDependents` raises an error', () => {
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

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
		itDidNotInvokePlaceManagerAddPlacePunctualOpening();

	});

	describe('when `placeManager.addPlacePunctualOpening` raises an error', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some addPlacePunctualOpening error');
			placeManager.addPlacePunctualOpening
				.callsFake((clinicId, dateToAdd, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		itInvokesPlaceManagerAddPlacePunctualOpeningCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');

	});

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		itInvokesPlaceManagerAddPlacePunctualOpeningCorrectly();
		itLogsTheTargetClinicId();
		itShouldRespondWithSuccessMessage();

	});

	function stubDependencies() {
		targetPlaceId = 'xx';
		userPlaceId = 'yy';
		requestOptions = {
			params: { idClinic: targetPlaceId },
			body: {
				punctualDate:  moment().toDate()
			},
			session: { user: { lieuPratique: userPlaceId }}
		};

		sinon.stub(placeManager, 'isPlaceActive')
			.callsFake((clinicId, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, targetPlaceId ]));
		sinon.stub(placeManager, 'addPlacePunctualOpening')
			.callsFake((clinicId, punctualOpening, callback) => callback(null));
	}

	function restoresAllStubs() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.addPlacePunctualOpening.restore();
	}

	function itInvokesPlaceManagerIsPlaceActiveCorrectly() {
		it('invokes `placeManager.isPlaceActive` with the specified clinic ID', () => {
			expect(placeManager.isPlaceActive)
				.to.have.been.calledOnceWith(req.params.idClinic, sinon.match.func);
		});
	}

	function itInvokesPlaceManagerGetPlacesAndDependentsCorrectly() {
		it('invokes `placeManager.getPlacesAndDependents` with the user\'s lieuPratique', () => {
			expect(placeManager.getPlacesAndDependents)
				.to.have.been.calledOnceWith(userPlaceId, sinon.match.func);
		});
	}

	function itInvokesPlaceManagerAddPlacePunctualOpeningCorrectly() {
		it('invokes `placeManager.addPlacePunctualOpening` with the specified clinic ID', () => {
			expect(placeManager.addPlacePunctualOpening)
				.to.have.been.calledOnceWith(req.params.idClinic, req.body.punctualDate, sinon.match.func);
		});
	}

	function itLogsTheErrorMessage() {
		it('logs the error message (level=error)', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match(error.message));
		});
	}

	function itLogsTheTargetClinicId() {
		it('logs the target clinic ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}

	function itRespondsWithStatus(status) {
		it('responds with a ' + status, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}

	function itRespondsWithErrorMessage(key) {
		it(`responds with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
	}

	function itLogsTheTargetClinicId() {
		it('logs the target clinic ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(targetPlaceId));
		});
	}

	function itDidNotInvokesPlaceManagerIsPlaceActive(){
		it('did not invoke `placeManager.isPlaceActive`', () => {
			expect(placeManager.isPlaceActive).not.to.have.been.called;
		});
	}

	function itDidNotInvokePlaceManagerGetPlacesAndDependents() {
		it('did not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).not.to.have.been.called;
		});
	}

	function itDidNotInvokePlaceManagerAddPlacePunctualOpening() {
		it('did not invoke `placeManager.addPlacePunctualOpening`', () => {
			expect(placeManager.addPlacePunctualOpening).not.to.have.been.called;
		});
	}

	function itShouldRespondWithSuccessMessage() {
		it('responds with "success"', () => {
			expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
		});
	}
});
