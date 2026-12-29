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
const Complaint = require('mongoose').model('Complaint');
const complaintManager = require('../../../lib/complaintManager');
const sut = complaintManager.getComplaintById;

describe('complaintManager.getComplaintById()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let cbResult, cbError, error;
	let mockFindOne, complaintId, complaint;

	describe('normally', () => {

		before(done => {
			stubDependencies();

			sut(complaintId, {}, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.findOne` once', () => {
			expect(Complaint.findOne).to.have.been.calledOnce;
		});
		it('should call `Complaint.findOne` with 1 param', () => {
			expect(Complaint.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.findOne` with `complaintId`', () => {
			expect(Complaint.findOne.getCall(0).args[0]).to.have.property('complaintId').which.equals(complaintId);
		});
		it('should return a complaint', () => {
			expect(cbResult).to.exist;
			expect(cbResult).to.have.property('complaintId').which.deep.equals(complaintId);
		});
		it('should not return an error', () => {
			expect(cbError).to.be.null;
		});
	});

	describe('when `select` in payload is null', () => {

		before(done => {
			stubDependencies();

			sut(complaintId, null, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.findOne` once', () => {
			expect(Complaint.findOne).to.have.been.calledOnce;
		});
		it('should call `Complaint.findOne` with 1 param', () => {
			expect(Complaint.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.findOne` with `complaintId`', () => {
			expect(Complaint.findOne.getCall(0).args[0]).to.have.property('complaintId').which.equals(complaintId);
		});
		it('should return a complaint', () => {
			expect(cbResult).to.exist;
			expect(cbResult).to.have.property('complaintId').which.deep.equals(complaintId);
		});
		it('should not return an error', () => {
			expect(cbError).to.be.null;
		});
	});

	describe('when `exec` return an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('some `exec` error');
			mockFindOne.exec = function (callback) {
				callback(error);
			}
			Complaint.findOne.returns(mockFindOne);

			sut(complaintId, {}, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.findOne` once', () => {
			expect(Complaint.findOne).to.have.been.calledOnce;
		});
		it('should call `Complaint.findOne` with 1 param', () => {
			expect(Complaint.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.findOne` with `complaintId`', () => {
			expect(Complaint.findOne.getCall(0).args[0]).to.have.property('complaintId').which.equals(complaintId);
		});
		it('should return an error', () => {
			expect(cbError).to.exist;
			expect(cbError).to.equal(error);
		});
	});

	describe('when `exec` return a null complaint', () => {

		before(done => {
			stubDependencies();

			mockFindOne.exec = function (callback) {
				callback(null, null);
			}
			Complaint.findOne.returns(mockFindOne);

			sut(complaintId, {}, (err, result) => {
				cbResult = result;
				cbError = err;
				done();
			});
		});

		after(restoreDependencies);

		it('should call `Complaint.findOne` once', () => {
			expect(Complaint.findOne).to.have.been.calledOnce;
		});
		it('should call `Complaint.findOne` with 1 param', () => {
			expect(Complaint.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it('should call `Complaint.findOne` with `complaintId`', () => {
			expect(Complaint.findOne.getCall(0).args[0]).to.have.property('complaintId').which.equals(complaintId);
		});
		it('should return an error', () => {
			expect(cbError).to.exist;
		});
		it('should return an error that is instance of Reorientation Error', () => {
			expect(cbError).to.be.instanceOf(ReorientationError);
		});
		it('should return an error which has `NoSuchComplaint` code', () => {
			expect(cbError).to.have.property('code').which.deep.equals('noSuchComplaint');
		});
		it('should return an error which has property `message` with complaintId', () => {
			expect(cbError).to.have.property('message').which.contains(complaintId);
		});
		it('should return an error which has property `status`', () => {
			expect(cbError).to.have.property('status').which.deep.equals(404);
		});
	});

	function stubDependencies() {
		complaintId = 'aa';
		complaint = {
			complaintId: complaintId
		};

		mockFindOne = {
			select: function (select) {
				return this;
			},
			lean: function (){
				return this;
			},
			exec: function (callback) {
				callback(null, complaint);
			}
		}

		sinon.stub(Complaint, 'findOne').returns(mockFindOne);
	}

	function restoreDependencies() {
		Complaint.findOne.restore();
	}
});