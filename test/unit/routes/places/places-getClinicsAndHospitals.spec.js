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
const placeTypes = require('../../../../lib/placeTypes');
const sectorManager = require('../../../../lib/sectorManager');
const placeManager = require('../../../../lib/placeManager');
const exclusionBlocManager = require('../../../../lib/exclusionBlocManager');
const directionService = require('../../../../lib/directionService');

// System under test
const { roleTypes } = require('../../../../lib/roles');
const sut = require('../../../../routes/places').getClinicsAndHospitals;

describe(`routes/places.js .getClinicsAndHospitals()`, () => {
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
	let requestOptions, responseOptions, rootPlace, hospitals, sectors, clinics, placeDetailsResult, updateResult, excludedPathology, exclusionBlocks;

	describe(`when user role is admin and 'placeManager.getPlacesByTypes' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.session.user.role = roleTypes.ADMIN;

			error = new Error('some `placeManager.getPlacesByTypes` error');
			placeManager.getPlacesByTypes.callsFake((placesType, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldCallPlaceManagerGetPlacesByTypesNormally();

		// `placeManager.getPlaceBy`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `placeManager.getPlacesBy`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `sectorManager.getSectorsById`
		itShouldNotCallSectorManagerGetSectorsById();

		// `placeManager.getPlacesWithSearch`
		itShouldNotCallPlaceManagerGetPlacesWithSearch();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when user role is gestEtablissement and 'placeManager.getPlaceById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.session.user.role = roleTypes.GESTIONNAIREETABLISSEMENT;

			error = new Error('some `placeManager.getPlaceById` error');
			placeManager.getPlaceById.callsFake((placeId, select, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `placeManager.getPlacesBy`
		itShouldNotCallPlaceManagerGetPlacesById();

		// `sectorManager.getSectorsById`
		itShouldNotCallSectorManagerGetSectorsById();

		// `placeManager.getPlacesWithSearch`
		itShouldNotCallPlaceManagerGetPlacesWithSearch();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when user role is gestEtablissement and 'placeManager.getPlacesById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			requestOptions.session.user.role = roleTypes.GESTIONNAIREETABLISSEMENT;

			error = new Error('some `placeManager.getPlacesById` error');
			placeManager.getPlacesById.callsFake((placeIds, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `placeManager.getPlacesById`
		itShouldCallPlaceManagerGetPlacesByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldNotCallSectorManagerGetSectorsById();

		// `placeManager.getPlacesWithSearch`
		itShouldNotCallPlaceManagerGetPlacesWithSearch();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when user role is not admin or gestEtablissement and 'placeManager.getPlaceById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.getPlaceById` error');
			placeManager.getPlaceById.callsFake((placeId, select, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldNotCallSectorManagerGetSectorsById();

		// `placeManager.getPlacesWithSearch`
		itShouldNotCallPlaceManagerGetPlacesWithSearch();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'sectorManager.getSectorsById' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `sectorManager.getSectorsById` error');
			sectorManager.getSectorsById.callsFake((sectorIds, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldCallSectorManagerGetSectorsByIdNormally();

		// `placeManager.getPlacesWithSearch`
		itShouldNotCallPlaceManagerGetPlacesWithSearch();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'placeManager.getPlacesWithSearch' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `placeManager.getPlacesWithSearch` error');
			placeManager.getPlacesWithSearch.callsFake((search, placeIds, select, sort, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldCallSectorManagerGetSectorsByIdNormally();

		// `placeManager.getPlacesWithSearch`
		itShouldCallPlaceManagerGetPlacesWithSearchNormally();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'exclusionBlocManager.getAllExclusionBlockDetails' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			error = new Error('some `exclusionBlocManager.getAllExclusionBlockDetails` error');
			exclusionBlocManager.getAllExclusionBlockDetails.callsFake((locale, includeChildren, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldCallSectorManagerGetSectorsByIdNormally();

		// `placeManager.getPlacesWithSearch`
		itShouldCallPlaceManagerGetPlacesWithSearchNormally();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsNormally();

		// `directionService.getPlaceDetails`
		itShouldNotCallDirectionServiceGetPlaceDetails();

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'directionService.getPlaceDetails' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete clinics[0].location;
			placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
			placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

			error = new Error('some `directionService.getPlaceDetails` error');
			directionService.getPlaceDetails.callsFake((address, fields, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldCallSectorManagerGetSectorsByIdNormally();

		// `placeManager.getPlacesWithSearch`
		itShouldCallPlaceManagerGetPlacesWithSearchNormally();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsNormally();

		// `directionService.getPlaceDetails`
		itShouldCallDirectionServiceGetPlaceDetailsNormally(1)

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`when 'directionService.getPlaceDetails' does not return a candidate`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();
			placeDetailsResult = {
				status: "DENIED",
				message: "some error"
			};
			delete clinics[0].location;
			placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
			placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));
			directionService.getPlaceDetails.callsFake((address, fields, callback) => callback(null, placeDetailsResult));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldCallSectorManagerGetSectorsByIdNormally();

		// `placeManager.getPlacesWithSearch`
		itShouldCallPlaceManagerGetPlacesWithSearchNormally();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsNormally();

		// `directionService.getPlaceDetails`
		itShouldCallDirectionServiceGetPlaceDetailsNormally(1)

		// `placeManager.updateBasicInfos`
		itShouldNotCallPlaceManagerUpdateBasicInfos();

		// `logger.log`
		itShouldCallLoggerLogNormally();

		// `res.status`
		itShouldCallResSendNormally();
	});

	describe(`when 'placeManager.updateBasicInfos' returns an error`, () => {
		before(() => {
			loggerHelper.reset();

			stubDependencies();

			delete clinics[0].location;
			placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
			placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

			error = new Error('some `placeManager.updateBasicInfos` error');
			placeManager.updateBasicInfos.callsFake((placeId, updates, i18n, callback) => callback(error));

			req = mockReq(requestOptions);
			res = mockRes(responseOptions);
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getPlacesByTypes`
		itShouldNotCallPlaceManagerGetPlacesByTypes();

		// `placeManager.getPlaceBy`
		itShouldCallPlaceManagerGetPlaceByIdNormally(0);

		// `sectorManager.getSectorsById`
		itShouldCallSectorManagerGetSectorsByIdNormally();

		// `placeManager.getPlacesWithSearch`
		itShouldCallPlaceManagerGetPlacesWithSearchNormally();

		// `exclusionBlocManager.getAllExclusionBlockDetails`
		itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsNormally();

		// `directionService.getPlaceDetails`
		itShouldCallDirectionServiceGetPlaceDetailsNormally(1)

		// `placeManager.updateBasicInfos`
		itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

		// `logger.log`
		itShouldCallLoggerLogWithError();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');
	});

	describe(`usually`, () => {
		describe(`when useSupportPandemicClinics is set to false and complaintId is not in pandemicPathologies`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				clinics.splice(0, 1); // remove clinic at index 0 since it is in a supportPandemic sector

				placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
				placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `placeManager.getPlaceBy`
			itShouldCallPlaceManagerGetPlaceByIdNormally(0);

			// `sectorManager.getSectorsById`
			itShouldCallSectorManagerGetSectorsByIdNormally();

			// `placeManager.getPlacesWithSearch`
			itShouldCallPlaceManagerGetPlacesWithSearchNormally();

			// `exclusionBlocManager.getAllExclusionBlockDetails`
			itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsNormally();

			// `directionService.getPlaceDetails`
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// `placeManager.updateBasicInfos`
			itShouldNotCallPlaceManagerUpdateBasicInfos();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.status`
			itShouldCallResSendNormally();
			itShouldCallResSendWith(1, 2);
		});

		describe(`when useSupportPandemicClinics is set to true and complaintId is not in pandemicPathologies`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				requestOptions.query.useSupportPandemicClinics = 'true';

				placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
				placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `placeManager.getPlaceBy`
			itShouldCallPlaceManagerGetPlaceByIdNormally(0);

			// `sectorManager.getSectorsById`
			itShouldCallSectorManagerGetSectorsByIdNormally();

			// `placeManager.getPlacesWithSearch`
			itShouldCallPlaceManagerGetPlacesWithSearchNormally();

			// `directionService.getPlaceDetails`
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// `placeManager.updateBasicInfos`
			itShouldNotCallPlaceManagerUpdateBasicInfos();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.status`
			itShouldCallResSendNormally();
			itShouldCallResSendWith(1, 2);
		});

		describe(`when a place is missing a location property`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				delete clinics[0].location;
				placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
				placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `placeManager.getPlaceBy`
			itShouldCallPlaceManagerGetPlaceByIdNormally(0);

			// `sectorManager.getSectorsById`
			itShouldCallSectorManagerGetSectorsByIdNormally();

			// `placeManager.getPlacesWithSearch`
			itShouldCallPlaceManagerGetPlacesWithSearchNormally();

			// `directionService.getPlaceDetails`
			itShouldCallDirectionServiceGetPlaceDetailsNormally(1)

			// `placeManager.updateBasicInfos`
			itShouldCallPlaceManagerUpdateBasicInfosNormally(1);

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.status`
			itShouldCallResSendNormally();

			it(`should return 'location' property for all items in result.`, () => {
				expect(res.json).to.all.satisfy(function (item) {
					return (item.hasOwnProperty('location'));
				});
			});
		});

		describe(`when useSupportPandemicClinics is set to true and complaintId is in pandemicPathologies`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				requestOptions.query.useSupportPandemicClinics = 'true';
				requestOptions.query.complaintId = 204; // 204 is "Gastro" and is part of pandemicPathologies

				placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
				placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `placeManager.getPlaceBy`
			itShouldCallPlaceManagerGetPlaceByIdNormally(0);

			// `sectorManager.getSectorsById`
			itShouldCallSectorManagerGetSectorsByIdNormally();

			// `placeManager.getPlacesWithSearch`
			itShouldCallPlaceManagerGetPlacesWithSearchNormally();

			// `directionService.getPlaceDetails`
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// `placeManager.updateBasicInfos`
			itShouldNotCallPlaceManagerUpdateBasicInfos();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.status`
			itShouldCallResSendNormally();
			itShouldCallResSendWith(1, 2);
		});

		describe(`when reorPandemicMode is set to false`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				responseOptions.locals.reorPandemicMode = false;

				placeManager.getPlaceById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, hospitals[0]));
				placeManager.getPlacesById.onCall(0).callsFake((placeIds, select, sort, callback) => callback(null, clinics));

				req = mockReq(requestOptions);
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoresAllStubs);

			// `placeManager.getPlacesByTypes`
			itShouldNotCallPlaceManagerGetPlacesByTypes();

			// `placeManager.getPlaceBy`
			itShouldCallPlaceManagerGetPlaceByIdNormally(0);

			// `sectorManager.getSectorsById`
			itShouldCallSectorManagerGetSectorsByIdNormally();

			// `placeManager.getPlacesWithSearch`
			itShouldCallPlaceManagerGetPlacesWithSearchNormally();

			// `directionService.getPlaceDetails`
			itShouldNotCallDirectionServiceGetPlaceDetails();

			// `placeManager.updateBasicInfos`
			itShouldNotCallPlaceManagerUpdateBasicInfos();

			// `logger.log`
			itShouldCallLoggerLogNormally();

			// `res.status`
			itShouldCallResSendNormally();
			itShouldCallResSendWith(1, 3);
		});
	});

	function stubDependencies() {
		rootPlace = {
			placeId: '01',
			childPlaces: ['10']
		}
		excludedPathology = {
			active: true,
			pathologyId: 101,
			blocId: 99,
			effectiveDate: "2000-01-01T05:00:00.000Z"
		}
		hospitals = [{
			placeId: '10',
			placeType: placeTypes.hospital,
			name: 'some name',
			description: 'some description',
			address: 'some address',
			formattedAddress: 'some formattedAddress',
			location: { type: 'Point', coordinates: [-73.00, 45.00] },
		}]
		sectors = [
			{
				sectorId: 1,
				clinicIds: ['11'],
				supportPandemic: true
			},
			{
				sectorId: 2,
				clinicIds: ['21'],
				supportPandemic: false
			},
			{
				sectorId: 3,
				clinicIds: ['31'],
				supportPandemic: false
			},
		]
		clinics = [
			{
				placeId: '11',
				name: 'some name',
				description: 'some description',
				address: 'some address',
				formattedAddress: 'some formattedAddress',
				location: { type: 'Point', coordinates: [-73.05, 45.01] },
				placeType: placeTypes.clinic,
				supportPandemic: true,
				excludedPathologies: [excludedPathology],
				home: false
			},
			{
				placeId: '21',
				name: 'some name',
				description: 'some description',
				address: 'some address',
				formattedAddress: 'some formattedAddress',
				location: { type: 'Point', coordinates: [-73.06, 45.02] },
				placeType: placeTypes.clinic,
				supportPandemic: true,
				excludedPathologies: [excludedPathology],
				home: false
			},
			{
				placeId: '31',
				name: 'some name',
				description: 'some description',
				address: 'some address',
				formattedAddress: 'some formattedAddress',
				location: { type: 'Point', coordinates: [-73.07, 45.03] },
				placeType: placeTypes.clinic,
				supportPandemic: false,
				excludedPathologies: [excludedPathology],
				home: false
			}
		]

		requestOptions = {
			query: {
				search: '',
				useSupportPandemicClinics: 'false',
				complaintId: 101 //this is not a SAG complaint
			},
			session: {
				user: {
					lieuPratique: '10',
					role: roleTypes.INFTRIAGE,
				}
			},
			user: {
				institution: {timezone: 'America/Toronto'}
			}
		};
		responseOptions = {
			locals: {
				reorPandemicMode: true
			}
		}

		exclusionBlocks = [{
			blocId: 99,
			name: "patho",
			neededRessources: ["some needed ressources"]
		}]

		placeDetailsResult = {
			status: "OK",
			candidates: [{ geometry: { location: { lng: -73.00, lat: 45.00 } } }]
		};

		updateResult = { n: 1, nModified: 1, ok: 1 };

		sinon.stub(placeManager, 'getPlacesByTypes').callsFake((placesType, select, sort, callback) => callback(null, hospitals));
		sinon.stub(placeManager, 'getPlaceById').callsFake((placeId, select, i18n, callback) => callback(null, rootPlace));
		sinon.stub(placeManager, 'getPlacesById').callsFake((placeIds, select, sort, callback) => callback(null, hospitals));
		sinon.stub(placeManager, 'getPlacesWithSearch').callsFake((search, placeIds, select, sort, callback) => callback(null, clinics));
		sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails').callsFake((locale, includeChildren, callback) => callback(null, exclusionBlocks));
		sinon.stub(placeManager, 'updateBasicInfos').callsFake((placeId, updates, i18n, callback) => callback(null, updateResult));
		sinon.stub(sectorManager, 'getSectorsById').callsFake((sectorIds, select, sort, callback) => callback(null, sectors));
		sinon.stub(directionService, 'getPlaceDetails').callsFake((address, fields, callback) => callback(null, placeDetailsResult));
	}

	function restoresAllStubs() {
		placeManager.getPlacesByTypes.restore();
		placeManager.getPlaceById.restore();
		placeManager.getPlacesById.restore();
		placeManager.getPlacesWithSearch.restore();
		exclusionBlocManager.getAllExclusionBlockDetails.restore();
		placeManager.updateBasicInfos.restore();
		sectorManager.getSectorsById.restore();
		directionService.getPlaceDetails.restore();
	}

	// `placeManager.getPlacesByTypes`

	function itShouldNotCallPlaceManagerGetPlacesByTypes() {
		it(`should not call 'placeManager.getPlacesByTypes'`, () => {
			expect(placeManager.getPlacesByTypes).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByTypesNormally() {
		it(`should call 'placeManager.getPlacesByTypes' once`, () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesByTypes' with 4 arguments`, () => {
			expect(placeManager.getPlacesByTypes.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlacesByTypes' with matching argument type`, () => {
			expect(placeManager.getPlacesByTypes).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.any,
				sinon.match.func
			);
		});
	}

	// `placeManager.getPlaceById`

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it(`should not call 'placeManager.getPlaceById'`, () => {
			expect(placeManager.getPlaceById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlaceByIdNormally(callNbr) {
		it(`should call 'placeManager.getPlaceById' once`, () => {
			expect(placeManager.getPlaceById).to.have.been.called;
		});
		it(`should call 'placeManager.getPlaceById' with 4 arguments`, () => {
			expect(placeManager.getPlaceById.getCall(callNbr).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlaceById' with matching argument type`, () => {
			expect(placeManager.getPlaceById.getCall(callNbr)).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// `placeManager.getPlacesById`

	function itShouldNotCallPlaceManagerGetPlacesById() {
		it(`should not call 'placeManager.getPlacesById'`, () => {
			expect(placeManager.getPlacesById).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesByIdNormally(callNbr) {
		it(`should call 'placeManager.getPlacesById' once`, () => {
			expect(placeManager.getPlacesById).to.have.been.called;
		});
		it(`should call 'placeManager.getPlacesById' with 4 arguments`, () => {
			expect(placeManager.getPlacesById.getCall(callNbr).args).to.have.lengthOf(4);
		});
		it(`should call 'placeManager.getPlacesById' with matching argument type`, () => {
			expect(placeManager.getPlacesById.getCall(callNbr)).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.any,
				sinon.match.func
			);
		});
	}

	// `placeManager.getPlacesWithSearch`

	function itShouldNotCallPlaceManagerGetPlacesWithSearch() {
		it(`should not call 'placeManager.getPlacesWithSearch'`, () => {
			expect(placeManager.getPlacesWithSearch).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerGetPlacesWithSearchNormally() {
		it(`should call 'placeManager.getPlacesWithSearch' once`, () => {
			expect(placeManager.getPlacesWithSearch).to.have.been.called;
		});
		it(`should call 'placeManager.getPlacesWithSearch' with 5 arguments`, () => {
			expect(placeManager.getPlacesWithSearch.getCall(0).args).to.have.lengthOf(5);
		});
		it(`should call 'placeManager.getPlacesWithSearch' with matching argument type`, () => {
			expect(placeManager.getPlacesWithSearch).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.array,
				sinon.match.object,
				sinon.match.any,
				sinon.match.func
			);
		});
	}

	// `exclusionBlocManager.getAllExclusionBlockDetails`

	function itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails() {
		it(`should not call 'exclusionBlocManager.getAllExclusionBlockDetails'`, () => {
			expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.not.been.called;
		});
	}

	function itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsNormally() {
		it(`should call 'exclusionBlocManager.getAllExclusionBlockDetails' once`, () => {
			expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.been.called;
		});
		it(`should call 'exclusionBlocManager.getAllExclusionBlockDetails' with 3 arguments`, () => {
			expect(exclusionBlocManager.getAllExclusionBlockDetails.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'exclusionBlocManager.getAllExclusionBlockDetails' with matching argument type`, () => {
			expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.bool,
				sinon.match.func
			);
		});
	}

	// `sectorManager.getSectorsById`

	function itShouldNotCallSectorManagerGetSectorsById() {
		it(`should not call 'sectorManager.getSectorsById'`, () => {
			expect(sectorManager.getSectorsById).to.have.not.been.called;
		});
	}

	function itShouldCallSectorManagerGetSectorsByIdNormally() {
		it(`should call 'sectorManager.getSectorsById' once`, () => {
			expect(sectorManager.getSectorsById).to.have.been.calledOnce;
		});
		it(`should call 'sectorManager.getSectorsById' with 4 arguments`, () => {
			expect(sectorManager.getSectorsById.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'sectorManager.getSectorsById' with matching argument type`, () => {
			expect(sectorManager.getSectorsById).to.have.been.calledWith(
				sinon.match.array,
				sinon.match.object,
				sinon.match.any,
				sinon.match.func
			);
		});
	}

	// 'directionService.getPlaceDetails'

	function itShouldNotCallDirectionServiceGetPlaceDetails() {
		it(`should not call 'directionService.getPlaceDetails'`, () => {
			expect(directionService.getPlaceDetails).to.have.not.been.called;
		});
	}

	function itShouldCallDirectionServiceGetPlaceDetailsNormally(nbrCall) {
		it(`should call 'directionService.getPlaceDetails' ${nbrCall} time(s)`, () => {
			expect(directionService.getPlaceDetails).to.have.callCount(nbrCall);
		});
		it(`should call 'directionService.getPlaceDetails' with matching type arguments`, () => {
			expect(directionService.getPlaceDetails).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.array,
				sinon.match.func
			);
		});
	}

	// `placeManager.updateBasicInfos`

	function itShouldNotCallPlaceManagerUpdateBasicInfos() {
		it(`should not call 'placeManager.updateBasicInfos'`, () => {
			expect(placeManager.updateBasicInfos).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceManagerUpdateBasicInfosNormally(nbrCall) {
		it(`should call 'placeManager.updateBasicInfos'  time(s)`, () => {
			expect(placeManager.updateBasicInfos).to.have.callCount(nbrCall);
		});
		it(`should call 'placeManager.updateBasicInfos' with matching argument type`, () => {
			expect(placeManager.updateBasicInfos).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// 'logger.log'

	function itShouldCallLoggerLogNormally() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'info' level`, () => {
			expect(logger.log).to.have.been.calledWith('info', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
		it(`should call 'logger.log' with user's lieuPratique`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('10'));
		});
	}

	function itShouldCallLoggerLogWithError() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
		it(`should call 'logger.log' with '[Places]' message prefix`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Places]'));
		});
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		it(`should call 'res.status' once`, () => {
			expect(res.status).to.have.been.calledOnce;
		});
		it(`should call 'res.status' with ${status}`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendNormally() {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with an array`, () => {
			expect(res.send).to.have.been.calledWith(
				sinon.match.array
			);
		});
	}

	function itShouldCallResSendWithError(msg, type) {
		it(`should call 'res.send' once`, () => {
			expect(res.send).to.have.been.calledOnce;
		});
		it(`should call 'res.send' with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
		it(`should call 'res.send' with 'message'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
		it(`should call 'res.send' with 'type'`, () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}

	function itShouldCallResSendWith(nbrHospitals, nbrClinics) {
		it(`should return ${nbrHospitals} hospital(s) for items in result.`, () => {
			let count = 0;
			res.send.getCall(0).args[0].forEach(place => {
				if (place.placeType == placeTypes.hospital) {
					count++
				}
			});
			expect(count).to.equal(nbrHospitals);
		});

		it(`should return ${nbrClinics} clinic(s) for items in result.`, () => {
			let count = 0;
			res.send.getCall(0).args[0].forEach(place => {
				if (place.placeType == placeTypes.clinic) {
					count++
				}
			});
			expect(count).to.equal(nbrClinics);
		});
	}
});
