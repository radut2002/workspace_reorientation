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

// Librairies
const doctorManager = require('../../../../lib/doctorManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

const mongoose = require('mongoose');
const Doctor = mongoose.model('Doctor');

// System under test
require('../../../../lib/db');
const sut = doctorManager.getDoctorById;

describe('doctorManager.getDoctorById()', () => {
	let doctorId, select, findOneRes, error, resultingError, resultingDoctor;
	let mockFindOne;


	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'Doctor.findOne().lean().exec()' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`some 'Doctor.findOne' error`);
			mockFindOne.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			Doctor.findOne.returns(mockFindOne);

			sut(doctorId, select, i18n,(err, result) => {
					resultingError = err;
					resultingDoctor = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingDoctor`
		itShouldNotResultWithDoctor();
	});

	describe(`when 'Doctor.findOne().lean().exec()' returns an empty result`, () => {
		before(done => {
			stubDependencies();

			mockFindOne.lean = function() {
				return {
					exec: function(callback) {
						callback(null, null);
					}
				}
			}
			Doctor.findOne.returns(mockFindOne);

			sut(doctorId, select, i18n,(err, result) => {
					resultingError = err;
					resultingDoctor = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingDoctor`
		itShouldNotResultWithDoctor();
	});

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(doctorId, select, i18n,(err, result) => {
					resultingError = err;
					resultingDoctor = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	function stubDependencies() {
		select = { };
		doctorId = 1;
		findOneRes = {

		};
		mockFindOne = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findOneRes);
					}
				}
			},
			select: function(obj) {
				return {};
			}
		}

		sinon.stub(Doctor, 'findOne').returns(mockFindOne);
	}

	function restoresAllStubs() {
		Doctor.findOne.restore();
	}


	// `Doctor.findOne`

	function itShouldCallDoctorFindOneNormally() {
		it(`should call 'Doctor.findOne' once`, () => {
			expect(Doctor.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Doctor.findOne' with 1 arg`, () => {
			expect(Doctor.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Doctor.findOne' with matching args type`, () => {
			expect(Doctor.findOne).to.have.been.calledWith(
				sinon.match.object
			);
		});
		it(`should call 'Doctor.findOne' with the place's id`, () => {
			expect(Doctor.findOne.getCall(0).args[0]).to.have.property('doctorId').which.deep.equals(doctorId);
		});
	}


	// `resultingError`

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	function itShouldResultWithReorError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type Reorientation`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
		});
		it(`should result with error code '${errorCodes.NoSuchDoctor}'`, () => {
			expect(resultingError.code).to.deep.equal(errorCodes.NoSuchDoctor);
		});
		it(`should result with error message including the doctor's ID`, () => {
			expect(resultingError.message).to.include(doctorId);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	// `resultingDoctor`

	function itShouldNotResultWithDoctor() {
		it(`should not result with a doctor`, () => {
			expect(resultingDoctor).to.not.exist;
		});
	}

	function itShouldResultWithDoctor() {
		it(`should result with a doctor`, () => {
			expect(resultingDoctor).to.exist;
		});
	}

});