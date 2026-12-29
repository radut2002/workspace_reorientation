'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const placeManager = require('../../../../lib/placeManager');
const { roleTypes } = require('../../../../lib/roles');
const placeTypes = require('../../../../lib/placeTypes');

// System under test
const sut = require('../../../../routes/pages').advancedManagement;

describe('routes/pages.js .advancedManagement()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, sessionUserLieuPratique;
	let rootPlaceIdRes, installationsRes, clinicsRes, sectorsRes, userRole;

	describe(`usually, with '${roleTypes.GESTIONNAIREETABLISSEMENT}' role`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldCallPlaceManagerGetPlacesNormally();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `res.render`
		itShouldCallResRenderNormally();

		// `next`
		itShouldNotCallNext();

	});

	describe(`usually, with '${roleTypes.ADMIN}' role`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.ADMIN;
			requestOptions.user.role = userRole;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldNotCallPlaceManagerGetRootPlaceId();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldCallPlaceManagerGetPlacesNormallyForAdmin();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldCallResRenderNormally();

		// `next`
		itShouldNotCallNext();
	});

	describe(`usually, with '${roleTypes.GESTIONNAIRECLINIC}' role`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.GESTIONNAIRECLINIC;
			requestOptions.user.role = userRole;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldCallPlaceManagerGetInstallationsForClinicFromSectorsNormally();

		// `placeManager.getPlaces`
		itShouldNotCallPlaceManagerGetPlaces();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldCallPlaceManagerGetClinicByIdWithSisterClinicsNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldCallResRenderNormally();

		// `next`
		itShouldNotCallNext();
	});

	describe(`usually, with '${roleTypes.GESTIONNAIREINSTALLATION}' role`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			userRole = roleTypes.GESTIONNAIREINSTALLATION;
			requestOptions.user.role = userRole;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldCallPlaceManagerGetPlacesNormallyForGestInstal();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `res.render`
		itShouldCallResRenderNormally();

		// `next`
		itShouldNotCallNext();
	});

	describe(`when 'placeManager.getRootPlaceId' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Needs to be any role other than ADMIN to reach the 'getRootPlaceId' function.
			userRole = roleTypes.GESTIONNAIREETABLISSEMENT;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldNotCallPlaceManagerGetPlaces();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'placeManager.getInstallationsForClinicFromSectors' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Needs to be GESTIONNAIRECLINIC role to reach the 'getInstallationsForClinicFromSectors' function.
			userRole = roleTypes.GESTIONNAIRECLINIC;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getInstallationsForClinicFromSectors.callsFake((lieuPratique, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldCallPlaceManagerGetInstallationsForClinicFromSectorsNormally();

		// `placeManager.getPlaces`
		itShouldNotCallPlaceManagerGetPlaces();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'placeManager.getPlaces' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Needs to be any role other than GESTIONNAIRECLINIC role to reach the 'getPlaces' function.
			userRole = roleTypes.GESTIONNAIREINSTALLATION;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getPlaces.callsFake((match, select, sort, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldCallPlaceManagerGetPlacesNormallyForGestInstal();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'placeManager.getClinicByIdWithSisterClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Needs to be GESTIONNAIRECLINIC role to reach the 'getClinicByIdWithSisterClinics' function.
			userRole = roleTypes.GESTIONNAIRECLINIC;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getClinicByIdWithSisterClinics.callsFake((lieuPratique, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldCallPlaceManagerGetInstallationsForClinicFromSectorsNormally();

		// `placeManager.getPlaces`
		itShouldNotCallPlaceManagerGetPlaces();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldCallPlaceManagerGetClinicByIdWithSisterClinicsNormally();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'placeManager.getAllSectorsWithClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Needs to be ADMIN role to reach the 'getAllSectorsWithClinics' function.
			userRole = roleTypes.ADMIN;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getAllSectorsWithClinics.callsFake((i18n, b, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldNotCallPlaceManagerGetRootPlaceId();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldCallPlaceManagerGetPlacesNormallyForAdmin();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally();

		// `placeManager.getSectorsWithClinics`
		itShouldNotCallPlaceManagerGetSectorsWithClinics();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when 'placeManager.getSectorsWithClinics' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			// Needs to be any other role than GESTIONNAIRECLINIC and ADMIN to reach the 'getSectorsWithClinics' function.
			userRole = roleTypes.GESTIONNAIREINSTALLATION;
			requestOptions.user.role = userRole;

			error = new Error('some random error');
			placeManager.getSectorsWithClinics.callsFake((lieuPratique, i18n, b, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getInstallationsForClinicFromSectors`
		itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors();

		// `placeManager.getPlaces`
		itShouldCallPlaceManagerGetPlacesNormallyForGestInstal();

		// `placeManager.getClinicByIdWithSisterClinics`
		itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `placeManager.getAllSectorsWithClinics`
		itShouldNotCallPlaceManagerGetAllSectorsWithClinics();

		// `placeManager.getSectorsWithClinics`
		itShouldCallPlaceManagerGetSectorsWithClinicsNormally();

		// `res.render`
		itShouldNotCallResRender();

		// `next`
		itShouldCallNextWithError();
	});

	function stubDependencies() {
		sessionUserLieuPratique = 'bb';
		userRole = roleTypes.GESTIONNAIREETABLISSEMENT;

		requestOptions = {
			params: {},
			body: {},
			user: {
				lieuPratique: sessionUserLieuPratique,
				role: userRole
			}
		};
		
		rootPlaceIdRes = '123';
		installationsRes = [];
		clinicsRes = [];
		sectorsRes = [];
		
		sinon.stub(placeManager, 'getRootPlaceId').callsFake((lieuPratique, callback) => callback(null, rootPlaceIdRes));
		sinon.stub(placeManager, 'getInstallationsForClinicFromSectors').callsFake((lieuPratique, callback) => callback(null, installationsRes));
		sinon.stub(placeManager, 'getPlaces').callsFake((match, select, sort, callback) => callback(null, installationsRes));
		sinon.stub(placeManager, 'getClinicByIdWithSisterClinics').callsFake((lieuPratique, callback) => callback(null, clinicsRes));
		sinon.stub(placeManager, 'getAllSectorsWithClinics').callsFake((i18n, b, callback) => callback(null, sectorsRes));
		sinon.stub(placeManager, 'getSectorsWithClinics').callsFake((lieuPratique, i18n, b, callback) => callback(null, sectorsRes));
	}

	function restoresAllStubs() {
		placeManager.getRootPlaceId.restore();
		placeManager.getInstallationsForClinicFromSectors.restore();
		placeManager.getPlaces.restore();
		placeManager.getClinicByIdWithSisterClinics.restore();
		placeManager.getAllSectorsWithClinics.restore();
		placeManager.getSectorsWithClinics.restore();
	}

	
	// `placeManager.getRootPlaceId`

	function itShouldNotCallPlaceManagerGetRootPlaceId() {
		it(`should call 'placeManager.getRootPlaceId'`, () => {
			expect(placeManager.getRootPlaceId).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 arguments`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.have.lengthOf(2);
		});
		it(`should call 'placeManager.getRootPlaceId' with matching type arguments`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `placeManager.getInstallationsForClinicFromSectors`

	function itShouldNotCallPlaceManagerGetInstallationsForClinicFromSectors() {
		it(`should call 'placeManager.getInstallationsForClinicFromSectors'`, () => {
			expect(placeManager.getInstallationsForClinicFromSectors).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetInstallationsForClinicFromSectorsNormally() {
		it(`should call 'placeManager.getInstallationsForClinicFromSectors' once`, () => {
			expect(placeManager.getInstallationsForClinicFromSectors).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getInstallationsForClinicFromSectors' with 2 arguments`, () => {
			expect(placeManager.getInstallationsForClinicFromSectors.getCall(0).args).to.have.have.lengthOf(2);
		});
		it(`should call 'placeManager.getInstallationsForClinicFromSectors' with matching type arguments`, () => {
			expect(placeManager.getInstallationsForClinicFromSectors).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `placeManager.getPlaces`

	function itShouldNotCallPlaceManagerGetPlaces() {
		it(`should call 'placeManager.getPlaces'`, () => {
			expect(placeManager.getPlaces).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesNormallyForAdmin() {
		it(`should call 'placeManager.getPlaces' once`, () => {
			expect(placeManager.getPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaces' with 4 arguments`, () => {
			expect(placeManager.getPlaces.getCall(0).args).to.have.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaces' with matching type arguments`, () => {
			expect(placeManager.getPlaces).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlaces' with according 'match' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[0])
				.to.have.property('placeType').which.deep.equals(placeTypes.hospital);
		});
		it(`should call 'placeManager.getPlaces' with according 'select' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('name').which.equals(1);
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('placeId').which.equals(1);
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('_id').which.equals(0);
		});
		it(`should call 'placeManager.getPlaces' with according 'sort' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[2])
				.to.have.property('placeId').which.equals(1);
		});
	}

	function itShouldCallPlaceManagerGetPlacesNormallyForGestInstal() {
		it(`should call 'placeManager.getPlaces' once`, () => {
			expect(placeManager.getPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaces' with 4 arguments`, () => {
			expect(placeManager.getPlaces.getCall(0).args).to.have.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaces' with matching type arguments`, () => {
			expect(placeManager.getPlaces).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlaces' with according 'match' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[0])
				.to.have.property('placeId')
				.which.has.property('$eq').which.deep.equals(sessionUserLieuPratique);
		});
		it(`should call 'placeManager.getPlaces' with according 'select' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('name').which.equals(1);
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('placeId').which.equals(1);
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('_id').which.equals(0);
		});
		it(`should call 'placeManager.getPlaces' with according 'sort' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[2])
				.to.have.property('placeId').which.equals(1);
		});
	}

	function itShouldCallPlaceManagerGetPlacesNormally() {
		it(`should call 'placeManager.getPlaces' once`, () => {
			expect(placeManager.getPlaces).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlaces' with 4 arguments`, () => {
			expect(placeManager.getPlaces.getCall(0).args).to.have.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaces' with matching type arguments`, () => {
			expect(placeManager.getPlaces).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlaces' with according 'match' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[0])
				.to.have.property('parentPlaces')
				.which.has.property('$in').which.deep.equals(rootPlaceIdRes);
			expect(placeManager.getPlaces.getCall(0).args[0])
				.to.have.property('placeType').which.deep.equals(placeTypes.hospital);
		});
		it(`should call 'placeManager.getPlaces' with according 'select' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('name').which.equals(1);
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('placeId').which.equals(1);
			expect(placeManager.getPlaces.getCall(0).args[1])
				.to.have.property('_id').which.equals(0);
		});
		it(`should call 'placeManager.getPlaces' with according 'sort' argument`, () => {
			expect(placeManager.getPlaces.getCall(0).args[2])
				.to.have.property('placeId').which.equals(1);
		});
	}

	// `placeManager.getClinicByIdWithSisterClinics`

	function itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics() {
		it(`should not call 'placeManager.getClinicByIdWithSisterClinics'`, () => {
			expect(placeManager.getClinicByIdWithSisterClinics).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetClinicByIdWithSisterClinicsNormally() {
		it(`should call 'placeManager.getClinicByIdWithSisterClinics' once`, () => {
			expect(placeManager.getClinicByIdWithSisterClinics).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getClinicByIdWithSisterClinics' with 2 arguments`, () => {
			expect(placeManager.getClinicByIdWithSisterClinics.getCall(0).args).to.have.have.lengthOf(2);
		});
		it(`should call 'placeManager.getClinicByIdWithSisterClinics' with matching type arguments`, () => {
			expect(placeManager.getClinicByIdWithSisterClinics).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	// `placeManager.getAllSectorsWithClinics`

	function itShouldNotCallPlaceManagerGetAllSectorsWithClinics() {
		it(`should not call 'placeManager.getAllSectorsWithClinics'`, () => {
			expect(placeManager.getAllSectorsWithClinics).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetAllSectorsWithClinicsNormally() {
		it(`should call 'placeManager.getAllSectorsWithClinics' once`, () => {
			expect(placeManager.getAllSectorsWithClinics).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getAllSectorsWithClinics' with 3 arguments`, () => {
			expect(placeManager.getAllSectorsWithClinics.getCall(0).args).to.have.have.lengthOf(3);
		});
		it(`should call 'placeManager.getAllSectorsWithClinics' with matching type arguments`, () => {
			expect(placeManager.getAllSectorsWithClinics).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}

	// `placeManager.getSectorsWithClinics`
	
	function itShouldNotCallPlaceManagerGetSectorsWithClinics() {
		it(`should not call 'placeManager.getSectorsWithClinics'`, () => {
			expect(placeManager.getSectorsWithClinics).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetSectorsWithClinicsNormally() {
		it(`should call 'placeManager.getSectorsWithClinics' once`, () => {
			expect(placeManager.getSectorsWithClinics).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getSectorsWithClinics' with 4 arguments`, () => {
			expect(placeManager.getSectorsWithClinics.getCall(0).args).to.have.have.lengthOf(4);
		});
		it(`should call 'placeManager.getSectorsWithClinics' with matching type arguments`, () => {
			expect(placeManager.getSectorsWithClinics).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}


	// `res.render`

	function itShouldCallResRenderNormally() {
		it('should call \'res.render\' once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call \'res.render\' with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call \'res.render\' with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('advancedManagement.pug');
		});
		const properties = ['title', 'installations', 'sectors', 'colors', 'currentMonth', 'lastMonth', 'caseTypes', 'apptDestination', 'rdvTypes'];
		properties.forEach(property => {
			it(`should call 'res.render' with '${property}' in second arg`, () => {
				expect(res.render.getCall(0).args[1]).to.have.property(property);
			});
		});
	}

	function itShouldNotCallResRender() {
		it('should not call \'res.render\'', () => {
			expect(res.render).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldCallNextWithError() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call \'next\' with the error', () => {
			expect(next.getCall(0).args[0]).deep.equal(error);
		});
	}

	function itShouldNotCallNext() {
		it('should not call \'next\'', () => {
			expect(next).to.not.have.been.called;
		});
	}
});
