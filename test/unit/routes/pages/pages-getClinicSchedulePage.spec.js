'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
const placeManager = require('../../../../lib/placeManager');
const { roleTypes } = require('../../../../lib/roles');
const sut = require('../../../../routes/pages').scheduleSpecific;

describe('routes/pages.js .scheduleSpecific()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function () {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error, requestOptions, clinicId, lieuPratique, role, mockPlaces, userEmail;

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

        // `placeManager.getCLinicByIdWithSisterClinics`
        itShouldCallPlaceManagerGetClinicByIdWithSisterClinicsNormally();

		// `res.render`
		itShouldCallResRenderNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();
    });

	describe('usually, for ADMIN', () => {
		before(() => {
			loggerHelper.reset();

            stubDependencies();
            role = roleTypes.ADMIN;
            requestOptions.user.role = role;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

        // `placeManager.getCLinicByIdWithSisterClinics`
        itShouldCallPlaceManagerGetClinicByIdWithSisterClinicsNormally();

		// `res.render`
		itShouldCallResRenderNormally();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();
    });

	describe('when lieuPratique is different from the clinicId, and user role is not ADMIN', () => {
		before(() => {
			loggerHelper.reset();

            stubDependencies();

            lieuPratique = '222';
            requestOptions.user.lieuPratique = lieuPratique;

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

        // `placeManager.getCLinicByIdWithSisterClinics`
        itShouldNotCallPlaceManagerGetClinicByIdWithSisterClinics();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithWrongAccessError();
	});


	describe('when \'placeManager.getClinicByIdWithSisterClinics\' returns an error', () => {
		before(() => {
			loggerHelper.reset();

            stubDependencies();

            error = new Error('some random error');
            placeManager.getClinicByIdWithSisterClinics.callsFake((id, callback) => callback(error, null));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

        // `placeManager.getCLinicByIdWithSisterClinics`
        itShouldCallPlaceManagerGetClinicByIdWithSisterClinicsNormally();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldCallNextWithError();
	});

	function stubDependencies() {
        clinicId = '111';
        lieuPratique = '111';
        role = roleTypes.AGENTCLINIC;
        userEmail = 'a@b.c';

		requestOptions = {
			params: {
				clinicId: clinicId
			},
			body: {},
			user: {
                lieuPratique: lieuPratique,
                role: role,
                email: userEmail
			}
        };

        mockPlaces = [
            {
                description: 'some description'
            }
        ]

		sinon.stub(placeManager, 'getClinicByIdWithSisterClinics').callsFake((id, callback) => callback(null, mockPlaces));
	}

	function restoresAllStubs() {
		placeManager.getClinicByIdWithSisterClinics.restore();
	}


    // `placeManager.getCLinicByIdWithSisterClinics`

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
            expect(placeManager.getClinicByIdWithSisterClinics.getCall(0).args).to.have.lengthOf(2);
        });
        it(`should call 'placeManager.getClinicByIdWithSisterClinics' matching type arguments`, () => {
            expect(placeManager.getClinicByIdWithSisterClinics).to.have.been.calledWith(
                sinon.match.string,
                sinon.match.func
            );
        });
        it(`should call 'placeManager.getClinicByIdWithSisterClinics' with clinic's id as first arguments`, () => {
            expect(placeManager.getClinicByIdWithSisterClinics.getCall(0).args[0]).to.deep.equal(clinicId);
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
			expect(res.render.getCall(0).args[0]).to.deep.equal('scheduleClinic.pug');
		});
		it('should call \'res.render\' with \'title\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.equals(i18n.__('_SCHEDULECLINIC_TITLE', mockPlaces[0].description));
		});
		it('should call \'res.render\' with \'clinics\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('clinics').which.deep.equals(mockPlaces);
		});
		it('should call \'res.render\' with \'sisterClinicTypes\' in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('sisterClinicTypes');
		});
	}

	function itShouldNotCallResRender() {
		it('should not call \'res.render\'', () => {
			expect(res.render).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithError() {
		it('should call \'logger.log\' once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it('should call \'logger.log\' with \'error\' level', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it('should call \'logger.log\' with \'[Authorization]\' prefix message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Schedule-clinic]'));
		});
		it('should call \'logger.log\' with the user \'email\'', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(userEmail));
		});
		it('should call \'logger.log\' with the user \'role\'', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(role));
		});
		it('should call \'logger.log\' with the clinic\'s ID', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(clinicId));
		});
	}

	function itShouldNotCallLoggerLog() {
		it('should not call \'logger.log\'', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldCallNextWithWrongAccessError() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call \'next\' with the error message', () => {
			expect(next.getCall(0).args[0]).to.have.property('message').which.contains(userEmail);
		});
		it('should call \'next\' with the error status', () => {
			expect(next.getCall(0).args[0]).to.have.property('status').which.equals(403);
		});
	}

	function itShouldCallNextWithError() {
		it('should call \'next\' once', () => {
			expect(next).to.have.been.calledOnce;
		});
		it('should call \'next\' with the error message', () => {
			expect(next.getCall(0).args[0]).to.have.property('message').which.deep.equals(error.message);
		});
	}

	function itShouldNotCallNext() {
		it('should not call \'next\'', () => {
			expect(next).to.not.have.been.called;
		});
	}
});
