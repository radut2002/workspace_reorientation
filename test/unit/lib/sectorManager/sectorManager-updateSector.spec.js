'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const Sector = require('mongoose').model('Sector');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

// System under test
const sut = require('../../../../lib/sectorManager').updateSector;

describe('lib/sectorManager.js .updateSector()', () => {
    let resultingError, resultingResult, sectorId, updates, expectedError, err, mockFind, findRes, findStub;

    before(() => {
        loggerHelper.stub();
    });

    after(() => {
        loggerHelper.restore();
    });

    describe(`when sectorId is NaN`, () => {
        before(done => {
            stubDependencies();

            updates = { something: 'something' };
            sectorId = 'Not a number';
            
            sut(sectorId, updates, i18n, (err, result) => {
                resultingError = err;
                resultingResult = result;
                done();
            });
        });

        after(restoreAllStubs);

        itShouldNotCallFindOneAndUpdateNormally();

        // `resulting error`
        itShouldResultWithReorError(errorCodes.InvalidParameter, 400);

        itResultsInErrorMessage('The given sector is not a number.');
    });

    describe(`when 'Sector.findOneAndUpdate' returns an error`, () => {
        before(done => {
            stubDependencies();

            updates = { something: 'something' };
            sectorId = '1';
            
            mockFind = {
                lean: function() {
                    return {
                        exec: function(callback) {
                            callback(new Error('Some error'), null);
                        }
                    }
                }
            };

            findStub.returns(mockFind);

            sut(sectorId, updates, i18n, (err, result) => {
                resultingError = err;
                resultingResult = result;
                done();
            });
        });

        after(restoreAllStubs);

        itShouldCallFindOneAndUpdateNormally();

        itShouldHaveAnError();
    });

    describe(`usually`, () => {
        before(done => {
            stubDependencies();

            updates = {
              language: {
                fr: { name: "nom 1", description: "desc" },
                en: { name: "name 1", description: "desc" }
              }
            };

            sut(sectorId, updates, i18n, (err, res) => {
                resultingError = err;
                resultingResult = res;

                done();
            });
        });

        after(restoreAllStubs);

        // `Sector.FindOneAndUpdate`
        itShouldCallFindOneAndUpdateNormally();

        itShouldNotHaveAnError();

        // Check resulting object.
        itShouldNotHaveAnId();

        itShouldNotHaveSubIds();
    });

    function stubDependencies() {
        sectorId = 1;
        updates = { someUpdate: 'something gets updated here.' };
        findRes = {
          _id: 'some id',
          language: {
            fr: { name: "un nom", description: "une description", _id: 'aaa' },
            en: { name: "a name", description: "a desc", _id: 'aaa' },
          }
        };
        mockFind = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findRes);
					}
				}
		    }
        }
        findStub = sinon.stub(Sector, 'findOneAndUpdate').returns(mockFind);
    }

    function restoreAllStubs() {
        Sector.findOneAndUpdate.restore();
    }

    // `Sector.findOneAndUpdate`

    function itShouldNotCallFindOneAndUpdateNormally() {
        it(`should not call 'Sector.findOneAndUpdate' once`, () => {
            expect(Sector.findOneAndUpdate).to.not.have.been.calledOnce;
        });
    }

    function itShouldCallFindOneAndUpdateNormally () {
		it(`should call 'Sector.findOneAndUpdate' once`, () => {
			expect(Sector.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should call 'Sector.findOneAndUpdate' with 3 arguments`, () => {
			expect(Sector.findOneAndUpdate.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'Sector.findOneAndUpdate' with matching type arguments`, () => {
			expect(Sector.findOneAndUpdate).to.have.been.calledWith(
                sinon.match.object,
				sinon.match.object,
				sinon.match.object
			);
		});
		it(`should call 'Sector.findOneAndUpate' with matching sectorId`, () => {
			expect(Sector.findOneAndUpdate.getCall(0).args[0]).to.have.property('sectorId').which.deep.equals(sectorId);
		});
		it(`should call 'Sector.findOneAndUpdate' with the demanded updates`, () => {
			expect(Sector.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set').which.deep.equals(updates);
		});
    }
    // `error`

    function itShouldResultWithReorError(code, status) {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type ReorientationError`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
		it(`results in "${ status }" error status`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('status', status);
		});
	}

    function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

    function itShouldNotHaveAnError() {
        it(`should have a null error`, () => {
            expect(resultingError).to.be.null;
        });
    }

    function itShouldHaveAnError() {
        it(`should have an error`, () => {
            expect(resultingError).to.not.be.null;
        });
    }

    // `result`
    function itShouldNotHaveAnId() {
        it(`should not have an _id`, () => {
            expect(resultingResult._id).to.not.exist;
        });
    }

    function itShouldNotHaveSubIds() {
        it(`should not have sub _id properties`, () => {
            expect(resultingResult.language.fr._id).to.not.exist;
            expect(resultingResult.language.en._id).to.not.exist;
        });
    }
});