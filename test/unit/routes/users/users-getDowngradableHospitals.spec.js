'use strict';

// Testing libraries
const expect = require('chai').expect;
const sinon = require('sinon');
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const users = require('../../../../routes/users');

// System under test
const sut = users.getDowngradableHospitals;

describe('routes/users.js .getDowngradableHospitals', () => {
	let req, res, next, requestOptions, userEmail, userLieuPratique, hospitalsResult, error;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe(`when 'placeManager.getChildrenPlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error');
			placeManager.getChildrenPlaces.callsFake((placeId, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError();

		// `logger.log`
		itShouldCallLoggerLogWithError();
	});

	describe(`when 'placeManager.getChildrenPlaces' returns a REOR error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new ReorientationError(
				errorCodes.BadRequest,
				'bad request',
				'bad request',
				400
			);
			placeManager.getChildrenPlaces.callsFake((placeId, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoreAllStubs);

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `res.status`
		itShouldCallResStatusWith(400);

		// `res.send`
		itShouldCallResSendWithReorError();

		// `logger.log`
		itShouldCallLoggerLogWithReorError();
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

		after(restoreAllStubs);

		// `placeManager.getChildrenPlaces`
		itShouldCallPlaceManagerGetChildrenPlacesNormally();

		// `res.status`
		itShouldNotCallResStatus();

		// `res.send`
		itShouldCallResSendWithResult();

		// `logger.log`
		itShouldCallLoggerLogNormally();
	});

	function stubDependencies() {
		userLieuPratique = '01';
		userEmail = 'a@b.c';
		requestOptions = {
			body: { },
			session: {
				user: {
					email: userEmail,
					lieuPratique : userLieuPratique
				}
			}
		};
		hospitalsResult = [
			{
				placeId: '10',
				description: 'description'
			}
		];

		sinon.stub(placeManager, 'getChildrenPlaces').callsFake((placeId, callback) => callback(null, hospitalsResult));
	}

	function restoreAllStubs() {
		placeManager.getChildrenPlaces.restore();
	}


	// `placeManager.getChildrenPlaces`

	function itShouldCallPlaceManagerGetChildrenPlacesNormally() {
		it(`should call 'placeManager.getChildrenPlaces'`, () => {
			expect(placeManager.getChildrenPlaces).to.have.been.called;
		});
		it(`should call 'placeManager.getChildrenPlaces' with 2 arguments`, () => {
			expect(placeManager.getChildrenPlaces.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getChildrenPlaces' with matching type arguments`, () => {
			expect(placeManager.getChildrenPlaces).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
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
		it(`should call 'res.status' with a '${status}' status`, () => {
			expect(res.status).to.have.been.calledOnceWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendWithReorError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with error code`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				code: error.code
			}));
		});
		it(`should call 'res.send' with error message`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				message: req.i18n.__(error.message)
			}));
		});
		it(`should call 'res.send' with error type`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			}));
		});
	}

	function itShouldCallResSendWithError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with error message`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				message: req.i18n.__('_INFO_UNKNOWN_ERROR')
			}));
		});
		it(`should call 'res.send' with error type`, () => {
			expect(res.send).to.have.been.calledWith(sinon.match({
				type: req.i18n.__('_INFO_TOAST_TYPE_ERROR')
			}));
		});
	}

	function itShouldCallResSendWithResult() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with an array`, () => {
			expect(res.send).to.have.been.calledWith(
				sinon.match.array
			);
		});
	}

	// `logger.log`

	function itShouldCallLoggerLogWithReorError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the user's email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
		it(`should call 'logger.log' with the error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
		it(`should call 'logger.log' with the error code`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with '[User]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
		it(`should call 'logger.log' with the user's email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
		it(`should call 'logger.log' with the user's lieuPratique`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userLieuPratique));
		});
	}
});
