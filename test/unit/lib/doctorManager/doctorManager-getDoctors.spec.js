'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Librairies
const doctorManager = require('../../../../lib/doctorManager');
require('../../../../lib/models/doctor');
const mongoose = require('mongoose');
const Doctor = mongoose.model('Doctor');

// System under test
require('../../../../lib/db');
const sut = doctorManager.getDoctors;

describe('doctorManager.getDoctors', () => {
	let search, hospitalIds, select, sort, findRes, error, resultingError, resultingDoctors, expectedActive, expectedRegex, expectedHopistalExpr;
	let mockFindFirst, mockFindSecond;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 5 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(5);
	});

	describe(`when 'Doctor.find().lean().exec()' returns an error on first call`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`some 'Doctor.find' error`);
			mockFindFirst.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			Doctor.find.onCall(0).returns(mockFindFirst);

			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();

		// `resultingError`
		itShouldResultWithError();

		// `resultingDoctor`
		itShouldNotResultWithDoctors();
	});

	describe(`when 'Doctor.find().lean().exec()' returns an error on second call`, () => {
		before(done => {
			stubDependencies();
			search = 'a name';
			mockFindFirst.lean = function () {
				return {
					exec: function (callback) {
						callback(null, []);
					}
				}
			}
			Doctor.find.onCall(0).returns(mockFindFirst);

			error = new Error(`some 'Doctor.find' error`);
			mockFindSecond.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			Doctor.find.onCall(1).returns(mockFindSecond);

			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(1);
		itShouldCallDoctorFindTwice();

		// `resultingError`
		itShouldResultWithError();

		// `resultingDoctor`
		itShouldNotResultWithDoctors();
	});

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	describe(`when the 'search' param is null`, () => {
		before(done => {
			stubDependencies();

			search = null;
			expectedRegex = { '$regex': new RegExp(search, 'i') };

			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	describe(`when the 'sort' param is null`, () => {
		before(done => {
			stubDependencies();

			sut(search, hospitalIds, select, null,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	describe(`when the 'hospitalIds' is an empty array`, () => {
		before(done => {
			stubDependencies();

			hospitalIds = [];

			sut(search, hospitalIds, select, sort, (err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	describe(`with search param not empty`, () => {
		before(done => {
			stubDependencies();
			search = 'petiot';
			expectedRegex = { '$regex': new RegExp(search, 'i') };
			expectedActive = {$eq: true};
			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();
		itShouldCallDoctorFindCalledWithPropertyActive();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	describe(`with hospitalIds param not empty`, () => {
		before(done => {
			stubDependencies();
			hospitalIds = [ "10", "11"];
			expectedHopistalExpr = {$in: [ "10", "11"]};
			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindOnce();
		itShouldCallDoctorFindCalledWithPropertyHospitalIds();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctor`
		itShouldResultWithDoctor();
	});

	describe(`with search param does not find an exact match on first call`, () => {
		before(done => {
			stubDependencies();
			search = 'petiot';
			mockFindFirst.lean = function () {
				return {
					exec: function (callback) {
						callback(null, []);
					}
				}
			}
			Doctor.find.onCall(0).returns(mockFindFirst);

			error = new Error(`some 'Doctor.find' error`);
			mockFindSecond.lean = function() {
				return {
					exec: function(callback) {
						callback(null, findRes);
					}
				}
			}
			Doctor.find.onCall(1).returns(mockFindSecond);

			sut(search, hospitalIds, select, sort,(err, result) => {
					resultingError = err;
					resultingDoctors = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Doctor.find`
		itShouldCallDoctorFindNormally(0);
		itShouldCallDoctorFindTwice();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingDoctors`
		itShouldResultWithDoctors();
		itIncludesResultArrayWithProperty(["doctorId","name","score"]);
	});

	function stubDependencies() {
		search = '';
		hospitalIds = [];
		select = {};
		sort = {};
		findRes = [{doctorId: 1, name: 'Dr. Petit'}];
		mockFindFirst = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findRes);
					}
				}
			},
			byName: function(obj) {
				return {};
			},
			select: function(obj) {
				return {};
			},
			sort: function(obj) {
				return {};
			},
			limit: function(obj) {
				return {};
			}
		}
		mockFindSecond = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, []);
					}
				}
			},
			select: function(obj) {
				return {};
			},
			sort: function(obj) {
				return {};
			}
		}
		sinon.stub(Doctor, 'find').returns(mockFindFirst);
	}

	function restoresAllStubs() {
		Doctor.find.restore();
	}

	// `Doctor.find`

	function itShouldCallDoctorFindOnce() {
		it(`should call 'Doctor.find' once`, () => {
			expect(Doctor.find).to.have.been.calledOnce;
		});
	}

	function itShouldCallDoctorFindTwice() {
		it(`should call 'Doctor.find' twice`, () => {
			expect(Doctor.find).to.have.been.calledTwice;
		});
	}

	function itShouldCallDoctorFindNormally(call) {

		it(`should call 'Doctor.find' on call ${call} with 1 arg`, () => {
			expect(Doctor.find.getCall(call).args).to.have.lengthOf(1);
		});
		it(`should call 'Doctor.findOne' on call ${call} with matching args type`, () => {
			expect(Doctor.find.getCall(call)).to.have.been.calledWith(
				sinon.match.object
			);
		});
	}

	function itShouldCallDoctorFindCalledWithPropertyActive() {
		it(`should call 'Doctor.find' with active set to true`, () => {
			expect(Doctor.find.getCall(0).args[0]).to.have.property('active').which.deep.equal(expectedActive);
		});
	}

	function itShouldCallDoctorFindCalledWithPropertyHospitalIds(){
		it(`should call 'Doctor.find' called with property`, () => {
			expect(Doctor.find.getCall(0).args[0]).to.have.property('hospitalIds').which.deep.equal(expectedHopistalExpr);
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

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	// `resultingDoctor`

	function itShouldNotResultWithDoctors() {
		it(`should not result with a doctor`, () => {
			expect(resultingDoctors).to.not.exist;
		});
	}

	function itShouldResultWithDoctor() {
		it(`should result with a doctor`, () => {
			expect(resultingDoctors).to.exist;
		});
	}

	function itShouldResultWithDoctors() {
		it(`should result with a doctors collection`, () => {
			expect(resultingDoctors).which.to.be.an('array').that.is.not.empty;
		});
	}

	function itIncludesResultArrayWithProperty(property) {
		it(`should result with a collection with ${property} property for all items.`, () => {
			expect(resultingDoctors)
				.to.have.all.deep.keys(property);
		});
	}

});
