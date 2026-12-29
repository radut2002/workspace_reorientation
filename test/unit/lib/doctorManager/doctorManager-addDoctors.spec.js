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
const sut = require('../../../../lib/doctorManager').addDoctors;

describe('lib/doctorManager.js .addDoctors()', () => {
	let resultingError, resultingResult, err, doctors, results, expectedError, doctorId;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'doctor.insertMany' returns a unknown error`, () => {

		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'doctor.insertMany' error`);
			Doctor.insertMany.callsFake((collection, callback) => callback(err));

			sut(doctors, i18n,(err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.insertMany`
		itShouldCallDoctorInsertManyNormally();

		// Result
		itShouldReturnResultWithNothing();

		// Error
		itResultsInErrorMessage(`some 'doctor.insertMany' error`);
	});

	describe(`when 'Doctor.insertMany' returns a reorientation error duplicatedKey in case of doctorId`, () => {
		before(done => {
			stubDependencies();

			//database error
			doctorId = 1;
			err = {code:11000, errmsg:'doctorId duplicatedKey', op:{doctorId: doctorId}};
			// Expected error
			expectedError = new ReorientationError(
				errorCodes.DuplicatedKey,
				`There is already a document with the unique value '${doctorId}' for the field "doctorId".`,
				i18n.__('_ERR_DOCTOR_DUPLICATED_KEY', doctorId),
				409
			);

			Doctor.insertMany.callsFake((collection, callback) => callback(err));

			sut(doctors, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.insertMany`
		itShouldCallDoctorInsertManyNormally();

		// Result
		itShouldReturnResultWithNothing();

		// Reorientation Error
		itShouldResultWithReorError(errorCodes.DuplicatedKey, 409);
		itResultsInErrorMessage("document with the unique value '1'");
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			sut(doctors, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.insertMany`
		itShouldCallDoctorInsertManyNormally();

		// Result
		itShouldReturnResultNormally();

	});

	function stubDependencies() {
		doctors = [
			{doctorId: 1, name:'doctor one'},
			{doctorId: 2, name:'doctor two'}
		];

		results = [
			{doctorId: 1, name:'doctor one'},
			{doctorId: 2, name:'doctor two'}
		];

		sinon.stub(Doctor, 'insertMany').callsFake((collection, callback) => callback(null, results));
	}

	function restoresAllStubs() {
		Doctor.insertMany.restore();
	}

	// `Doctor.insertMany`

	function itShouldCallDoctorInsertManyNormally () {
		it(`should call 'Doctor.insertMany' once`, () => {
			expect(Doctor.insertMany).to.have.been.calledOnce;
		});
		it(`should call 'Doctor.insertMany' with 2 arguments`, () => {
			expect(Doctor.insertMany.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Doctor.insertMany' with matching type arguments`, () => {
			expect(Doctor.insertMany).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.func
			);
		});

		it(`should call 'Doctor.insertMany' with matching elements`, () => {
			expect(Doctor.insertMany.getCall(0).args[0]).which.deep.equals(results);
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
});