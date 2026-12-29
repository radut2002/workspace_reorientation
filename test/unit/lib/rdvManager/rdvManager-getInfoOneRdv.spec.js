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
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const RDV_TYPES = require('../../../../lib/rdvTypes').RDV_TYPES;

// System under test
const sut = require('../../../../lib/rdvManager').getInfoOneRdv;

describe('rdvManager.getInfoOneRdv()', () => {
	let idPatient, rdvs, error, resultingError, resultingResult;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('should be a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe('usually', () => {
        describe(`when 'rdvType' is regular`, () => {
            before((done) => {
                stubDependencies();
    
                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.REGULAR);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
        describe(`when 'rdvType' is regular and it is an admin who took the appoitment`, () => {
            before((done) => {
                stubDependencies();

                rdvs[0].placeCreator = null;
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.REGULAR);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
        describe(`when 'rdvType' is null`, () => {
            before((done) => {
                stubDependencies();

                delete rdvs[0].appointmentType;
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.REGULAR);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
        describe(`when 'rdvType' is other than regular`, () => {
            before((done) => {
                stubDependencies();

                rdvs[0].appointmentType = RDV_TYPES.OTHERS;
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.OTHERS);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
        describe(`when 'complaints' is null`, () => {
            before((done) => {
                stubDependencies();

                delete rdvs[0].complaints;
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.REGULAR);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
        describe(`when 'complaints' is an empty array`, () => {
            before((done) => {
                stubDependencies();

                rdvs[0].complaints = [];
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.REGULAR);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
        describe(`when 'complaints' has non of the supportedLocales`, () => {
            before((done) => {
                stubDependencies();

                rdvs[0].complaints[0].language = {
                    'es': { name: 'some complaint name es' },
                };
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnResult(RDV_TYPES.REGULAR);
    
            // `resultingError``
            itshouldNotReturnAnError();
        });
    });
    
    describe(`when error`, () => {
        describe(`from 'Rdv.aggregate'`, () => {
            before((done) => {
                stubDependencies();

                error = new Error('some error');
                Rdv.aggregate.callsFake((agg, callback) => callback(error, null));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnNoResult();
    
            // `resultingError``
            itShouldReturnAnError();
        });
        describe(`when 'Rdv.aggregate' return null`, () => {
            before((done) => {
                stubDependencies();

                rdvs = null;
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnNoResult();
    
            // `resultingError``
            itShouldReturnReorError(errorCodes.NoSuchRendezVous, 404);
        });
        describe(`when 'Rdv.aggregate' return an empty array`, () => {
            before((done) => {
                stubDependencies();

                rdvs = [];
                Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvs));

                sut(
                    idPatient,
                    i18n,
                    (err, result) => {
                        resultingError = err;
                        resultingResult = result;
                        done();
                    }
                );
            });
    
            after(restoresAllStubs);
    
            // `Rdv.aggregate`
            itShouldCallRdvAggregateNormally();
    
            // `resultingResult`
            itShouldReturnNoResult();
    
            // `resultingError``
            itShouldReturnReorError(errorCodes.NoSuchRendezVous, 404);
        });
    });

	function stubDependencies() {
		idPatient = '12345678';
		rdvs = [{
            idPatient: idPatient,
            idPlaceCreator: '01',
			rdvTime: '2014-11-01T16:00:00.000Z',
            rdvComplaint: 'some complaint',
            rdvComplaintId: '01',
			rdvStatus: 'seen',
			suspectedCovid: true,
			complaints: [{
				complaintId: 1204,
				language: {
					'fr': { name: 'some complaint name fr' },
					'en': { name: 'some complaint name en' },
				},
			}],
            idClinic: 'aa',
            appointmentType: RDV_TYPES.REGULAR,
            placeCreator: {
                description: 'some description'
            }
        }];
        
		sinon.stub(Rdv, 'aggregate').callsFake((agg, callback) => callback(null, rdvs));
	}

	function restoresAllStubs() {
		Rdv.aggregate.restore();
	}

    
	// `Rdv.aggregate`

	function itShouldCallRdvAggregateNormally() {
		it(`should call 'Rdv.aggregate' once`, () => {
			expect(Rdv.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Rdv.aggregate' with 2 argument`, () => {
			expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Rdv.aggregate' with type matched argument`, () => {
			expect(Rdv.aggregate).to.have.been.calledWith(
                sinon.match.array,
                sinon.match.func
			);
		});
		it(`should call 'Rdv.aggregate' with matching 'idPatient'`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0]).to.have.property('$match').which.has.property('idPatient').which.deep.equals(idPatient);
		});
		it(`should call 'Rdv.aggregate' with matching 'deleted'`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0]).to.have.property('$match').which.has.property('deleted').which.is.false;
		});
		it(`should call 'Rdv.aggregate' with '$lookup'`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][1]).to.have.property('$lookup');
		});
	}

	
	// `resultingResult`

	function itShouldReturnResult(rdvType) {
		it(`should return a result`, () => {
			expect(resultingResult).to.exist;
        });
        const resultProps = [
            'idPatient',
            'idClinic',
            'idPlaceCreator',
            'rdvTime',
            'rdvComplaint',
            'rdvComplaintId',
            'rdvStatus',
            'rdvType',
            'suspectedCovid',
            'complaintNames',
            'placeCreatorDescription'
        ];
		resultProps.forEach(prop => {
			it(`should result with defined property '${prop}'`, () => {
				expect(resultingResult).to.have.property(prop).which.exist;
			});
        });
        it(`should result with 'rdvType' being '${rdvType}'`, () => {
            expect(resultingResult.rdvType).to.deep.equal(rdvType);
        });
	}

	function itShouldReturnNoResult() {
		it(`should return no result`, () => {
			expect(resultingResult).to.not.exist;
		});
	}


	// `resultingError`

	function itShouldReturnReorError(errorCode, errorStatus) {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return a REOR error`, () => {
			expect(resultingError).is.instanceOf(ReorientationError);
		});
		it(`should return REOR error with '${errorCode}' error code`, () => {
			expect(resultingError.code).to.deep.equal(errorCode);
		});
		it(`should return REOR error with message containing 'idPatient'`, () => {
			expect(resultingError.message).to.include(idPatient);
		});
		it(`should return REOR error with localizedMessage containing 'idPatient'`, () => {
			expect(resultingError.status).to.equal(errorStatus)
		});
	}

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return a basic error`, () => {
			expect(resultingError).is.instanceOf(Error);
		});
		it(`should return an error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	function itshouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}
});
