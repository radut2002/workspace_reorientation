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
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/places').removePunctual;

describe('routes/places.js .removePunctual()', () =>  {

    before(() => {
        loggerHelper.stub();
    });

    after(() => {
        loggerHelper.restore();
    });

    it('is a 3 parameters function', () => {
        expect(sut).to.be.a('Function').of.length(3);
    });

    var req, res, next, error;
    var targetPlaceId, userPlaceId, requestOptions;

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

        after(() => {
            restoreAllStubs();
        });

        itInvokesPlaceManagerIsPlaceActiveCorrectly();
        itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
        itRespondsWithStatus(500);
        itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
        itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly();
        itDidNotInvokePlaceManagerRemovePlacePunctual();
    });

    describe('when `placeManager.isPlaceActive` returns an inactive place', () => {
        before(() => {
            loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

            error = new ReorientationError(
                errorCodes.InactivePlace,
                'Requested place was either not found or inactive.',
                req.i18n.__('_ERR_PLACE_INACTIVE'),
                400
            );

            placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(null, false));

			sut(req, res, next);
        });

        after(() => {
            restoreAllStubs();
        });

        itInvokesPlaceManagerIsPlaceActiveCorrectly();

        itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly();
        itDidNotInvokePlaceManagerRemovePlacePunctual();

        itRespondsWithStatus(400);

		itLogsTheTargetClinicId();
        itRespondsWithErrorMessage('_ERR_PLACE_INACTIVE');
        itShouldLogAsAWarning();
        itShouldLogErrorCode();
        itShouldLogErrorMessage();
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

        after(() => {
            restoreAllStubs();
        });

        itInvokesPlaceManagerIsPlaceActiveCorrectly();
        itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

        itDidNotInvokePlaceManagerRemovePlacePunctual();

        itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
        itRespondsWithStatus(500);
        itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
    });

    describe('when `placeManager.removePlacePunctual` raises an error', () => {
        before(() => {
            loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some removePlacePunctual error');
			placeManager.removePlacePunctual.callsFake((clinicId, punctualDate, callback) => callback(error));

			sut(req, res, next);
        });

        after(() => {
            restoreAllStubs();
        });

        itInvokesPlaceManagerIsPlaceActiveCorrectly();
        itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
        itInvokesPlaceManagerRemovePlacePunctualCorrectly();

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

		after(() => {
            restoreAllStubs();
        });

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
        itInvokesPlaceManagerRemovePlacePunctualCorrectly();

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
        sinon.stub(placeManager, 'removePlacePunctual')
			.callsFake((clinicId, punctualClosures, callback) => callback(null));
    }

    function restoreAllStubs() {
        placeManager.isPlaceActive.restore();
        placeManager.getPlacesAndDependents.restore();
        placeManager.removePlacePunctual.restore();
    }

    function itInvokesPlaceManagerIsPlaceActiveCorrectly() {
		it('invokes `placeManager.isPlaceActive` with the specified clinic ID', () => {
			expect(placeManager.isPlaceActive)
				.to.have.been.calledOnceWith(req.params.idClinic, sinon.match.func);
		});
	}

    function itRespondsWithStatus(status) {
        it('should respond with a ' + status + ' status', () => {
            expect(res.status).to.have.been.calledOnceWith(status);
        });
    }

    function itInvokesPlaceManagerGetPlacesAndDependentsCorrectly() {
		it('invokes `placeManager.getPlacesAndDependents` with the user\'s lieuPratique', () => {
			expect(placeManager.getPlacesAndDependents)
				.to.have.been.calledOnceWith(userPlaceId, sinon.match.func);
		});
    }

    function itInvokesPlaceManagerRemovePlacePunctualCorrectly() {
		it('invokes `placeManager.removePlacePunctual` with the specified clinic ID', () => {
			expect(placeManager.removePlacePunctual)
				.to.have.been.calledOnceWith(req.params.idClinic, req.body.punctualDate, sinon.match.func);
		});
    }

	function itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly() {
		it('did not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).not.to.have.been.called;
		});
    }

    function itDidNotInvokePlaceManagerRemovePlacePunctual() {
		it('did not invoke `placeManager.removePlacePunctual`', () => {
			expect(placeManager.removePlacePunctual).not.to.have.been.called;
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

    function itRespondsWithErrorMessage(key) {
		it(`responds with error message ${ key }`, () => {
			expect(res.send).to.have.been.calledOnceWith(sinon.match({
				message: req.i18n.__(key)
			}));
		});
    }

    function itShouldLogErrorMessage() {
        it('should log the error message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
    }

    function itShouldLogErrorCode() {
        it('should log the error code', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.code));
		});
    }

    function itShouldLogAsAWarning() {
        it('should log a warning (level=warn)', () => {
            expect(logger.log).to.have.been.calledWith('warn');
        });
    }

    function itShouldRespondWithSuccessMessage() {
        it('should respond with success message', () => {
            expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
        });
    }

});
