'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Libraries
const Doctor = require('mongoose').model('Doctor');

// System under test
const sut = require('../../../../lib/doctorManager').getNextDoctorId;

describe('lib/doctorManager.js .getNextDoctorId()', () => {
	let resultingError, resultingResult, mockFindOne, err, lastDoctor, expectedResult;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'doctor.findOne' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'doctor.findOne' error`);
			mockFindOne = {
				sort: function (sort) {
					return this;
				},
				exec: (callback) => callback(err)
			}
			Doctor.findOne.returns(mockFindOne);

			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// Error
		itResultsInErrorMessage(`some 'doctor.findOne' error`);
	});

	describe(`normally`, () => {
		before(done => {
			stubDependencies();

			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		//should result in sectorId + 1 as Integer
		itResultsInDoctorIdOfTypeNumber();
		itResultsInDoctorIdIncrementedByOne();
	});

	describe(`normally, case of first id assign`, () => {
		before(done => {
			stubDependencies();
			lastDoctor = null;
			expectedResult = 1;
			sut((err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Docto.findOne`
		itShouldCallDoctorFindOneNormally();

		//should result in sectorId + 1 as Integer
		itResultsInDoctorIdOfTypeNumber();
		itResultsInDoctorIdIncrementedByOne();
	});

	function stubDependencies() {
		lastDoctor = {doctorId: 8};
		expectedResult = 9;

		mockFindOne = {
			sort: function (sort) {
				return this;
			},
			exec: (callback) => callback(null, lastDoctor)
		}
		sinon.stub(Doctor, 'findOne').returns(mockFindOne);
	}

	function restoresAllStubs() {
		Doctor.findOne.restore();
	}


	function itShouldCallDoctorFindOneNormally () {
		it(`should call 'Doctor.findOne' once`, () => {
			expect(Doctor.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Doctor.findOne' with no arguments`, () => {
			expect(Doctor.findOne.getCall(0).args).to.have.lengthOf(0);
		});

	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInDoctorIdOfTypeNumber() {
		it(`results in a doctorId of type 'number'`, () => {
			expect(resultingResult).to.be.a('number');
		});
	}

	function itResultsInDoctorIdIncrementedByOne() {
		it(`results in a doctorId incrementedByOne`, () => {
			expect(resultingResult).to.eq(expectedResult);
		});
	}
});