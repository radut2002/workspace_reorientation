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
const sut = require('../../../../lib/doctorManager').doesDoctorExist;

describe('lib/doctorManager.js .doesDoctorExist()', () => {
	let resultingError, resultingResult, mockFind, err, doctor, expectedResult, name, hospitalIds;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when  'Doctor.findOne' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some  'Doctor.findOne' error`);
			mockFind = {
				limit: function (limit) {
					return this;
				},
				lean: function (lean) {
					return this;
				},
				exec: (callback) => callback(err)
			}
			Doctor.findOne.returns(mockFind);

			sut( name, hospitalIds,(err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// Error
		itResultsInErrorMessage(`some  'Doctor.findOne' error`);
	});

	describe(`normally return true when doctor is found`, () => {
		before(done => {
			stubDependencies();

			sut( name, hospitalIds,(err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// Result
		itResultsInTypeBoolean();
		itResultsInBooleanEqualTo(true)
	});

	describe(`normally return false when no doctor is found`, () => {
		before(done => {
			stubDependencies();

			mockFind = {
				lean: function (lean) {
					return this;
				},
				exec: (callback) => callback(null, null)
			}
			Doctor.findOne.returns(mockFind);

			sut( name, hospitalIds,(err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Doctor.findOne`
		itShouldCallDoctorFindOneNormally();

		// Result
		itResultsInTypeBoolean();
		itResultsInBooleanEqualTo(false)
	});

	function stubDependencies() {
		name = 'some name';
		hospitalIds = ['xx', 'yy']
		doctor = {name: name, hospitalIds: hospitalIds};
		expectedResult = true;

		mockFind = {
			lean: function (lean) {
				return this;
			},
			exec: (callback) => callback(null, doctor)
		}
		sinon.stub(Doctor, 'findOne').returns(mockFind);
	}

	function restoresAllStubs() {
		Doctor.findOne.restore();
	}

	function itShouldCallDoctorFindOneNormally () {
		it(`should call  'Doctor.findOne' once`, () => {
			expect(Doctor.findOne).to.have.been.calledOnce;
		});
		it(`should call  'Doctor.findOne' with no arguments`, () => {
			expect(Doctor.findOne.getCall(0).args).to.have.lengthOf(1);
		});

	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInTypeBoolean() {
		it(`results in a result of type 'boolean'`, () => {
			expect(resultingResult).to.be.a('boolean');
		});
	}

	function itResultsInBooleanEqualTo(result) {
		it(`results to equal ${result}`, () => {
			expect(resultingResult).to.eq(result);
		});
	}
});
