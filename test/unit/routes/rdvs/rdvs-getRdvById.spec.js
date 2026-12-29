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
const logger = require('../../../../lib/logger');

// Libraries
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const rdvManager = require('../../../../lib/rdvManager');

// System under test
const sut = require('../../../../routes/rdvs').getRdvById;

describe('routes/rdvs.js .getRdvById()', () => {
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

        // `rdvManager.getInfoOneRdv`
        itShouldCallRdvManagerGetInfoOneRdvNormally();

        // `logger.log`
        itShouldCallLoggerLogWithoutError('info');

        // `res.send`
        itShouldNotCallResSend();

        // `res.json`
        itShouldCallResJsonNormally();

        // `res.status`
        itShouldNotCallResStatus();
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

        // `logger.log`
        itShouldCallLoggerLogWithError('error');

        // `res.send`
        itShouldCallResSendWithError();

        // `res.json`
        itShouldNotCallResJson();

        // `res.status`
        itShouldCallResStatusWith(500);
    });

    describe(`when 'rdvManager.getInfoOneRdv' returns a REOR error`, () => {
        before(() => {
            loggerHelper.reset();

            stubDependencies();

            error = new ReorientationError(errorCodes.BadRequest, 'some message', 'some localized message', 400);
            rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(error, null));

            req = mockReq(requestOptions);
            res = mockRes();
            next = sinon.spy();

            sut(req, res, next);
        });

        after(restoresAllStubs);

        // `rdvManager.getInfoOneRdv`
        itShouldCallRdvManagerGetInfoOneRdvNormally();

        // `logger.log`
        itShouldCallLoggerLogWithError('error');

        // `res.send`
        itShouldCallResSendWithReorError();

        // `res.json`
        itShouldNotCallResJson();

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
            idPlaceCreator: 'xx'
        }

		sinon.stub(rdvManager, 'getInfoOneRdv').callsFake((idPatient, i18n, callback) => callback(null, getInfoOneRdvRes));
	}

	function restoresAllStubs() {
		rdvManager.getInfoOneRdv.restore();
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
                .which.deep.equals(error.localizedMessage);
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


    // `res.json`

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
    }
});
