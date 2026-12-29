'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;

// Libraries
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const errorCodes = require('../../../../lib/errorCodes');
const ReorientationError = require('../../../../lib/ReorientationError');
const rdvManager = require('../../../../lib/rdvManager');
const RDV_STATUSES = rdvManager.RDV_STATUSES;

// System under test
const sut = rdvManager.revertRdvStatus;

describe('rdvManager.revertRdvStatus()', () => {
	it('is 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});
	
	let resultingOldStatus, resultingRevertedStatus, resultingError, idPatient, error, rdvAggRes;

	describe(`usually`, () => {
		let revertableStatus = Object.values(RDV_STATUSES);
		revertableStatus = revertableStatus.filter(status => status !== RDV_STATUSES.TAKEN);

		revertableStatus.forEach(status => {
			describe(`when current status is ${status}`, () => {
				before(done => {
					stubDependencies();

					rdvAggRes[0].rdvStatus = status
					Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvAggRes));
		
					sut(idPatient, i18n, (err, oldStatus, revStatus) => {
						resultingError = err;
						resultingOldStatus = oldStatus;
						resultingRevertedStatus = revStatus;
						done();
					});
				});
		
				after(restoresAllStubs);
		
				// `rdvManager.getInfoOneRdv`
				itShouldCallRdvAggregateNormally();
		
				// `Rdv.updateOne`
				itShouldCallRdvUpdateOneNormally();
		
				// `resultingResult`
				itShouldResultWithStatuses();
		
				// `resultingError`
				itShouldNotResultInError();
			});
		});
	});

	const errorStatus = [
		RDV_STATUSES.TAKEN
	];
	errorStatus.forEach(status => {
		describe(`when status is '${status}' - error`, () => {
			before(done => {
				stubDependencies();

				rdvAggRes[0].rdvStatus = status
				Rdv.aggregate.callsFake((agg, callback) => callback(null, rdvAggRes));
	
				sut(idPatient, i18n, (err, oldStatus, revStatus) => {
					resultingError = err;
					resultingOldStatus = oldStatus;
					resultingRevertedStatus = revStatus;
					done();
				});
			});
	
			after(restoresAllStubs);
	
			// `rdvManager.getInfoOneRdv`
			itShouldCallRdvAggregateNormally();
	
			// `Rdv.updateOne`
			itShouldNotCallRdvUpdateOne();
	
			// `resultingResult`
			itShouldNotResultWithStatuses();
	
			// `resultingError`
			itShouldReturnReorError(
				errorCodes.BadRequest,
				'Invalid request. The following field is invalid: rdvStatus',
				i18n.__n(
					'_ERR_INVALID_REQUEST_FIELDS',
					1,
					i18n.__('_CONFIRMRDV_ERROR_LBL_RDV_STATUS')
				),
				400
			);
		});
	});

	describe(`when 'Rdv.updateOne' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');

			Rdv.updateOne.callsFake((match, set, callback) => callback(error, null));

			sut(idPatient, i18n, (err, oldStatus, revStatus) => {
				resultingError = err;
				resultingOldStatus = oldStatus;
				resultingRevertedStatus = revStatus;
				done();
			});
		});

		after(restoresAllStubs);

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvAggregateNormally();

		// `Rdv.updateOne`
		itShouldCallRdvUpdateOneNormally();

		// `resultingError`
		itShouldReturnError();
	});

	
	function stubDependencies() {
		idPatient = '12345678';
		rdvAggRes = [
			{
				rdvStatus: RDV_STATUSES.SEEN,
				placeCreator: [
					{ description: 'some description' }
				]
			}
		]

		sinon.stub(Rdv, 'aggregate').callsFake((agg, callback) => callback(null, rdvAggRes));
		sinon.stub(Rdv, 'updateOne').callsFake((match, set, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		Rdv.aggregate.restore();
		Rdv.updateOne.restore();
	}


	// `Rdv.aggregate`

	function itShouldCallRdvAggregateNormally() {
		it(`should call 'Rdv.aggregate' once`, () => {
			expect(Rdv.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'rdvManager.getInfoOneRdv' with 2 params`, () => {
			expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Rdv.aggregate' with matching type arguments`, () => {
			expect(Rdv.aggregate).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.func
			);
		});
		it(`should call 'Rdv.aggregate' with the idPatient`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0])
				.to.have.property('$match')
				.which.has.property('idPatient')
				.which.deep.equals(idPatient);
		});
	}


	// `Rdv.updateOne`

	function itShouldNotCallRdvUpdateOne() {
		it(`should not call 'Rdv.updateOne'`, () => {
			expect(Rdv.updateOne).to.have.not.been.called;
		});
	}

	function itShouldCallRdvUpdateOneNormally() {
		it(`should call 'Rdv.updateOne' once`, () => {
			expect(Rdv.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'Rdv.updateOne' with 3 arguments`, () => {
			expect(Rdv.updateOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'Rdv.updateOne' with matching type arguments`, () => {
			expect(Rdv.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `resultingResult`

	function itShouldNotResultWithStatuses() {
		it(`should not result with an old status`, () => {
			expect(resultingOldStatus).to.not.exist;
		});
		it(`should not result with a reverted status`, () => {
			expect(resultingRevertedStatus).to.not.exist;
		});
	}

	function itShouldResultWithStatuses() {
		it(`should result with an old status`, () => {
			expect(resultingOldStatus).to.exist;
		});
		it(`should result with a reverted status`, () => {
			expect(resultingRevertedStatus).to.exist;
		});
	}

	// `resultingError`

	function itShouldNotResultInError() {
		it(`should not result in an error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldReturnReorError(errorCode, errorMessage, errorLocalized, errorStatus) {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return a REOR error`, () => {
			expect(resultingError).is.instanceOf(ReorientationError);
		});
		it(`should return REOR error with '${errorCode}' error code`, () => {
			expect(resultingError.code).to.deep.equal(errorCode);
		});
		it(`should return REOR error with matching message`, () => {
			expect(resultingError.message).to.include(errorMessage);
		});
		it(`should return REOR error with matching localizedMessage`, () => {
			expect(resultingError.localizedMessage).to.equal(errorLocalized);
		});
		it(`should return REOR error with '${errorStatus}' status`, () => {
			expect(resultingError.status).to.deep.equal(errorStatus);
		});
	}

	function itShouldReturnError() {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return an error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}
});
