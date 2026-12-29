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
const errorCodes = require('../../../../lib/errorCodes');
const placeManager = require('../../../../lib/placeManager');
const rdvManager = require('../../../../lib/rdvManager');
const sut = require('../../../../routes/places').removePunctualOpening;

describe('routes/places.js .removePunctualOpening()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});
	var req, res, next, error;
	var targetPlaceId, userPlaceId, requestOptions;
	let nbrAppointmentsAllowed, appointmentCount, isTimeSlotUnblockedResult;
	let tzid = "America/New_York";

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
		itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly();
        itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
        itDidNotInvokePlaceManagerTimslotUnblocked();
		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();

	});

	describe('when payload has an invalid punctualDate', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.body.punctualDate = undefined;
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itRespondsWithStatus(400);
		itDidNotInvokesPlaceManagerIsPlaceActive();
		itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly();
        itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
        itDidNotInvokePlaceManagerTimslotUnblocked();
		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();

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
		itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly();
        itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
        itDidNotInvokePlaceManagerTimslotUnblocked();
        itDidNotInvokePlaceManagerRemovePlacePunctualOpening();

    });

    describe('when `placeManager.isPlaceActive` inside `placeManager.isPlaceActive` returns', () => {

        describe('true', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(null, true));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
            itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
            itInvokesPlaceManagerTimeslotUnblockedCorrectly();
            itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();
            itLogsTheTargetClinicId();
            itShouldRespondWithSuccess();

        });

        describe('false', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.isPlaceActive.callsFake((clinicId, callback) => callback(null, false));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itLogsTheTargetClinicId();
            itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly();
            itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
            itDidNotInvokePlaceManagerTimslotUnblocked();
            itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
            itRespondsWithStatus(400);
            itRespondsWithErrorMessage('_ERR_PLACE_INACTIVE');
            it('logs the error message', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Requested place was either not found or inactive.'));
            });
            it('logs the error code', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCodes.InactivePlace));
            });
        });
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
        itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
        itDidNotInvokePlaceManagerTimslotUnblocked();
		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
    });

    describe('when `placeManager.getPlacesAndDependents` returns', () => {
        describe('empty places property', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, []));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

            itLogsTheTargetClinicId();

            itRespondsWithStatus(403);
            itRespondsWithErrorMessage('_ERR_PLACE_FORBIDDEN');
            it('logs the error message', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Forbidden access on requested place.'));
            });
            it('logs the error code', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCodes.Forbidden));
            });

            itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
            itDidNotInvokePlaceManagerTimslotUnblocked();
            itDidNotInvokePlaceManagerRemovePlacePunctualOpening();

        });

        describe('something else then the target clinicId in places property', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ 'some clinic id' ]));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();

            itLogsTheTargetClinicId();

            itRespondsWithStatus(403);
            itRespondsWithErrorMessage('_ERR_PLACE_FORBIDDEN');
            it('logs the error message', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Forbidden access on requested place.'));
            });
            it('logs the error code', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCodes.Forbidden));
            });

            itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
            itDidNotInvokePlaceManagerTimslotUnblocked();
            itDidNotInvokePlaceManagerRemovePlacePunctualOpening();

        });

        describe('only the target clinicId in places property', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ targetPlaceId ]));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
            itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
            itInvokesPlaceManagerTimeslotUnblockedCorrectly();
            itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();

            itLogsTheTargetClinicId();

            itShouldRespondWithSuccess();

        });

        describe('multiple clinic id including the target clinicId in places property', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(null, [ 'aaa', 'bbb', targetPlaceId, 'ccc', 'ddd' ]));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
            itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
            itInvokesPlaceManagerTimeslotUnblockedCorrectly();
            itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();

            itLogsTheTargetClinicId();

            itShouldRespondWithSuccess();

        });

    });

	describe('when `placeManager.getNbrAppointmentsAllowed` returns an error', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some getNbrAppointmentsAllowed error');
			placeManager.getNbrAppointmentsAllowed.callsFake((clinicId, timeSlot, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
		itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
		itDidNotInvokePlaceManagerTimslotUnblocked();
		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
	});

    describe('when `placeManager.isTimeSlotUnblocked` raises an error', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some isTimeSlotUnblocked error');
			placeManager.isTimeSlotUnblocked.callsFake((placeId, punctualDate, tzid, nbrAppointmentsAllowed, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

        itInvokesPlaceManagerIsPlaceActiveCorrectly();
        itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
        itInvokesPlaceManagerTimeslotUnblockedCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
        itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
    });

    describe('when `placeManager.isTimeSlotUnblocked` isUnblocked property returns', () => {
        describe('false', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();


                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.isTimeSlotUnblocked.callsFake((placeId, punctualDate, tzid, nbrAppointmentsAllowed, callback) => callback(null, isTimeSlotUnblockedResult));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
            itInvokesPlaceManagerTimeslotUnblockedCorrectly();
            itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
            itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();
            itLogsTheTargetClinicId();
        });

        describe('true', () => {
            before(() => {
                loggerHelper.reset();
                stubDependencies();
	            isTimeSlotUnblockedResult.isTimeSlotBlocked = true;
                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                placeManager.isTimeSlotUnblocked.callsFake((placeId, punctualDate, tzid, nbrAppointmentsAllowed, callback) => callback(null, isTimeSlotUnblockedResult));

                sut(req, res, next);
            });

            after(restoresAllStubs);

            itInvokesPlaceManagerIsPlaceActiveCorrectly();
            itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
            itInvokesPlaceManagerTimeslotUnblockedCorrectly();
            itLogsTheTargetClinicId();
            itRespondsWithStatus(409);
            itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
            itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime();
            itRespondsWithErrorMessage('_ERR_PLACE_ALREADY_UNBLOCKED');

            it('logs the error message', () => {
                expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Cannot update one of the punctual openings requested: timeslot is already unblocked.'));
            });
        });
	});

	describe('when `rdvManager.appointmentCountForClinicIdAndRdvTime` raises an error', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some appointmentCountForClinicIdAndRdvTime error');
			rdvManager.appointmentCountForClinicIdAndRdvTime.callsFake((clinicId, punctualOpening, tzid, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
        itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
        itInvokesPlaceManagerTimeslotUnblockedCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
    });

	describe('when `rdvManager.appointmentCountForClinicIdAndRdvTime` returns a count of 1', () => {
        before(() => {
            loggerHelper.reset();
            stubDependencies();
            req = mockReq(requestOptions);
            res = mockRes();
            next = sinon.spy();

            rdvManager.appointmentCountForClinicIdAndRdvTime.callsFake((clinicId, punctualOpening, tzid, callback) => callback(null, 1));

            sut(req, res, next);
        });

        after(restoresAllStubs);

        itInvokesPlaceManagerIsPlaceActiveCorrectly();
        itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
        itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
        itInvokesPlaceManagerTimeslotUnblockedCorrectly();

        itLogsTheTargetClinicId();
        itRespondsWithStatus(409);
        itRespondsWithErrorMessage('_ERR_PLACE_ALREADY_TAKEN');
        it('logs the error message', () => {
            expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Cannot update one of the punctual openings requested: timeslot is already taken.'));
        });
        it('logs the error code', () => {
            expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCodes.Unavailable));
        });

        itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
    });

	describe('when `rdvManager.appointmentCountForClinicIdAndRdvTime` returns a count of 2', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();

			nbrAppointmentsAllowed = 2;
			appointmentCount = 2;
			isTimeSlotUnblockedResult = {
				isTimeSlotBlocked: false,
				availableTimeSlots: 2
			}

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();
			placeManager.getNbrAppointmentsAllowed.callsFake((clinicId, timeSlot, tzid, callback) => callback(null, nbrAppointmentsAllowed));
			placeManager.isTimeSlotUnblocked.callsFake((placeId, punctualDate, tzid, nbrAppointmentsAllowed, callback) => callback(null, isTimeSlotUnblockedResult));
			rdvManager.appointmentCountForClinicIdAndRdvTime.callsFake((clinicId, punctualOpening, tzid, callback) => callback(null, appointmentCount));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerTimeslotUnblockedCorrectly();

		itLogsTheTargetClinicId();
		itRespondsWithStatus(409);
		itRespondsWithErrorMessage('_ERR_PLACE_ALREADY_TAKEN');
		it('logs the error message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('Cannot update one of the punctual openings requested: timeslot is already taken.'));
		});
		it('logs the error code', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCodes.Unavailable));
		});

		itDidNotInvokePlaceManagerRemovePlacePunctualOpening();
	});

	describe('when `placeManager.removePlacePunctualOpening` raises an error', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some removePlacePunctualOpening error');
			placeManager.removePlacePunctualOpening
				.callsFake((clinicId, dateToAdd, callback) => callback(error));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
        itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
        itInvokesPlaceManagerTimeslotUnblockedCorrectly();
		itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();
		itLogsTheErrorMessage();
		itLogsTheTargetClinicId();
		itRespondsWithStatus(500);
		itRespondsWithErrorMessage('_INFO_UNKNOWN_ERROR');
	});

	describe('usually, for single slot', () => {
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
        itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
        itInvokesPlaceManagerTimeslotUnblockedCorrectly();
		itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();
		itLogsTheTargetClinicId();
        itShouldRespondWithSuccess();

	});

	describe('usually, for multiple slot', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			nbrAppointmentsAllowed = 2;
			appointmentCount = 1;
			isTimeSlotUnblockedResult = {
				isTimeSlotBlocked: false,
				availableTimeSlots: 3
			}

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		itInvokesPlaceManagerIsPlaceActiveCorrectly();
		itInvokesPlaceManagerGetPlacesAndDependentsCorrectly();
		itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly();
		itInvokesPlaceManagerTimeslotUnblockedCorrectly();
		itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly();
		itLogsTheTargetClinicId();
		itShouldRespondWithSuccess();

	});

	function stubDependencies() {
		targetPlaceId = 'xx';
		userPlaceId = 'yy';
		nbrAppointmentsAllowed = 1;
		appointmentCount = 0;
		isTimeSlotUnblockedResult = {
			isTimeSlotBlocked: false,
			availableTimeSlots: 1
		}

		requestOptions = {
			params: { idClinic: targetPlaceId },
			body: {
				punctualDate:  moment().toDate()
			},
			session: { user: { lieuPratique: userPlaceId }},
			user: {institution: tzid}
		};

		sinon.stub(placeManager, 'isPlaceActive')
			.callsFake((clinicId, callback) => callback(null, true));
		sinon.stub(placeManager, 'getPlacesAndDependents')
			.callsFake((placeId, callback) => callback(null, [ userPlaceId, targetPlaceId ]));
		sinon.stub(placeManager,'getNbrAppointmentsAllowed')
			.callsFake((clinicId, timeSlot, tzid, callback) => callback(null, nbrAppointmentsAllowed));
		sinon.stub(rdvManager, 'appointmentCountForClinicIdAndRdvTime')
            .callsFake((clinicId, punctualOpening, tzid, callback) => callback(null, appointmentCount));
        sinon.stub(placeManager, 'isTimeSlotUnblocked')
			.callsFake((clinicId, punctualOpening, tzid, nbrAppointmentsAllowed, callback) => callback(null, isTimeSlotUnblockedResult));
		sinon.stub(placeManager, 'removePlacePunctualOpening')
			.callsFake((clinicId, punctualOpening, callback) => callback(null));

	}

	function restoresAllStubs() {
		placeManager.isPlaceActive.restore();
		placeManager.getPlacesAndDependents.restore();
		placeManager.getNbrAppointmentsAllowed.restore();
        rdvManager.appointmentCountForClinicIdAndRdvTime.restore();
        placeManager.isTimeSlotUnblocked.restore();
		placeManager.removePlacePunctualOpening.restore();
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

	function itInvokeRdvManagerAppointmentCountForClinicIdAndRdvTimeCorrectly() {
		it('invokes `rdvManager.appointmentCountForClinicIdAndRdvTime` with the user\'s lieuPratique', () => {
			expect(rdvManager.appointmentCountForClinicIdAndRdvTime)
				.to.have.been.calledOnceWith(req.params.idClinic, req.body.punctualDate, req.user.institution.timezone, sinon.match.func);
		});
    }

    function itInvokesPlaceManagerTimeslotUnblockedCorrectly() {
		it('invokes `placeManager.isTimeSlotUnblocked` with the specified clinic ID', () => {
			expect(placeManager.isTimeSlotUnblocked)
				.to.have.been.calledOnceWith(req.params.idClinic, req.body.punctualDate, req.user.institution.timezone, sinon.match.number, sinon.match.func);
		});
	}

	function itInvokesPlaceManagerRemovePlacePunctualOpeningCorrectly() {
		it('invokes `placeManager.removePlacePunctualOpening` with the specified clinic ID', () => {
			expect(placeManager.removePlacePunctualOpening)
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

    function itShouldRespondWithSuccess() {
        it('should respond with success', () => {
            expect(res.send).to.have.been.calledOnceWith({ response: 'success' });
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

	function itDidNotInvokePlaceManagerGetPlacesAndDependentsCorrectly() {
		it('did not invoke `placeManager.getPlacesAndDependents`', () => {
			expect(placeManager.getPlacesAndDependents).not.to.have.been.called;
		});
    }

    function itDidNotInvokePlaceManagerTimslotUnblocked() {
		it('did not invoke `placeManager.isTimeSlotUnblocked`', () => {
			expect(placeManager.isTimeSlotUnblocked).not.to.have.been.called;
		});
	}

	function itDidNotInvokePlaceManagerRemovePlacePunctualOpening() {
		it('did not invoke `placeManager.removePlacePunctualOpening`', () => {
			expect(placeManager.removePlacePunctualOpening).not.to.have.been.called;
		});
	}

	function itDidNotInvokeRdvManagerAppointmentCountForClinicIdAndRdvTime() {
		it('did not invoke `rdvManager.appointmentCountForClinicIdAndRdvTime`', () => {
			expect(rdvManager.appointmentCountForClinicIdAndRdvTime).not.to.have.been.called;
		});
	}
});
