'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../loggerHelper');

// System under test
require('../../../lib/db');
const ReorientationError = require('../../../lib/ReorientationError');
const mongoose = require('mongoose');
const Complaint = mongoose.model('Complaint');
const complaintManager = require('../../../lib/complaintManager');
const sut = complaintManager.getComplaints;

describe('complaintManager.getComplaints()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	let cbResult, cbError, error;
	let mockFind, complaints;
	let execSpy;

	describe('normally', () => {

		before(done => {
			stubDependencies();

			sut({}, {}, {}, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.find` once', () => {
			expect(Complaint.find).to.have.been.calledOnce;
		});
		it('should call `Complaint.find` with 1 params', () => {
			expect(Complaint.find.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.find` with `match`', () => {
			expect(Complaint.find.getCall(0).args[0]).to.exist;
		});
		it('should return complaints', () => {
			expect(cbResult).to.be.an('Array').which.have.lengthOf(complaints.length);
		});
		it('should not return an error', () => {
			expect(cbError).to.be.null;
		});
	});

	describe('when `select` in payload is empty', () => {

		before(done => {
			stubDependencies();

			sut({}, null, {}, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.find` once', () => {
			expect(Complaint.find).to.have.been.calledOnce;
		});
		it('should call `Complaint.find` with 1 params', () => {
			expect(Complaint.find.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.find` with `match`', () => {
			expect(Complaint.find.getCall(0).args[0]).to.exist;
		});
		it('should return complaints', () => {
			expect(cbResult).to.be.an('Array').which.have.lengthOf(complaints.length);
		});
		it('should not return an error', () => {
			expect(cbError).to.be.null;
		});
	});

	describe('when `sort` in payload is empty', () => {

		before(done => {
			stubDependencies();

			sut({}, {}, null, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.find` once', () => {
			expect(Complaint.find).to.have.been.calledOnce;
		});
		it('should call `Complaint.find` with 1 params', () => {
			expect(Complaint.find.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.find` with `match`', () => {
			expect(Complaint.find.getCall(0).args[0]).to.exist;
		});
		it('should return complaints', () => {
			expect(cbResult).to.be.an('Array').which.have.lengthOf(complaints.length);
		});
		it('should not return an error', () => {
			expect(cbError).to.be.null;
		});
	});

	describe('when `exec` returns an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('some error');
			mockFind.exec = function (callback) {
				callback(error);
			}
			Complaint.find.returns(mockFind);

			sut({}, {}, {}, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.find` once', () => {
			expect(Complaint.find).to.have.been.calledOnce;
		});
		it('should call `Complaint.find` with 1 params', () => {
			expect(Complaint.find.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.find` with `match`', () => {
			expect(Complaint.find.getCall(0).args[0]).to.exist;
		});
		it('should return an error', () => {
			expect(cbError).to.exist;
		});
	});

	function stubDependencies() {
		complaints = [{
			complaintId: 'aa'
		},{
			complaintId: 'bb'
		}];

		mockFind = {
			select: function (select) {
				return this;
			},
			sort: function () {
				return this;
			},
			lean: function () {
				return this;
			},
			exec: function (callback) {
				callback(null, complaints);
			}
		}

		sinon.stub(Complaint, 'find').returns(mockFind);
	}

	function restoreDependencies() {
		Complaint.find.restore();
	}
});