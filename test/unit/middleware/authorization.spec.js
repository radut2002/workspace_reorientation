'use strict';

// Testing libraries
const expect = require('chai').expect;
const sinon = require('sinon');
const sinonExpressMock = require('sinon-express-mock');
const mockReq = sinonExpressMock.mockReq;
const mockRes = sinonExpressMock.mockRes;

// Testing helpers
const loggerHelper = require('../../loggerHelper');
// System under test
const roleTypes = require('../../../lib/roles').roleTypes;
const sut = require('../../../lib/roles').requireRole;

describe('Authorization Middleware', function() {

	before('Stub' ,function() {
		loggerHelper.stub();
	});

	after('Restore', function() {
		loggerHelper.restore();
	});

	it('is a function', function() {
		expect(sut).to.be.a('Function');
	});

	describe('On a request handler creation', function() {
		var middleware;
		before('Act', function() {
			// Act
			middleware = sut([]);
		});

		it('should return a function', function(){
			expect(middleware).to.be.a('Function');
		});
		it('should accept three arguments', function() {
			expect(middleware.length).to.equal(3);
		});
	});

	describe('On a request with no user defined', function() {
		var middleware, req, res, next;
		var user = null;

		before('Prepare and act', function() {
			//prepare
			req = mockReq({body:{session:{ user: user}}});
			res = mockRes();
			next = sinon.spy();
			// Act
			middleware = sut([]);
			middleware(req, res, next);
		});

		it('does not call next()', function() {
			expect(next.notCalled).to.be.true;
		});

		it('does return a response with 403 "forbidden"', function() {
			expect(res.send.calledWith(403)).to.be.true;

		});
	});

	describe('On a request with undefined parameters', function() {
		var users = [{role : '', lieuPratique: null, email: ''},
			         {role : null, lieuPratique:'', email: ''}];
		users.forEach(function (user, i) {

			function nameOfNullProperty(target) {
				for (var member in target) {
					if (target[member] == null)
						return member;
				}
				return null;
			};

			var propertyName = nameOfNullProperty(user);
			describe('when '+ propertyName +' is not defined', function(){
				var middleware, req, res, next;

				before('Prepare and act', function() {
					//prepare
					req = mockReq({session:{ user: user}});
					res = mockRes();
					next = sinon.spy();
					// Act
					middleware = sut([]);
					middleware(req, res, next);
				});
				it('does call next("forbidden")', function() {
					expect(next.calledWith("forbidden")).to.be.true;
				});
			});
		});
	});

	describe('On a request with unknown parameters', function() {
		var users = [{role : roleTypes.UNSET, lieuPratique: 'xx', email: ''},
			{role : 'unknown', lieuPratique:'xx', email: ''}];
		users.forEach(function (user, i) {
			describe('when user.role is set to '+ user.role, function(){
				var middleware, req, res, next;

				before('Prepare and act', function() {
					//prepare
					req = mockReq({session:{ user: user}});
					res = mockRes();
					next = sinon.spy();
					// Act
					//FORCE all roles but admin
					middleware = sut([
						roleTypes.GESTIONNAIREETABLISSEMENT,
						roleTypes.GESTIONNAIREINSTALLATION,
						roleTypes.GESTIONNAIRECLINIC,
						roleTypes.INFSEARCH,
						roleTypes.INFSEARCH,
						roleTypes.TRIAGEREADONLY,
						roleTypes.AGENTCLINIC]);
					middleware(req, res, next);
				});
				it('does call next("forbidden")', function() {
					expect(next.calledWith("forbidden")).to.be.true;
				});
			});
		});
	});


	describe('On a request with define parameters', function() {
		var users = [
			{
				user:{ role : roleTypes.TRIAGEREADONLY, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: false },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: false },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: false },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: false }
				]
			},
			{
				user:{ role : roleTypes.INFTRIAGE, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: true },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: false },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: false },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: false }
				]
			},
			{
				user:{ role : roleTypes.INFSEARCH, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: true },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: true },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: false },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: false }
				]
			},
			{
				user:{ role : roleTypes.GESTIONNAIREINSTALLATION, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: true },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: true },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: false },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: false }
				]
			},
			{
				user:{ role : roleTypes.GESTIONNAIREETABLISSEMENT, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: false },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: false },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: true },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: false }
				]
			},
			{
				user:{ role : roleTypes.AGENTCLINIC, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: false },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: false },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: false },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: false }
				]
			},
			{
				user:{ role : roleTypes.GESTIONNAIRECLINIC, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: false },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: false },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: false },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: false },
					{ requiredRole: roleTypes.ADMIN, shouldPass: false },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: true }
				]
			},
			{
				user:{ role : roleTypes.ADMIN, lieuPratique: 'xx', email: ''},
				expectations: [
					{ requiredRole: roleTypes.INFTRIAGE, shouldPass: true },
					{ requiredRole: roleTypes.INFSEARCH, shouldPass: true },
					{ requiredRole: roleTypes.TRIAGEREADONLY, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREINSTALLATION, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIREETABLISSEMENT, shouldPass: true },
					{ requiredRole: roleTypes.ADMIN, shouldPass: true },
					{ requiredRole: roleTypes.AGENTCLINIC, shouldPass: true },
					{ requiredRole: roleTypes.GESTIONNAIRECLINIC, shouldPass: true }
				]
			}

		];

		users.forEach(function (item, index) {
			describe('when user.role is ' + item.user.role, function(){
				item.expectations.forEach(function (expectation, index) {
					describe('while required role is ' + expectation.requiredRole, function(){
						var middleware, req, res, next;

						before('Prepare and act', function() {
							//prepare
							req = mockReq({session:{ user: item.user}});
							res = mockRes();
							next = sinon.spy();
							// Act
							middleware = sut([expectation.requiredRole]);
							middleware(req, res, next);
						});

						it('does call'+  ((expectation.shouldPass) ? ' next() ': ' next("forbidden")'), function() {
							if (expectation.shouldPass){
								expect(next.called).to.be.true;
							} else {
								expect(next.calledWith("forbidden")).to.be.true;
							}
						});
					});
				});
			});
		});
	});
});
