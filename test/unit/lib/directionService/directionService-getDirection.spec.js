'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
require('../../../../lib/db');
const directionService = require('../../../../lib/directionService');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const utils = require('../../../../lib/utils');
const mongoose = require('mongoose');
const Direction = mongoose.model('Direction');
const Place = mongoose.model('Place');
const Doctor = mongoose.model('Doctor');
const sut = directionService.getDirection;

// Test constants
const fromPlaceId = 'from-place-id';
const fromFormattedAddress = fromPlaceId + ' formatted address, H1H 1H1';
const toPlaceId = 'to-place-id';
const toFormattedAddress = toPlaceId + ' formatted address, H1H 1H1';
const language = 'locale';
const GoogleMapsApiKey = 'google-maps-api-key';
const toDoctorId = 'to-doctor-id';
const toDoctorAddress = toDoctorId + ' formatted address, H1H 1H1';
let destinationType;

describe('directionService.getDirection()', () => {

	var places, doctor, directionResponse, error, resultingError, resultingDirection;
	var originalGoogleApiKey;

	before(() => {

		originalGoogleApiKey = process.env.GMAPS_API_KEY;
		process.env.GMAPS_API_KEY = GoogleMapsApiKey;

		loggerHelper.stub();

	});

	after(() => {

		if (originalGoogleApiKey === undefined) {
			delete process.env.GMAPS_API_KEY;
		} else {
			process.env.GMAPS_API_KEY = originalGoogleApiKey;
		}

		loggerHelper.restore();

	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when the google maps API Key is undefined', () => {

		before(done => {
			stubDependencies();
			delete process.env.GMAPS_API_KEY;

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.GMAPS_API_KEY = GoogleMapsApiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingKey);
		itDoesNotResultInDirection();
	});

	describe('when the google maps API Key is empty', () => {

		before(done => {
			stubDependencies();
			process.env.GMAPS_API_KEY = "";

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);
		after(function() {
			process.env.GMAPS_API_KEY = GoogleMapsApiKey;
		});

		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingKey);
		itDoesNotResultInDirection();
	});

	describe('when `Direction.findOne` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `Direction.findOne` low level error');
			Direction.findOne.callsFake((m, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itCallsBackWithTheError();
		itDoesNotResultInDirection();

	});

	describe('when `Place.find` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `Place.find` low level error');
			Place.find.callsFake((m, p, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itCallsBackWithTheError();
		itDoesNotResultInDirection();

	});

	describe('when `Place.findOne` raises an error', () => {

		before(done => {
			stubDependencies();

			destinationType = 'doctor';

			error = new Error('Some `Place.findOne` low level error');
			Place.findOne.callsFake((placeId, select, callback) => callback(error));

			sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itCallsBackWithTheError();
		itDoesNotResultInDirection();

	});

	describe('when `Doctor.findOne` raises an error', () => {

		before(done => {
			stubDependencies();

			destinationType = 'doctor';

			error = new Error('Some `Doctor.findOne` low level error');
			Doctor.findOne.callsFake((doctorId, select, callback) => callback(error));

			sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itCallsBackWithTheError();
		itDoesNotResultInDirection();

	});

	describe('when `utils.httpsGet` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `utils.httpsGet` low level error');
			utils.httpsGet.callsFake((url, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInDirection();

	});

	describe('when `Direction.create` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some `Direction.create` low level error');
			Direction.create.callsFake((document, callback) => callback(error));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itCallsBackWithTheError();
		itDoesNotResultInDirection();

	});

	describe('when places are not found', () => {
		describe('for destinationType set to "place"', () => {
			before(done => {
				stubDependencies();

				Place.find.callsFake((m, p, callback) => callback(null, []));

				sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itDidNotInvokeExternalApi();
			itResultsInErrorCode(errorCodes.NoSuchPlace);
			itResultsInErrorMessage(fromPlaceId);
			itResultsInErrorMessage(toPlaceId);
			itDoesNotResultInDirection();
		});
	});

	describe('when `from` place is not found', () => {
		describe('for destinationType set to "place"', () => {
			before(done => {
				stubDependencies();

				let placeMissingFrom = [{
					placeId: toPlaceId,
					formattedAddress: toPlaceId + ' formatted address, H1H 1H1'
				}];
				Place.find.callsFake((m, p, callback) => callback(null, placeMissingFrom));

				sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itDidNotInvokeExternalApi();
			itResultsInErrorCode(errorCodes.NoSuchPlace);
			itResultsInErrorMessage(fromPlaceId);
			itDoesNotResultInDirection();
		})

		describe('for destinationType set to "doctor"', () => {
			before(done => {
				stubDependencies();

				destinationType = 'doctor';
				Place.findOne.callsFake((m, p, callback) => callback(null, null));

				sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itDidNotInvokeExternalApi();
			itResultsInErrorCode(errorCodes.NoSuchPlace);
			itResultsInErrorMessage(fromPlaceId);
			itDoesNotResultInDirection();
		})
	});

	describe('when `from` place does not have a formatted address', () => {
		describe('for destinationType set to "place"', () => {
			before(done => {
				stubDependencies();

				let placeMissingFromAddress = [{
					placeId: fromPlaceId
				}, {
					placeId: toPlaceId,
					formattedAddress: toPlaceId + ' formatted address, H1H 1H1'
				}];
				Place.find.callsFake((m, p, callback) => callback(null, placeMissingFromAddress));

				sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itDidNotInvokeExternalApi();
			itResultsInErrorCode(errorCodes.MissingAddress);
			itResultsInErrorMessage(fromPlaceId);
			itDoesNotResultInDirection();
		});

		describe('for destinationType set to "doctor"', () => {
			before(done => {
				stubDependencies();

				destinationType = 'doctor';

				let placeMissingFromAddress = {
					placeId: fromPlaceId,
					formattedAddress: ''
				}
				Place.findOne.callsFake((m, p, callback) => callback(null, placeMissingFromAddress));

				sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itDidNotInvokeExternalApi();
			itResultsInErrorCode(errorCodes.MissingAddress);
			itResultsInErrorMessage(fromPlaceId);
			itDoesNotResultInDirection();
		});
	});

	describe('when `to` place is not found', () => {

		before(done => {
			stubDependencies();

			destinationType = 'place';

			let placeMissingTo = [{
				placeId: fromPlaceId,
				formattedAddress: fromPlaceId + ' formatted address, H1H 1H1'
			}];
			Place.find.callsFake((m, p, callback) => callback(null, placeMissingTo));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.NoSuchPlace);
		itResultsInErrorMessage(toPlaceId);
		itDoesNotResultInDirection();
	});

	describe('when `to` doctor is not found', () => {
		before(done => {
			stubDependencies();

			destinationType = 'doctor';

			Doctor.findOne.callsFake((m, p, callback) => callback(null, null));

			sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.NoSuchDoctor);
		itResultsInErrorMessage(toDoctorId);
		itDoesNotResultInDirection();
	});

	describe('when `to` place does not have a formatted address', () => {

		before(done => {
			stubDependencies();

			let placeMissingFromAddress = [{
				placeId: fromPlaceId,
				formattedAddress: fromPlaceId + ' formatted address, H1H 1H1'
			}, {
				placeId: toPlaceId
			}];
			Place.find.callsFake((m, p, callback) => callback(null, placeMissingFromAddress));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingAddress);
		itResultsInErrorMessage(toPlaceId);
		itDoesNotResultInDirection();

	});

	describe('when `to` doctor does not have a formatted address', () => {
		before(done => {
			stubDependencies();

			destinationType = 'doctor';
			doctor.formattedAddress = '';
			Doctor.findOne.callsFake((m, p, callback) => callback(null, doctor));

			sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itDidNotInvokeExternalApi();
		itResultsInErrorCode(errorCodes.MissingAddress);
		itResultsInErrorMessage(toDoctorId);
		itDoesNotResultInDirection();
	});

	describe('when the external API responds with an error', () => {

		const apiErrorMessage = 'external API error message';
		const apiErrorStatus = 'REQUEST_DENIED';

		before(done => {

			loggerHelper.reset();
			stubDependencies();

			// Changes the external API's response to an error.
			directionResponse = {
				"error_message": apiErrorMessage,
				"routes": [],
				"status": apiErrorStatus
			};

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();
		itProperlyInvokesExternalApi();
		itResultsInErrorCode(errorCodes.ExternalError);
		itLogsAnErrorMessage(apiErrorMessage);
		itLogsAnErrorMessage(apiErrorStatus);
		itDoesNotResultInDirection();

	});

	describe('usually (on cache miss)', () => {
		describe('for destinationType set to "place"', () => {
			var testStart;

			before(done => {

				testStart = new Date();

				loggerHelper.reset();
				stubDependencies();

				sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itProperlyInvokesExternalApi();
			itDoesNotResultInAnError();

			it('logs the "cache miss" event', () => {
				expect(logger.log).to.have.been.calledWith('info', sinon.match(/cache miss/gi));
			});

			it('saves the direction to the database', () => {
				expect(Direction.create).to.have.been.calledOnceWith(resultingDirection, sinon.match.func);
			});

			it('responds with processed direction', () => {

				expect(resultingDirection).to.exist;

				expect(resultingDirection).to.have.property('timestamp')
					.at.least(testStart).and.lessThan(new Date());

				expect(resultingDirection).to.have.property('sourceId', fromPlaceId);
				expect(resultingDirection).to.have.property('sourceAddress', fromFormattedAddress);
				expect(resultingDirection).to.have.property('destinationId', toPlaceId);
				expect(resultingDirection).to.have.property('destinationAddress', toFormattedAddress);
				expect(resultingDirection).to.have.property('destinationType', destinationType);
				expect(resultingDirection).to.have.property('language', language);

				expect(resultingDirection).to.have.property('copyrights', directionResponse.routes[0].copyrights);
				expect(resultingDirection).to.have.property('distance', directionResponse.routes[0].legs[0].distance.value);
				expect(resultingDirection).to.have.property('duration', directionResponse.routes[0].legs[0].duration.value);
				expect(resultingDirection).to.have.property('path', directionResponse.routes[0].overview_polyline.points);

			});
		});

		describe('for destinationType set to "doctor"', () => {
			var testStart;

			before(done => {

				testStart = new Date();

				loggerHelper.reset();
				stubDependencies();

				destinationType = 'doctor';
				resultingDirection.destinationId = toDoctorId;
				resultingDirection.destinationAddress = toDoctorAddress;
				resultingDirection.destinationType = destinationType;

				sut(fromPlaceId, toDoctorId, destinationType, language, (err, result) => {
					resultingError = err;
					resultingDirection = result;
					done();
				});

			});

			after(restoreAllStubs);

			itLookedInTheCache();
			itProperlyInvokesExternalApi();
			itDoesNotResultInAnError();

			it('logs the "cache miss" event', () => {
				expect(logger.log).to.have.been.calledWith('info', sinon.match(/cache miss/gi));
			});

			it('saves the direction to the database', () => {
				expect(Direction.create).to.have.been.calledOnceWith(resultingDirection, sinon.match.func);
			});

			it('responds with processed direction', () => {

				expect(resultingDirection).to.exist;

				expect(resultingDirection).to.have.property('timestamp')
					.at.least(testStart).and.lessThan(new Date());

				expect(resultingDirection).to.have.property('sourceId', fromPlaceId);
				expect(resultingDirection).to.have.property('sourceAddress', fromFormattedAddress);
				expect(resultingDirection).to.have.property('destinationId', toDoctorId);
				expect(resultingDirection).to.have.property('destinationAddress', toDoctorAddress);
				expect(resultingDirection).to.have.property('destinationType', destinationType);
				expect(resultingDirection).to.have.property('language', language);

				expect(resultingDirection).to.have.property('copyrights', directionResponse.routes[0].copyrights);
				expect(resultingDirection).to.have.property('distance', directionResponse.routes[0].legs[0].distance.value);
				expect(resultingDirection).to.have.property('duration', directionResponse.routes[0].legs[0].duration.value);
				expect(resultingDirection).to.have.property('path', directionResponse.routes[0].overview_polyline.points);

			});
		});

	});

	describe('usually (on cache hit)', () => {
		var cachedDirection;

		before(done => {

			loggerHelper.reset();
			stubDependencies();

			cachedDirection = {
				timestamp: new Date(Date.now() - 6000),
				sourceId: fromPlaceId,
				sourceAddress: fromFormattedAddress,
				destinationPlaceId: toPlaceId,
				destinationAddress: toFormattedAddress,
				destinationType: destinationType,
				language: language,
				copyrights: 'copyrights text',
				distance: 5500,
				duration: 12 * 60,
				path: 'an encoded points string'
			};
			Direction.findOne.callsFake((m, callback) => callback(null, cachedDirection));

			sut(fromPlaceId, toPlaceId, destinationType, language, (err, result) => {
				resultingError = err;
				resultingDirection = result;
				done();
			});

		});

		after(restoreAllStubs);

		itLookedInTheCache();

		it('did not invoke `Place.find`', () => {
			expect(Place.find).to.not.have.been.called;
		});

		itDidNotInvokeExternalApi();

		it('did not invoke `Direction.create`', () => {
			expect(Direction.create).to.not.have.been.called;
		});

		itDoesNotResultInAnError();

		it('responds with cached direction', () => {
			expect(resultingDirection).to.equal(cachedDirection);
		});
	});

	function stubDependencies() {

		sinon.stub(Direction, 'findOne').callsFake((m, callback) => callback(null, null));
		sinon.stub(Direction, 'create').callsFake((docs, callback) => callback(null, docs));

		places = [{
			placeId: fromPlaceId,
			formattedAddress: fromFormattedAddress
		}, {
			placeId: toPlaceId,
			formattedAddress: toFormattedAddress
		}];

		doctor = {
			doctorId: toDoctorId,
			formattedAddress: toDoctorAddress
		}

		destinationType = 'place';

		sinon.stub(Place, 'find').callsFake((m, p, callback) => callback(null, places));
		sinon.stub(Place, 'findOne').callsFake((placeId, select, callback) => callback(null, places[0]));
		sinon.stub(Doctor, 'findOne').callsFake((doctorId, select, callback) => callback(null, doctor));

		directionResponse = {
			"geocoded_waypoints": [
				// TRIMMED
			],
			"routes": [
				{
					"bounds": {
						"northeast": {
							"lat": 45.5341082,
							"lng": -73.6970853
						},
						"southwest": {
							"lat": 45.51585670000001,
							"lng": -73.72325189999999
						}
					},
					"copyrights": "Données cartographiques ©2019 Google",
					"legs": [
						{
							"distance": { "text": "3,6 km", "value": 3588 },
							"duration": { "text": "12 minutes", "value": 744 },
							"end_address": toFormattedAddress,
							"end_location": { "lat": 45.5160934, "lng": -73.6970853 },
							"start_address": fromFormattedAddress,
							"start_location": { "lat": 45.5329517, "lng": -73.715232 },
							"steps": [
								// TRIMMED
							],
							"traffic_speed_entry": [],
							"via_waypoint": []
						}
					],
					"overview_polyline": {
						"points": "}c|tGdo|`MQSLMFa@C[QUICM@KBKRCP?RHX{CpFOPz@nBzApCf@hABDPJf@hAn..." // TRIMMED
					},
					"summary": "Boulevard Marcel-Laurin/QC-117 S",
					"warnings": [],
					"waypoint_order": []
				}
			],
			"status": "OK"
		};
		sinon.stub(utils, 'httpsGet')
			.callsFake((url, callback) => callback(null, Buffer.from(JSON.stringify(directionResponse))));
	}

	function restoreAllStubs() {
		Direction.findOne.restore();
		Direction.create.restore();
		Place.find.restore();
		Place.findOne.restore();
		Doctor.findOne.restore();
		utils.httpsGet.restore();
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});
	}

	function itLogsAnErrorMessage(message) {
		it(`logs an error message containing "${ message }"`, () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match(message));
		});
	}

	function itResultsInErrorCode(code) {
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itDoesNotResultInDirection() {
		it('does not result in direction', () => {
			expect(resultingDirection).not.to.exist;
		});
	}

	function itDoesNotResultInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	function itLookedInTheCache() {
		it('looked in the cache', () => {
			if (destinationType === 'place') {
				expect(Direction.findOne).to.have.been.calledOnceWith(
					sinon.match({
						sourceId: fromPlaceId,
						destinationId: toPlaceId,
						destinationType: destinationType,
						language: language
					}),
					sinon.match.func
				);
			} else {
				expect(Direction.findOne).to.have.been.calledOnceWith(
					sinon.match({
						sourceId: fromPlaceId,
						destinationId: toDoctorId,
						destinationType: destinationType,
						language: language
					}),
					sinon.match.func
				);
			}
		});
	}

	function itDidNotInvokeExternalApi() {
		it('did not invoke external API', () => {
			expect(utils.httpsGet).to.not.have.been.called;
		});
	}

	function itProperlyInvokesExternalApi() {
		it('properly invokes external API', () => {
			expect(utils.httpsGet).to.have.been.calledOnce;

			let url = utils.httpsGet.getCall(0).args[0];

			expect(url).to.contain('origin=' + encodeURIComponent(fromFormattedAddress));
			if(destinationType === 'place'){
				expect(url).to.contain('destination=' + encodeURIComponent(toFormattedAddress));
			} else {
				expect(url).to.contain('destination=' + encodeURIComponent(toDoctorAddress));
			}
			expect(url).to.contain('key=' + encodeURIComponent(GoogleMapsApiKey));
			expect(url).to.contain('language=' + encodeURIComponent(language))
		});
	}

});
