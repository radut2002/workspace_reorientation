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
const Doctor = require('mongoose').model('Doctor');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
// System under test
const sut = require('../../../../lib/doctorManager').addDoctor;

describe('lib/placeManager.js .addDoctor()', () => {
	let resultingError, resultingResult, doctorId, payload, err, expectedError;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'Doctor.save' returns a reorientation error duplicatedKey in case of doctorId`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = {code:11000, keyPattern:{doctorId: 99}};
			// Expected error
			expectedError = new ReorientationError(
				errorCodes.DuplicatedKey,
				`There is already a document with the unique value '${payload.doctorId}' for the field "doctorId".`,
				i18n.__('_ERR_DOCTOR_DUPLICATED_KEY', payload.doctorId),
				409
			);

			Doctor.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.save`
		itShouldCallDoctorSave();

		// `resultingResult`
		itShouldReturnResultWithNothing();

		// Reorientation Error
		itShouldResultWithReorError(errorCodes.DuplicatedKey, 409);
		itResultsInErrorMessage(`There is already a document with the unique value '99' for the field "doctorId".`);
	});

	describe(`when 'Doctor.save' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'doctor.save' error`);

			Doctor.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.save`
		itShouldCallDoctorSave();

		// `resultingResult`
		itShouldReturnResultWithNothing();

		// Reorientation Error
		itResultsInErrorMessage("some 'doctor.save' error");
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			sut(payload, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.save`
		itShouldCallDoctorSave();

		// `resultingResult`
		itShouldReturnResultNormally();
	});

	function stubDependencies() {
		doctorId = 99;
		payload = { doctorId: doctorId, name: 'some name', address: 'some address'};

		sinon.stub(Doctor.prototype, 'save').callsFake((callback) => callback(null, payload));
	}

	function restoresAllStubs() {
		Doctor.prototype.save.restore();
	}

	// `Doctor.save`

	function itShouldCallDoctorSave() {
		it(`should call 'Doctor.save' once`, () => {
			expect(Doctor.prototype.save).to.have.been.calledOnce;
		});
		it(`should call 'Doctor.save' with 1 arguments`, () => {
			expect(Doctor.prototype.save.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Doctor.save' with matching type arguments`, () => {
			expect(Doctor.prototype.save).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	// `resultingResult`

	function itShouldReturnResultWithNothing() {
		it(`should result with nothing`, () => {
			expect(resultingResult).to.not.exist;
		});
	}

	function itShouldReturnResultNormally() {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
	}

	// Reorientation Error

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
});
