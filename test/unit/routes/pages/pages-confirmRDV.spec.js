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
const logger = require('../../../../lib/logger');
const QRCode = require('qrcode');

// System under test
const placeManager = require('../../../../lib/placeManager');
const rdvManager = require('../../../../lib/rdvManager');
const sut = require('../../../../routes/pages').confirmRDV;

describe('routes/pages.js .confirmRDV()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, sessionUserLieuPratique, rootPlaceIdRes, rootPlaceRes, rdvRes, clinicInfoRes, installationInfoRes, qrCodeRes;
	const locales = ['en', 'fr', 'fr-fr'];

	locales.forEach(locale => {
		describe(`usually - locale : ${locale}`, () => {
			let expectedAddressFormatted = encodeURIComponent( 'place adresse formatted');
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();
				req.i18n.locale = locale;
				res.locals = {
					...res.locals,
					reorInstance: 'NA'
				};

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdNormally(false);

			// `rdvManager.getInfoOneRdv`
			itShouldCallRdvManagerGetInfoOneRdvNormally();

			// `QRCode.toDataURL`

			itShouldCallQRCodeToDataURLNormally(expectedAddressFormatted);

			// `res.render`
			itShouldCallResRenderNormally();

			// `logger.log`
			itShouldNotCallLoggerLog();

			// `next`
			itShouldNotCallNext();
		});
	});

	locales.forEach(locale => {
		describe(`usually, with missing 'fr' lang in rdv complaint - locale : ${locale}`, () => {
			let expectedAddressFormatted = encodeURIComponent( 'place adresse formatted');
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				rdvRes.complaintNames = {
					'en': 'name',
					'fr-fr': 'nom fr'
				};

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();
				req.i18n.locale = locale;
				res.locals = {
					...res.locals,
					reorInstance: 'NA'
				};

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdNormally(false);

			// `rdvManager.getInfoOneRdv`
			itShouldCallRdvManagerGetInfoOneRdvNormally();

			// `QRCode.toDataURL`
			itShouldCallQRCodeToDataURLNormally(expectedAddressFormatted);

			// `res.render`
			itShouldCallResRenderNormally();

			// `logger.log`
			itShouldNotCallLoggerLog();

			// `next`
			itShouldNotCallNext();
		});
	});

	locales.forEach(locale => {
		describe(`usually, with user lieu pratique as admin - locale : ${locale}`, () => {
			let expectedAddressFormatted = encodeURIComponent( 'place adresse formatted');
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				requestOptions.user.lieuPratique = '00'; // admin ID

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();
				req.i18n.locale = locale;
				res.locals = {
					...res.locals,
					reorInstance: 'NA'
				};

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally(true);

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdNormally(false);

			// `rdvManager.getInfoOneRdv`
			itShouldCallRdvManagerGetInfoOneRdvNormally();

			// `QRCode.toDataURL`
			itShouldCallQRCodeToDataURLNormally(expectedAddressFormatted);

			// `res.render`
			itShouldCallResRenderNormally();

			// `logger.log`
			itShouldNotCallLoggerLog();

			// `next`
			itShouldNotCallNext();
		});
	});

	locales.forEach(locale => {
		describe(`usually, with rdv's place creator ID as admin - locale : ${locale}`, () => {
			let expectedAddressFormatted = encodeURIComponent( 'place adresse formatted');
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				rdvRes.idPlaceCreator = '00'; // admin ID

				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();
				req.i18n.locale = locale;
				res.locals = {
					...res.locals,
					reorInstance: 'NA'
				};

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getRootPlaceId`
			itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

			// `placeManager.getPlaceById`
			itShouldCallPlaceManagerGetPlaceByIdNormally(true);

			// `rdvManager.getInfoOneRdv`
			itShouldCallRdvManagerGetInfoOneRdvNormally();

			// `QRCode.toDataURL`
			itShouldCallQRCodeToDataURLNormally(expectedAddressFormatted);

			// `res.render`
			itShouldCallResRenderNormally();

			// `logger.log`
			itShouldNotCallLoggerLog();

			// `next`
			itShouldNotCallNext();
		});
	});

	describe(`usually, with external RDV with Doctor`, () => {
		let expectedAddressFormatted = encodeURIComponent( 'doctor formatted address');
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete rdvRes.idClinic;
			rdvRes.doctor = {
				doctorId: 5,
				formattedAddress: 'doctor formatted address'
			}

			rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(null, rdvRes));

			placeManager.getPlaceById.onCall(1).callsFake((placeId, options, i18n, callback) => callback(null, installationInfoRes));	// Le deuxième appelle à cette function est skip.

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			res.locals = {
				...res.locals,
				reorInstance: 'NA'
			};

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		_itShouldCallFirstPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvNormally();

		// `QRCode.toDataURL`

		itShouldCallQRCodeToDataURLNormally(expectedAddressFormatted);

		// `res.render`
		itShouldCallResRenderNormallyForExternalRdv(true);

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();
	});

	describe(`usually, with external RDV`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete rdvRes.idClinic;
			rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(null, rdvRes));

			placeManager.getPlaceById.onCall(1).callsFake((placeId, options, i18n, callback) => callback(null, installationInfoRes));	// Le deuxième appelle à cette function est skip.

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			res.locals = {
				...res.locals,
				reorInstance: 'NA'
			};

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		_itShouldCallFirstPlaceManagerGetPlaceByIdNormally();

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvNormally();

		// `QRCode.toDataURL`
		itShouldNotCallQRCodeToDataURL();

		// `res.render`
		itShouldCallResRenderNormallyForExternalRdv(false);

		// `logger.log`
		itShouldNotCallLoggerLog();

		// `next`
		itShouldNotCallNext();
	});

	describe(`when error in 'placeManager.getRootPlaceId'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error in first placeManager.getRootPlaceId');
			placeManager.getRootPlaceId.callsFake((lieuPratique, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		itShouldNotCallFirstPlaceManagerGetPlaceById();
		itShouldNotCallSecondPlaceManagerGetPlaceById();
		itShouldNotCallThirdPlaceManagerGetPlaceById();

		// `rdvManager.getInfoOneRdv`
		itShouldNotCallRdvManagerGetInfoOneRdv();

		// `QRCode.toDataURL`
		itShouldNotCallQRCodeToDataURL();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when error in first 'placeManager.getPlaceById'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error in first placeManager.getPlaceById');
			placeManager.getPlaceById.onCall(0).callsFake((rootPlaceId, options, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		_itShouldCallFirstPlaceManagerGetPlaceByIdNormally();
		itShouldNotCallSecondPlaceManagerGetPlaceById();
		itShouldNotCallThirdPlaceManagerGetPlaceById();

		// `rdvManager.getInfoOneRdv`
		itShouldNotCallRdvManagerGetInfoOneRdv();

		// `QRCode.toDataURL`
		itShouldNotCallQRCodeToDataURL();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when error in 'rdvManager.getInfoOneRdv'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error in rdvManager.getInfoOneRdv');
			rdvManager.getInfoOneRdv.callsFake((idPatient, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		_itShouldCallFirstPlaceManagerGetPlaceByIdNormally();
		itShouldNotCallSecondPlaceManagerGetPlaceById();
		itShouldNotCallThirdPlaceManagerGetPlaceById();

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvNormally();

		// `QRCode.toDataURL`
		itShouldNotCallQRCodeToDataURL();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when error in second 'placeManager.getPlaceById'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error in second placeManager.getPlaceById');
			placeManager.getPlaceById.onCall(1).callsFake((rootPlaceId, options, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		_itShouldCallFirstPlaceManagerGetPlaceByIdNormally();
		_itShouldCallSecondPlaceManagerGetPlaceByIdNormally();
		itShouldNotCallThirdPlaceManagerGetPlaceById();

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvNormally();

		// `QRCode.toDataURL`
		itShouldNotCallQRCodeToDataURL();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when error in third 'placeManager.getPlaceById'`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some error in third placeManager.getPlaceById');
			placeManager.getPlaceById.onCall(2).callsFake((rootPlaceId, options, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally(false);

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvNormally();

		// `QRCode.toDataURL`
		itShouldNotCallQRCodeToDataURL();

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();
	});

	describe(`when error in 'QRCode.toDataURL'`, () => {
		let expectedAddressFormatted = encodeURIComponent( 'place adresse formatted');
		before(() => {
			loggerHelper.reset();

			stubDependencies();


			error = new Error('some QRCode.toDataURL error');
			QRCode.toDataURL.callsFake((url, options, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally(false);

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally(false);

		// `rdvManager.getInfoOneRdv`
		itShouldCallRdvManagerGetInfoOneRdvNormally();

		// `QRCode.toDataURL`
		itShouldCallQRCodeToDataURLNormally(expectedAddressFormatted);

		// `res.render`
		itShouldNotCallResRender();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `next`
		itShouldCallNextWithError();
	});

	function stubDependencies() {
		sessionUserLieuPratique = '01';

		requestOptions = {
			params: {
				idPatient: '123456'
			},
			user: {
				lieuPratique: sessionUserLieuPratique
			}
		};

		rootPlaceIdRes = '02';
		sinon.stub(placeManager, 'getRootPlaceId').callsFake((lieuPratique, callback) => callback(null, rootPlaceIdRes));

		rootPlaceRes = {
			logoImage: '',
			locale: 'fr'
		};
		sinon.stub(placeManager, 'getPlaceById');
		placeManager.getPlaceById.onCall(0).callsFake((rootPlaceId, options, i18n, callback) => callback(null, rootPlaceRes));

		rdvRes = {
			idClinic: '02',
			idPlaceCreator: rootPlaceIdRes,
			complaintNames: {
				'fr': 'nom',
				'en': 'name',
				'fr-fr': 'nom fr'
			}
		};
		sinon.stub(rdvManager, 'getInfoOneRdv').callsFake((idPatient, i18n, callback) => callback(null, rdvRes));

		clinicInfoRes = {   // Les infos ici n'ont pas d'importances puisqu'elles ne sont pas utilisées dans la fonction `confirmRDV`.
			name: 'nom de clinique',
			description: 'description de clinique',
			placeType: 'clinic',
			formattedAddress: 'place adresse formatted'
		};
		placeManager.getPlaceById.onCall(1).callsFake((rdvClinicId, options, i18n, callback) => callback(null, clinicInfoRes));

		installationInfoRes = {
			description: 'un endroit'
		};
		placeManager.getPlaceById.onCall(2).callsFake((placeId, options, i18n, callback) => callback(null, installationInfoRes));

		qrCodeRes = 'une chaine de caractere beaucoup trop longue';
		sinon.stub(QRCode, 'toDataURL').callsFake((url, options, callback) => callback(null, qrCodeRes));
	}

	function restoresAllStubs() {
		placeManager.getRootPlaceId.restore();
		placeManager.getPlaceById.restore();
		rdvManager.getInfoOneRdv.restore();
		QRCode.toDataURL.restore();
	}


	// `placeManager.getRootPlaceId`

	function itShouldCallPlaceManagerGetRootPlaceIdNormally(isUserSessionIdZero) {
		it(`should call 'placeManager.getRootPlaceId' once`, () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getRootPlaceId' with 2 params`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'placeManager.getRootPlaceId' with user's 'lieuPratique'`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args[0]).to.deep.equals(
				isUserSessionIdZero ? '12' : sessionUserLieuPratique
			);
		});
		it(`should call 'placeManager.getRootPlaceId' with a callback`, () => {
			expect(placeManager.getRootPlaceId.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdNormally(isIdPlaceCreatorZero) {
		it(`should call 'placeManager.getPlaceById' thrice`, () => {
			expect(placeManager.getPlaceById).to.have.been.calledThrice;
		});

		_itShouldCallFirstPlaceManagerGetPlaceByIdNormally();
		_itShouldCallSecondPlaceManagerGetPlaceByIdNormally();
		_itShouldCallThirdPlaceManagerGetPlaceByIdNormally(isIdPlaceCreatorZero)
	}

	function _itShouldCallFirstPlaceManagerGetPlaceByIdNormally() {
		it(`should call 'placeManager.getPlaceById' with 4 params on call #1`, () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with the root place ID on call #1`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[0]).to.deep.equal(rootPlaceIdRes);
		});
		it(`should call 'placeManager.getPlaceById' without options on call #1`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[1]).to.be.null;
		});
		it(`should call 'placeManager.getPlaceById' with a callback on call #1`, () => {
			expect(placeManager.getPlaceById.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function _itShouldCallSecondPlaceManagerGetPlaceByIdNormally() {
		it(`should call 'placeManager.getPlaceById' with 4 params on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(1).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with the RDV clinic ID on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(1).args[0]).to.deep.equal(rdvRes.idClinic);
		});
		it(`should call 'placeManager.getPlaceById' without options on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(1).args[1]).to.be.null;
		});
		it(`should call 'placeManager.getPlaceById' with a callback on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(1).args[3]).to.be.a('Function');
		});
	}

	function _itShouldCallThirdPlaceManagerGetPlaceByIdNormally(isIdPlaceCreatorZero) {
		it(`should call 'placeManager.getPlaceById' with 4 params on call #3`, () => {
			expect(placeManager.getPlaceById.getCall(2).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with the RDV clinic ID on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(2).args[0]).to.deep.equal(
				isIdPlaceCreatorZero ? '12' : rootPlaceIdRes
			);
		});
		it(`should call 'placeManager.getPlaceById' with options on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(2).args[1]).to.exist;
		});
		it(`should call 'placeManager.getPlaceById' with 'description' option on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(2).args[1]).to.have.property('description').which.deep.equals(1);
		});
		it(`should call 'placeManager.getPlaceById' with '_id' option on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(2).args[1]).to.have.property('_id').which.deep.equals(0);
		});
		it(`should call 'placeManager.getPlaceById' with a callback on call #2`, () => {
			expect(placeManager.getPlaceById.getCall(2).args[3]).to.be.a('Function');
		});
	}

	function itShouldNotCallFirstPlaceManagerGetPlaceById() {
		it(`should not call first 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById.getCall(1)).to.be.null
		});
	}

	function itShouldNotCallSecondPlaceManagerGetPlaceById() {
		it(`should not call second 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById.getCall(2)).to.be.null
		});
	}

	function itShouldNotCallThirdPlaceManagerGetPlaceById() {
		it(`should not call third 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById.getCall(3)).to.be.null
		});
	}


	// `rdvManager.getInfoOneRdv`

	function itShouldCallRdvManagerGetInfoOneRdvNormally() {
		it(`should call 'rdvManager.getInfoOneRdv' once`, () => {
			expect(rdvManager.getInfoOneRdv).to.have.been.calledOnce;
		});
		it(`should call 'rdvManager.getInfoOneRdv' with 3 arguments`, () => {
			expect(rdvManager.getInfoOneRdv.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'rdvManager.getInfoOneRdv' with matching type arguments`, () => {
			expect(rdvManager.getInfoOneRdv).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'rdvManager.getInfoOneRdv' with patient's ID`, () => {
			expect(rdvManager.getInfoOneRdv.getCall(0).args[0]).to.deep.equals(requestOptions.params.idPatient);
		});
		it(`should call 'rdvManager.getInfoOneRdv' with a callback`, () => {
			expect(rdvManager.getInfoOneRdv.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallRdvManagerGetInfoOneRdv() {
		it(`should not call 'rdvManager.getInfoOneRdv'`, () => {
			expect(rdvManager.getInfoOneRdv).to.have.not.been.called;
		});
	}


	// `QRCode.toDataURL`

	function itShouldCallQRCodeToDataURLNormally(expectedFormattedAddress) {
		it(`should call 'QRCode.toDataURL' once`, () => {
			expect(QRCode.toDataURL).to.have.been.calledOnce;
		});
		it(`should call 'QRCode.toDataURL' with 3 params`, () => {
			expect(QRCode.toDataURL.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'QRCode.toDataURL' with URL which contains formatted address`, () => {
			expect(QRCode.toDataURL.getCall(0).args[0]).to.contain(expectedFormattedAddress);
		});
		it(`should call 'QRCode.toDataURL' with options`, () => {
			expect(QRCode.toDataURL.getCall(0).args[1]).to.exist;
		});
		it(`should call 'QRCode.toDataURL' with 'errorCorrectionLevel' option`, () => {
			expect(QRCode.toDataURL.getCall(0).args[1]).to.have.property('errorCorrectionLevel').which.deep.equals('H');
		});
		it(`should call 'QRCode.toDataURL' with callback`, () => {
			expect(QRCode.toDataURL.getCall(0).args[2]).to.be.a('Function');
		});
	}

	function itShouldNotCallQRCodeToDataURL() {
		it(`should not call 'QRCode.toDataURL'`, () => {
			expect(QRCode.toDataURL).to.have.not.been.called;
		});
	}


	// `res.render`

	function itShouldCallResRenderNormally() {
		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `res.render` with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('confirmRDV.pug');
		});
		it('should call `res.render` with `title` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.deep.equals(req.i18n.__('_CONFIRMRDV_PAGE_TITLE'));
		});
		it('should call `res.render` with `foundRdvInfo` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('foundRdvInfo').which.deep.equals(rdvRes);
		});
		it('should call `res.render` with `clinicInfo` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('clinicInfo').which.deep.equals(clinicInfoRes);
		});
		it('should call `res.render` with `rootPlaceLogoImage` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rootPlaceLogoImage').which.deep.equals(rootPlaceRes.logoImage);
		});
		it('should call `res.render` with `rootPlaceLocale` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rootPlaceLocale').which.deep.equals(rootPlaceRes.locale);
		});
		it('should call `res.render` with `creatorInstallation` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('creatorInstallation').which.deep.equals(installationInfoRes.description);
		});
		it('should call `res.render` with `clinicQrCode` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('clinicQrCode').which.deep.equals(qrCodeRes);
		});
		it('should call `res.render` with `reorInstance` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('reorInstance').which.deep.equals('NA');
		});
	}
	function itShouldCallResRenderNormallyForExternalRdv(hasDoctor) {
		it('should call `res.render` once', () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it('should call `res.render` with 2 params', () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it('should call `res.render` with the pug file name', () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('confirmRDV.pug');
		});
		it('should call `res.render` with `title` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.deep.equals(req.i18n.__('_CONFIRMRDV_PAGE_TITLE'));
		});
		it('should call `res.render` with `foundRdvInfo` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('foundRdvInfo').which.deep.equals(rdvRes);
		});
		it('should call `res.render` with `clinicInfo` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('clinicInfo').which.is.null;
		});
		it('should call `res.render` with `rootPlaceLogoImage` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rootPlaceLogoImage').which.deep.equals(rootPlaceRes.logoImage);
		});
		it('should call `res.render` with `rootPlaceLocale` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('rootPlaceLocale').which.deep.equals(rootPlaceRes.locale);
		});
		it('should call `res.render` with `creatorInstallation` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('creatorInstallation').which.deep.equals(installationInfoRes.description);
		});
		if (hasDoctor){
			it('should call `res.render` with `clinicQrCode` in second arg', () => {
				expect(res.render.getCall(0).args[1]).to.have.property('clinicQrCode').which.deep.equals(qrCodeRes);
			});
		} else {
			it('should call `res.render` with `clinicQrCode` in second arg', () => {
				expect(res.render.getCall(0).args[1]).to.have.property('clinicQrCode').which.is.null;
			});
		}

		it('should call `res.render` with `reorInstance` in second arg', () => {
			expect(res.render.getCall(0).args[1]).to.have.property('reorInstance').which.deep.equals('NA');
		});
	}

	function itShouldNotCallResRender() {
		it('should not call `res.render`', () => {
			expect(res.render).to.not.have.been.called;
		});
	}


	// `logger.log`

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'warn' level`, () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Authorization]' prefix message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[RDV]'));
		});
		it(`should call 'logger.log' with the error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}

	function itShouldNotCallLoggerLog() {
		it('should not call `logger.log`', () => {
			expect(logger.log).to.not.have.been.called;
		});
	}


	// `next`

	function itShouldCallNextWithError() {
		it(`should call 'next' once`, () => {
			expect(next).to.have.been.calledOnce;
		});
		it(`should call 'next' with one arg`, () => {
			expect(next.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'next' with the error`, () => {
			expect(next.getCall(0).args[0]).to.deep.equals(error);
		});
	}

	function itShouldNotCallNext() {
		it('should not call `next`', () => {
			expect(next).to.not.have.been.called;
		});
	}
});
