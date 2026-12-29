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
const rdvManager = require('../../../../lib/rdvManager');
const RDV_STATUSES = rdvManager.RDV_STATUSES;

// System under test
const sut = require('../../../../routes/rdvs').getRevertRdvStatus;

describe('routes/rdvs.js .getRevertRdvStatus()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error, requestOptions, idPatient, userEmail, getInfoOneRdvRes;

	describe('usually', () => {
        // only iterating through all the statuses, without checking if they're having sens with each other (no need).
        describe(`when current status is '${RDV_STATUSES.ARRIVED}' and reverted status is '${RDV_STATUSES.CANCELED}'`, () => {
            before(() => {
                loggerHelper.reset();

                stubDependencies();

                getInfoOneRdvRes = {
                    rdvStatus: RDV_STATUSES.ARRIVED
                };

                rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(null, getInfoOneRdvRes));
                rdvManager.getRevertRdvStatus.returns(RDV_STATUSES.CANCELED);

                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                sut(req, res, next);
            });

            after(restoresAllStubs);

            // `rdvManager.getInfoOneRdv`
            itShouldCallRdvManagerGetInfoOneRdvNormally();

            // `rdvManager.getRevertRdvStatus`
            itShouldCallRdvManagerGetRevertRdvStatusNormally();

            // `logger.log`
            itShouldCallLoggerLogWithoutError('info');

            // `res.send`
            itShouldCallResSendNormally('_COMMON_RV_STATUS_ARRIVED', '_COMMON_RV_STATUS_CANCELLED');

            // `res.status`
            itShouldNotCallResStatus();
        });

        describe(`when current status is '${RDV_STATUSES.LEFT}' and reverted status is '${RDV_STATUSES.REMOVED}'`, () => {
            before(() => {
                loggerHelper.reset();

                stubDependencies();

                getInfoOneRdvRes = {
                    rdvStatus: RDV_STATUSES.LEFT
                };

                rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(null, getInfoOneRdvRes));
                rdvManager.getRevertRdvStatus.returns(RDV_STATUSES.REMOVED);

                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                sut(req, res, next);
            });

            after(restoresAllStubs);

            // `rdvManager.getInfoOneRdv`
            itShouldCallRdvManagerGetInfoOneRdvNormally();

            // `rdvManager.getRevertRdvStatus`
            itShouldCallRdvManagerGetRevertRdvStatusNormally();

            // `logger.log`
            itShouldCallLoggerLogWithoutError('info');

            // `res.send`
            itShouldCallResSendNormally('_COMMON_RV_STATUS_LEFT', '_COMMON_RV_STATUS_REMOVED');

            // `res.status`
            itShouldNotCallResStatus();
        });

        describe(`when current status is '${RDV_STATUSES.RETURNED}' and reverted status is '${RDV_STATUSES.SEEN}'`, () => {
            before(() => {
                loggerHelper.reset();

                stubDependencies();

                getInfoOneRdvRes = {
                    rdvStatus: RDV_STATUSES.RETURNED
                };

                rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(null, getInfoOneRdvRes));
                rdvManager.getRevertRdvStatus.returns(RDV_STATUSES.SEEN);

                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                sut(req, res, next);
            });

            after(restoresAllStubs);

            // `rdvManager.getInfoOneRdv`
            itShouldCallRdvManagerGetInfoOneRdvNormally();

            // `rdvManager.getRevertRdvStatus`
            itShouldCallRdvManagerGetRevertRdvStatusNormally();

            // `logger.log`
            itShouldCallLoggerLogWithoutError('info');

            // `res.send`
            itShouldCallResSendNormally('_COMMON_RV_STATUS_RETURNED', '_COMMON_RV_STATUS_SEEN');

            // `res.status`
            itShouldNotCallResStatus();
        });

        describe(`when current status is '${RDV_STATUSES.TAKEN}' and reverted status is '${RDV_STATUSES.ARRIVED}'`, () => {
            before(() => {
                loggerHelper.reset();

                stubDependencies();

                getInfoOneRdvRes = {
                    rdvStatus: RDV_STATUSES.TAKEN
                };

                rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(null, getInfoOneRdvRes));
                rdvManager.getRevertRdvStatus.returns(RDV_STATUSES.ARRIVED);

                req = mockReq(requestOptions);
                res = mockRes();
                next = sinon.spy();

                sut(req, res, next);
            });

            after(restoresAllStubs);

            // `rdvManager.getInfoOneRdv`
            itShouldCallRdvManagerGetInfoOneRdvNormally();

            // `rdvManager.getRevertRdvStatus`
            itShouldCallRdvManagerGetRevertRdvStatusNormally();

            // `logger.log`
            itShouldCallLoggerLogWithoutError('info');

            // `res.send`
            itShouldCallResSendNormally('_COMMON_RV_STATUS_TAKEN', '_COMMON_RV_STATUS_ARRIVED');

            // `res.status`
            itShouldNotCallResStatus();
        });
    });

    describe(`when 'rdvManager.getInfoOneRdv' returns an error`, () => {
        before(() => {
            loggerHelper.reset();

            stubDependencies();

            error = new Error('some random error');
            rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(error, null));

            req = mockReq(requestOptions);
            res = mockRes();
            next = sinon.spy();

            sut(req, res, next);
        });

        after(restoresAllStubs);

        // `rdvManager.getInfoOneRdv`
        itShouldCallRdvManagerGetInfoOneRdvNormally();

        // `rdvManager.getRevertRdvStatus`
        itShouldNotCallRdvManagerGetRevertRdvStatus();

        // `logger.log`
        itShouldCallLoggerLogWithError('error');

        // `res.send`
        itShouldCallResSendWithError();

        // `res.status`
        itShouldCallResStatusWith(500);
    });

    describe(`when 'rdvManager.getRevertRdvStatus' returns null`, () => {
        before(() => {
            loggerHelper.reset();

            stubDependencies();

            // Expected error message
            error = new Error('Invalid request. The following field is invalid: rdvStatus');
            rdvManager.getRevertRdvStatus.returns(null);

            req = mockReq(requestOptions);
            res = mockRes();
            next = sinon.spy();

            sut(req, res, next);
        });

        after(restoresAllStubs);

        // `rdvManager.getInfoOneRdv`
        itShouldCallRdvManagerGetInfoOneRdvNormally();

        // `rdvManager.getRevertRdvStatus`
        itShouldCallRdvManagerGetRevertRdvStatusNormally();

        // `logger.log`
        itShouldCallLoggerLogWithError('error');

        // `res.send`
        itShouldCallResSendWithReorError();

        // `res.status`
        itShouldCallResStatusWith(400);
    });

	function stubDependencies() {
		idPatient = 'abc123';
		userEmail = 'abs.def@ghi.jkl';

		requestOptions = {
			params: { idPatient: idPatient },
			body: { },
			session: {
				user: {
					email: userEmail
				}
			},
			user: { }
        };

        getInfoOneRdvRes = {
            rdvStatus: RDV_STATUSES.ARRIVED
        };

		sinon.stub(rdvManager, 'getInfoOneRdv').callsFake((idPatient, i18n, callback) => callback(null, getInfoOneRdvRes));
		sinon.stub(rdvManager, 'getRevertRdvStatus').returns(RDV_STATUSES.TAKEN);
	}

	function restoresAllStubs() {
		rdvManager.getInfoOneRdv.restore();
		rdvManager.getRevertRdvStatus.restore();
	}


    // `rdvManager.getInfoOneRdv`

    function itShouldCallRdvManagerGetInfoOneRdvNormally() {
        it(`should call 'rdvManager.getInfoOneRdv' once`, () => {
            expect(rdvManager.getInfoOneRdv).to.have.been.calledOnce;
        });
        it(`should call 'rdvManager.getInfoOneRdv' with 3 params`, () => {
            expect(rdvManager.getInfoOneRdv.getCall(0).args).to.have.lengthOf(3);
        });
        it(`should call 'rdvManager.getInfoOneRdv' with matching type arguments`, () => {
            expect(rdvManager.getInfoOneRdv).to.have.been.calledWith(
                sinon.match.string,
                sinon.match.object,
                sinon.match.func
            );
        });
        it(`should call 'rdvManager.getInfoOneRdv' with the idPatient`, () => {
            expect(rdvManager.getInfoOneRdv.getCall(0).args[0]).to.deep.equal(idPatient);
        });
    }


    // `rdvManager.getRevertRdvStatus`

    function itShouldNotCallRdvManagerGetRevertRdvStatus() {
        it(`sould not call 'rdvManager.getRevertRdvStatus'`, () => {
            expect(rdvManager.getRevertRdvStatus).to.have.not.been.called;
        });
    }

    function itShouldCallRdvManagerGetRevertRdvStatusNormally() {
        it(`should call 'rdvManager.getRevertRdvStatus' once`, () => {
            expect(rdvManager.getRevertRdvStatus).to.have.been.calledOnce;
        });
        it(`should call 'rdvManager.getRevertRdvStatus' with one argument`, () => {
            expect(rdvManager.getRevertRdvStatus.getCall(0).args).to.have.lengthOf(1);
        });
        it(`should call 'rdvManager.getRevertRdvStatus' with matching type argument`, () => {
            expect(rdvManager.getRevertRdvStatus).to.have.been.calledWith(
                sinon.match.string
            );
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
		it(`should call 'logger.log' with '[RDV]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
        });
        it(`should call 'logger.log' with the user's email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
        it(`should call 'logger.log' with the appointment's reference number`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(idPatient));
		});
	}

	function itShouldCallLoggerLogWithError(level) {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with '${level}' level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
		it(`should call 'logger.log' with '[RDV]' prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.send`

    function itShouldNotCallResSend() {
        it(`should not call 'res.send'`, () => {
            expect(res.send).to.have.not.been.called;
        });
    }

	function itShouldCallResSendNormally(currentStatusLabel, revertedStatusLabel) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
        });
		it(`should call 'res.send' with 'currentStatus' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('currentStatus')
                .which.deep.equals(
                    req.i18n.__(currentStatusLabel)
                );
		});
		it(`should call 'res.send' with 'revertedStatus' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('revertedStatus')
                .which.deep.equals(
                    req.i18n.__(revertedStatusLabel)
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
            expect(res.send.getCall(0).args[0]).to.have.property('message')
                .which.deep.equals(
                    req.i18n.__('_INFO_UNKNOWN_ERROR')
                );
		});
		it(`should call 'res.send' with 'type' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('type')
                .which.deep.equals(
                    req.i18n.__('_INFO_TOAST_TYPE_ERROR')
                );
		});
	}

    function itShouldCallResSendWithReorError() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with one argument`, () => {
			expect(res.send.getCall(0).args).to.have.lengthOf(1);
        });
		it(`should call 'res.send' with 'message' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('message')
                .which.deep.equals(
                    req.i18n.__n(
						'_ERR_INVALID_REQUEST_FIELDS',
						1,
						req.i18n.__('_CONFIRMRDV_ERROR_LBL_RDV_STATUS')
					)
                );
		});
		it(`should call 'res.send' with 'type' property`, () => {
            expect(res.send.getCall(0).args[0]).to.have.property('type')
                .which.deep.equals(
                    req.i18n.__('_INFO_TOAST_TYPE_ERROR')
                );
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it('should call \'res.status\' once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}

	function itShouldNotCallResStatus() {
		it(`should not call 'res.status'`, () => {
			expect(res.status).to.have.not.been.called;
		});
	}
});
