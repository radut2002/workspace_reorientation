'use strict';

// Testing libraries
const expect = require('chai').expect;
const sinon = require('sinon');
const rewire = require('rewire');
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../loggerHelper');
const mockReq = require('../../requestHelper').mockReq;

// System under test
const exportRoutes = rewire('../../../routes/exports');
const privatePrepareDocument = exportRoutes.__get__('prepareDocument');
const sut = exportRoutes.complaintExport;
const exclusionBlocManager = require('../../../lib/exclusionBlocManager');
const complaintManager = require('../../../lib/complaintManager');
const complaintCategories = require('../../../lib/complaintCategories');
const licenseTypes  = require('../../../lib/license').licenseTypes;

describe('routes/exports.js .complaintExport()', function() {
	//region test setup
	this.timeout(10000);

	before('Hold logger', function() {
		loggerHelper.stub();
	});

	after('Restore logger', function() {
		loggerHelper.restore();
	});
	//endregion

	it('is a function', function() {
		expect(sut).to.be.a('Function');
	});

	//region success
	describe('on a successfull request', function() {

		describe('If it cannot obtain the complaints', function() {
			var req, res, next, stub, errorContent, currentEnv;

			beforeEach('Set proper env vars', function() {
				currentEnv = process.env.NEW_RELIC_APP_NAME;
				process.env.NEW_RELIC_APP_NAME = 'reorientation-local';
			});

			beforeEach('Stub and act', function () {
				// Arrange
				req = mockReq();
				res = mockRes();
				next = sinon.spy();

				stub = sinon.stub(complaintManager, 'getLocalizedComplaints').callsFake(function (locale, callback) {
					callback(new Error('Any error'), null);
				});

				errorContent = {
					status: 500
				};

				sut(req, res, next);
			});

			afterEach('Restore stubs', function () {
				stub.restore();
			});

			afterEach('Restore env var for app name', function() {
				process.env.NEW_RELIC_APP_NAME = currentEnv;
			});

			it('returns an error 500', function() {
				expect(next.calledWith(sinon.match(errorContent))).to.be.true;
			});

			it('document wasnt sent as an attachment', function () {
				expect(res.download.called).to.be.false;
			});
		});

		describe('If it cannot obtain the exclusion blocs', function() {
			var req, res, next, stub, errorContent, currentEnv;

			beforeEach('Set proper env vars', function() {
				currentEnv = process.env.NEW_RELIC_APP_NAME;
				process.env.NEW_RELIC_APP_NAME = 'reorientation-local';
			});

			beforeEach('Stub and act', function () {
				// Arrange
				req = mockReq();
				res = mockRes();
				next = sinon.spy();

				stub = sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails').callsFake(function (locale, includeChildren, callback) {
					callback(new Error('Any error'));
				});

				errorContent = {
					status: 500
				};

				sut(req, res, next);
			});

			afterEach('Restore stubs', function () {
				stub.restore();
			});

			afterEach('Restore env var for app name', function() {
				process.env.NEW_RELIC_APP_NAME = currentEnv;
			});

			it('returns an error 500', function() {
				expect(next.calledWith(sinon.match(errorContent))).to.be.true;
			});

			it('document wasnt sent as an attachment', function () {
				expect(res.download.called).to.be.false;
			});
		});

		describe('If it can obtain the complaints and the exclusion blocs', function() {
			var req, res, next, stubComplaints, stubExclusions, stubCategory, stubPrepareDoc;
			var excludeCIs = false

			var complaints = [
				{
					complaintId: '1',
					CIs: [ 'Pas Bob Gainey', 'A une carte de RAMQ']
				},
				{
					complaintId: '2',
					CIs: [ 'Pas John', 'Connait Jasper' ]
				}
			];

			var complaintsUpgraded = [
				{
					complaintId: '1',
					CIs: ['Pas Bob Gainey', 'A une carte de RAMQ'],
					categoryName: 'Legumes',
					contreIndications: [
						{
							name: 'Pas Bob Gainey\n'
						},
						{
							name: 'A une carte de RAMQ\n'
						}
					]
				},
				{
					complaintId: '2',
					CIs: ['Pas John', 'Connait Jasper'],
					categoryName: 'Legumes',
					contreIndications: [
						{
							name: 'Pas John\n'
						},
						{
							name: 'Connait Jasper\n'
						}
					]
				}
			];

			var exclusionBlocs = [
				{
					"blocId": 1,
					"name": "blocOne",
					"description": "",
					"neededRessources": [
						"Florian Joyeux"
					],
					"complaints": [
						{
							"name": "Mal aux yeux",
							"complaintId": 9001,
							"longName": "Jai mal aux yeux quand je tousse"
						},
						{
							"name": "Mal aux cils",
							"complaintId": 9002,
							"longName": "Jai mal aux cils quand mon mascara coule"
						}
					]
				},
				{
					"blocId": 2,
					"name": "blocTwo",
					"description": "",
					"neededRessources": [
						"Une coiffeuse"
					],
					"complaints": [
						{
							"name": "Mal aux cheveux",
							"complaintId": 9003,
							"longName": "Mes pointes de cheveux me heurtent"
						},
						{
							"name": "Besoin de teinture",
							"complaintId": 9004,
							"longName": "Ma couleur de teinture est dégoutante"
						}
					]
				}
			];
			var exclusionBlocsUpgraded = JSON.parse(JSON.stringify(exclusionBlocs));
			exclusionBlocsUpgraded[0].childComplaints = [
				{
					"complaintName": "Mal aux yeux\n"
				},
				{
					"complaintName": "Mal aux cils\n"
				}];
			exclusionBlocsUpgraded[1].childComplaints = [
				{
					"complaintName": "Mal aux cheveux\n"
				},
				{
					"complaintName": "Besoin de teinture\n"
				}];

			var filePath = './download/complaint/complaints.docx';
			var doc = {
				getZip: sinon.stub().returns({
					generate: sinon.stub()
				}),
				loadZip: sinon.stub(),
				setData: sinon.stub(),
				render: sinon.stub()
			};

			describe('if env is not local or ci', function () {
				var currentEnv, blocIds, includeChildren;
				beforeEach('Stub common functions', function () {
					// Arrange
					req = mockReq();
					res = mockRes();
					next = sinon.spy();
					blocIds = [];
					includeChildren = true;

					stubComplaints = sinon.stub(complaintManager, 'getLocalizedComplaints').callsFake(function (locale, callback)  {
						callback(null, complaints);
					});
					stubExclusions = sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails').callsFake(function (locale, includeChildren, callback) {
						callback(null, exclusionBlocs);
					});
				});

				beforeEach('set env var and act', function () {
					currentEnv = process.env.NEW_RELIC_APP_NAME;
					process.env.NEW_RELIC_APP_NAME = 'reorientation-prod';
					sut(req, res, next);
				});

				afterEach('Restore stubs', function() {
					stubComplaints.restore();
					stubExclusions.restore();
				});

				afterEach('Restore env var for app name', function() {
					process.env.NEW_RELIC_APP_NAME = currentEnv;
				});

				it('returns a 404', function () {
					expect(res.status.calledWith(404)).to.be.true;
				});

				it('calls next', function () {
					expect(next).to.be.called;
				});

				it('document wasnt sent as an attachment', function () {
					expect(res.download.called).to.be.false;
				});
			});

			describe('if its on the proper env', function () {
				var currentEnv, blocIds, includeChildren;
				beforeEach('Stub common functions', function () {
					// Arrange
					req = mockReq();
					res = mockRes();
					next = sinon.spy();
					blocIds = [];
					includeChildren = true;

					stubComplaints = sinon.stub(complaintManager, 'getLocalizedComplaints').callsFake(function (locale, callback)  {
						callback(null, complaints);
					});
					stubExclusions = sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails').callsFake(function (locale, includeChildren, callback) {
						callback(null, exclusionBlocs);
					});
					stubCategory = sinon.stub(complaintCategories, 'getCategoryName').returns('Legumes');
				});

				beforeEach('set env var and act', function () {
					currentEnv = process.env.NEW_RELIC_APP_NAME;
					process.env.NEW_RELIC_APP_NAME = 'reorientation-ci';
				});

				afterEach('Restore env var for app name', function() {
					process.env.NEW_RELIC_APP_NAME = currentEnv;
				});

				afterEach('Restore common stub', function() {
					stubComplaints.restore();
					stubExclusions.restore();
					stubCategory.restore();
				});

				describe('but doc.render throws an error', function () {
					var errorContent;
					beforeEach('Stub document function and Act', function () {
						errorContent = {
							status: 500
						};
						//overwrite
						doc.render = sinon.stub().throws('Doc render error');
						stubPrepareDoc = sinon.stub().returns(doc);
						exportRoutes.__set__('prepareDocument', stubPrepareDoc);	//Mock private function in the SUT

						sut(req, res, next);
					});

					afterEach('Restore stub of private method', function() {
						exportRoutes.__set__('prepareDocument', privatePrepareDocument)
					});

					it('returns a 500', function () {
						expect(next.calledWith(sinon.match(errorContent))).to.be.true;
					});

					it('document wasnt sent as an attachment', function () {
						expect(res.download.called).to.be.false;
					});
				});

				describe('and doc.render works', function () {
					beforeEach('Stub document function and Act', function () {
						doc.render = sinon.stub();
						stubPrepareDoc = sinon.stub().returns(doc);
						exportRoutes.__set__('prepareDocument', stubPrepareDoc);	//Mock private function in the SUT

						sut(req, res, next);
					});

					afterEach('Restore stub of private method', function() {
						exportRoutes.__set__('prepareDocument', privatePrepareDocument)
					});

					it('every category name is obtained', function () {
						expect(stubCategory.callCount).to.equal(complaints.length);
					});

					it('responsds with "res.send"', function () {
						expect(res.send).to.have.been.calledOnce;
					});
				});
			});
		});

	});

	//endregion

});
