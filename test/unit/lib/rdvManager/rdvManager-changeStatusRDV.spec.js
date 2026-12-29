'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const RDV_STATUSES = require('../../../../lib/rdvManager').RDV_STATUSES;

// System under test
const sut = require('../../../../lib/rdvManager').changeStatusRDV;

describe('rdvManager.changeStatusRDV()', () => {
    const tzid = 'America/New_York';
	let idPatient, newStatus, userEmail;
	let error, resultingError, resultingResult;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 6 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(6);
	});

	describe('usually', () => {
        const okStatuses = [
            RDV_STATUSES.ARRIVED,
            RDV_STATUSES.SEEN,
            RDV_STATUSES.CANCELED,
            RDV_STATUSES.REMOVED,
            RDV_STATUSES.RETURNED,
            RDV_STATUSES.LEFT
        ];
        okStatuses.forEach(status => {
            describe(`when the new status is '${status}'`, () => {
                before((done) => {
                    stubDependencies();
        
                    sut(idPatient, status, userEmail, tzid, i18n, (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    });
                });
        
                after(restoresAllStubs);

                // `Rdv.findOne`
                itShouldCallRdvFindOneNormally();

                // `Rdv.updateOne`
                itShouldCallRdvUpdateOneNormally(status);

                // `resultingError`
                itShouldNotResultInError();

                // `resultingResult`
                itShouldResultCorrectly();
            });
        });

        const notOkStatuses = [
            RDV_STATUSES.TAKEN,
            'some random status',
            12344
        ];
        notOkStatuses.forEach(status => {
            describe(`when the new status is '${status}'`, () => {
                before((done) => {
                    stubDependencies();
        
                    sut(idPatient, status, userEmail, tzid, i18n, (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    });
                });
        
                after(restoresAllStubs);

                // `Rdv.findOne`
                itShouldCallRdvFindOneNormally();

                // `Rdv.updateOne`
                itShouldNotCallRdvUpdateOne();

                // `resultingError`
                itShouldResultWithReorError(errorCodes.InvalidParameter, status, 400);

                // `resultingResult`
                itShouldNotResultWithResult();
            });
        });
    });
    
    describe(`when 'Rdv.findOne' returns no rdv`, () => {
        before((done) => {
            stubDependencies();

            Rdv.findOne.callsFake((match, callback) => callback(null, null));

            sut(idPatient, newStatus, userEmail, tzid, i18n, (err, result) => {
                resultingError = err;
                resultingResult = result;
                done();
            });
        });

        after(restoresAllStubs);

        // `Rdv.findOne`
        itShouldCallRdvFindOneNormally();

        // `Rdv.updateOne`
        itShouldNotCallRdvUpdateOne();

        // `resultingError`
        itShouldResultWithReorError(errorCodes.NoSuchRendezVous, '123456', 404);

        // `resultingResult`
        itShouldNotResultWithResult();
    });
    
    describe(`when 'Rdv.findOne' returns an error`, () => {
        before((done) => {
            stubDependencies();

            error = new Error('some random error');

            Rdv.findOne.callsFake((match, callback) => callback(error, null));

            sut(idPatient, newStatus, userEmail, tzid, i18n, (err, result) => {
                resultingError = err;
                resultingResult = result;
                done();
            });
        });

        after(restoresAllStubs);

        // `Rdv.findOne`
        itShouldCallRdvFindOneNormally();

        // `Rdv.updateOne`
        itShouldNotCallRdvUpdateOne();

        // `resultingError`
        itShouldResultWithError();

        // `resultingResult`
        itShouldNotResultWithResult();
    });
    
    describe(`when 'Rdv.updateOne' returns an error`, () => {
        before((done) => {
            stubDependencies();

            error = new Error('some random error');

            Rdv.updateOne.callsFake((match, update, callback) => callback(error, null));

            sut(idPatient, newStatus, userEmail, tzid, i18n, (err, result) => {
                resultingError = err;
                resultingResult = result;
                done();
            });
        });

        after(restoresAllStubs);

        // `Rdv.findOne`
        itShouldCallRdvFindOneNormally();

        // `Rdv.updateOne`
        itShouldCallRdvUpdateOneNormally(RDV_STATUSES.ARRIVED);

        // `resultingError`
        itShouldResultWithError();

        // `resultingResult`
        itShouldNotResultWithResult();
    });


	function stubDependencies() {
        idPatient = '123456';
        newStatus = RDV_STATUSES.ARRIVED;
        userEmail = 'a@b.c';
        
        sinon.stub(Rdv, 'findOne').callsFake((match, callback) => callback(null, {}));
        sinon.stub(Rdv, 'updateOne').callsFake((match, update, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
        Rdv.findOne.restore();
        Rdv.updateOne.restore();
	}


    // `Rdv.findOne`

    function itShouldCallRdvFindOneNormally() {
        it(`should call 'Rdv.findOne' once`, () => {
            expect(Rdv.findOne).to.have.been.calledOnce;
        });
        it(`should call 'Rdv.findOne' with 2 arguments`, () => {
            expect(Rdv.findOne.getCall(0).args).to.have.lengthOf(2);
        });
        it(`should call 'Rdv.findOne' matching type arguments`, () => {
            expect(Rdv.findOne).to.have.been.calledWith(
                sinon.match.object,
                sinon.match.func
            );
        });
        it(`should call 'Rdv.findOne' with the patient's id`, () => {
            expect(Rdv.findOne.getCall(0).args[0]).to.have.property('idPatient').which.deep.equals(idPatient);
        });
    }

    function itShouldNotCallRdvFindOne() {
        it(`should not call 'Rdv.findOne'`, () => {
            expect(Rdv.findOne).to.have.not.been.called;
        });
    }


    // `Rdv.updateOne`

    function itShouldCallRdvUpdateOneNormally(status) {
        it(`should call 'Rdv.updateOne' once`, () => {
            expect(Rdv.updateOne).to.have.been.calledOnce;
        });
        it(`should call 'Rdv.updateOne' with 3 arguments`, () => {
            expect(Rdv.updateOne.getCall(0).args).to.have.lengthOf(3);
        });
        it(`should call 'Rdv.updateOne' matching type arguments`, () => {
            expect(Rdv.updateOne).to.have.been.calledWith(
                sinon.match.object,
                sinon.match.object,
                sinon.match.func
            );
        });
        it(`should call 'Rdv.updateOne' with the patient's id`, () => {
            expect(Rdv.updateOne.getCall(0).args[0]).to.have.property('idPatient').which.deep.equals(idPatient);
        });
        it(`should call 'Rdv.updateOne' with the new rdv's status`, () => {
            expect(Rdv.updateOne.getCall(0).args[1])
                .to.have.property('$set')
                .which.has.property('rdvStatus')
                .which.deep.equals(status);
        });
    }

    function itShouldNotCallRdvUpdateOne() {
        it(`should not call 'Rdv.updateOne'`, () => {
            expect(Rdv.updateOne).to.have.not.been.called;
        });
    }


    // `resultingError`

    function itShouldNotResultInError() {
        it(`should not result in an error`, () => {
            expect(resultingError).to.not.exist;
        });
    }

    function itShouldResultWithReorError(errorCode, messageContain, errorStatus) {
        it(`should result in an error`, () => {
            expect(resultingError).to.exist;
        });
        it(`should result in a Reorientation error`, () => {
            expect(resultingError).to.be.instanceOf(ReorientationError);
        });
        it(`should result in an error with '${errorCode}' error code`, () => {
            expect(resultingError.code).to.deep.equal(errorCode);
        });
        it(`should result in an error with message containing '${messageContain}'`, () => {
            expect(resultingError.message).to.contain(messageContain);
        });
        it(`should result in an error with the status ${errorStatus}`, () => {
            expect(resultingError.status).to.equal(errorStatus);
        });
    }

    function itShouldResultWithError() {
        it(`should result in an error`, () => {
            expect(resultingError).to.exist;
        });
        it(`should result with error message`, () => {
            expect(resultingError.message).to.deep.equal(error.message);
        });
    }


    // `resultingResult`

    function itShouldNotResultWithResult() {
        it('should not result with something', () => {
            expect(resultingResult).to.not.exist;
        });
    }

    function itShouldResultCorrectly() {
        it('should result with something', () => {
            expect(resultingResult).to.exist;
        });
    }
});
