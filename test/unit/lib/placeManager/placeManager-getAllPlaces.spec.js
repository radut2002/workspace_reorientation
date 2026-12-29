'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Libraries
const Place = require('mongoose').model('Place');

// System under test
const sut = require('../../../../lib/placeManager').getAllPlaces;

describe('lib/placeManager.js .getAllPlaces()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let userRequestLocation, includeInactive, resultingResult, resultingError;
	let mockPlaceFind, mockPlaceFindPlacesAndDependents, mockPlaceAggregate;

	describe('usually', () => {
		describe(`when called with user's place '00' (which is admin) and requesting to include inactive places and place has no plannedHours`, () => {
			before((done) => {
				stubDependencies();
				
				userRequestLocation = '00';

				// The two place.find are called, not the place.aggregate.
				Place.find.onFirstCall().returns(mockPlaceFindPlacesAndDependents);
				mockPlaceFind.exec.restore();
				mockPlaceFind.exec = (callback) => callback(null, [ { }, { } ]);
				sinon.spy(mockPlaceFind, 'exec');
				Place.find.onSecondCall().returns(mockPlaceFind);
	
				sut(
					userRequestLocation,
					includeInactive,
					(err, result) => {
						resultingError = err;
						resultingResult = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);

			// `place.aggregate`
			itShouldNotCallPlaceAggregate();
	
			// `place.find`
			itShouldCallPlaceFindTwiceNormally(false);

			// `resultingResult`
			itShouldResultNormally();
			
			// `resultingError`
			itShouldNotResultWithError();
		});

		describe(`when called with user's place '00' (which is admin) and requesting to include inactive places and place has plannedHours`, () => {
			describe(`with plannedHours having some modificationApplied`, () => {
				before((done) => {
					stubDependencies();
					
					userRequestLocation = '00';

					Place.find.onFirstCall().returns(mockPlaceFindPlacesAndDependents);
					mockPlaceFind.exec.restore();
					mockPlaceFind.exec = (callback) => callback(null, [
						{ plannedHours: [ { modificationApplied: false } ] },
						{ plannedHours: [ { modificationApplied: true } ] },
					]);
					sinon.spy(mockPlaceFind, 'exec');
					Place.find.onSecondCall().returns(mockPlaceFind);
		
					sut(
						userRequestLocation,
						includeInactive,
						(err, result) => {
							resultingError = err;
							resultingResult = result;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
	
				// `place.aggregate`
				itShouldNotCallPlaceAggregate();
		
				// `place.find`
				itShouldCallPlaceFindTwiceNormally(true);

				// `resultingResult`
				itShouldResultNormally();

				// `resultingError`
				itShouldNotResultWithError();
			});
			describe(`with plannedHours having no modificationApplied`, () => {
				before((done) => {
					stubDependencies();
					
					userRequestLocation = '00';

					Place.find.onFirstCall().returns(mockPlaceFindPlacesAndDependents);
					mockPlaceFind.exec.restore();
					mockPlaceFind.exec = (callback) => callback(null, [
						{ plannedHours: [ { modificationApplied: false } ] },
						{ plannedHours: [ { modificationApplied: false } ] },
					]);
					sinon.spy(mockPlaceFind, 'exec');
					Place.find.onSecondCall().returns(mockPlaceFind);
		
					sut(
						userRequestLocation,
						includeInactive,
						(err, result) => {
							resultingError = err;
							resultingResult = result;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
	
				// `place.aggregate`
				itShouldNotCallPlaceAggregate();
		
				// `place.find`
				itShouldCallPlaceFindTwiceNormally(true);

				// `resultingResult`
				itShouldResultNormally();

				// `resultingError`
				itShouldNotResultWithError();
			});
		});
	
		describe(`when called with whatever places and requesting to include inactive places`, () => {
			describe(`with sisterClinics and placeHierarchy`, () => {
				before((done) => {
					stubDependencies();
					
					userRequestLocation = 'xx';
					includeInactive = false;
	
					mockPlaceAggregate.exec.restore();
					mockPlaceAggregate.exec = (callback) => callback(null, [
						{ sisterClinics: [ '16', '17' ], placesHierarchy: [ { placeId: 'yy', sisterClinics: [ '18', '19' ] } ] },
						{ sisterClinics: [ '26', '27' ], placesHierarchy: [ { placeId: 'zz', sisterClinics: [ '28', '29' ] } ] },
					]);
					sinon.spy(mockPlaceAggregate, 'exec');
					Place.aggregate.returns(mockPlaceAggregate);
					Place.find.onFirstCall().returns(mockPlaceFind);
	
					sut(
						userRequestLocation,
						includeInactive,
						(err, result) => {
							resultingError = err;
							resultingResult = result;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
		
				// `place.aggregate`
				itShouldCallPlaceAggregateNormally();
			
				// `place.find`
				itShouldCallPlaceFindOnceNormally();
	
				// `resultingResult`
				itShouldResultNormally();
	
				// `resultingError`
				itShouldNotResultWithError();
			});
			describe(`with sisterClinics, placeHierarchy having no sisterClinics`, () => {
				before((done) => {
					stubDependencies();
					
					userRequestLocation = 'xx';
					includeInactive = false;
	
					mockPlaceAggregate.exec.restore();
					mockPlaceAggregate.exec = (callback) => callback(null, [
						{ sisterClinics: [ '16', '17' ], placesHierarchy: [ { placeId: 'yy' } ] },
						{ sisterClinics: [ '26', '27' ], placesHierarchy: [ { placeId: 'zz' } ] },
					]);
					sinon.spy(mockPlaceAggregate, 'exec');
					Place.aggregate.returns(mockPlaceAggregate);
					Place.find.onFirstCall().returns(mockPlaceFind);
	
					sut(
						userRequestLocation,
						includeInactive,
						(err, result) => {
							resultingError = err;
							resultingResult = result;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
		
				// `place.aggregate`
				itShouldCallPlaceAggregateNormally();
			
				// `place.find`
				itShouldCallPlaceFindOnceNormally();
	
				// `resultingResult`
				itShouldResultNormally();
	
				// `resultingError`
				itShouldNotResultWithError();
			});
			describe(`without sisterClinics and placeHierarchy having empty sisterClinics`, () => {
				before((done) => {
					stubDependencies();
					
					userRequestLocation = 'xx';
					includeInactive = false;
	
					mockPlaceAggregate.exec.restore();
					mockPlaceAggregate.exec = (callback) => callback(null, [
						{ placesHierarchy: [ { placeId: 'yy', sisterClincis: [ ] } ] },
						{ placesHierarchy: [ { placeId: 'zz', sisterClincis: [ ] } ] },
					]);
					sinon.spy(mockPlaceAggregate, 'exec');
					Place.aggregate.returns(mockPlaceAggregate);
					Place.find.onFirstCall().returns(mockPlaceFind);
	
					sut(
						userRequestLocation,
						includeInactive,
						(err, result) => {
							resultingError = err;
							resultingResult = result;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
		
				// `place.aggregate`
				itShouldCallPlaceAggregateNormally();
			
				// `place.find`
				itShouldCallPlaceFindOnceNormally();
	
				// `resultingResult`
				itShouldResultNormally();
	
				// `resultingError`
				itShouldNotResultWithError();
			});
			describe(`with empty sisterClinics and empty placeHierarchy`, () => {
				before((done) => {
					stubDependencies();
					
					userRequestLocation = 'xx';
					includeInactive = false;
	
					mockPlaceAggregate.exec.restore();
					mockPlaceAggregate.exec = (callback) => callback(null, [
						{ sisterClinics: [ ], placesHierarchy: [ ] },
						{ sisterClinics: [ ], placesHierarchy: [ ] },
					]);
					sinon.spy(mockPlaceAggregate, 'exec');
					Place.aggregate.returns(mockPlaceAggregate);
					Place.find.onFirstCall().returns(mockPlaceFind);
	
					sut(
						userRequestLocation,
						includeInactive,
						(err, result) => {
							resultingError = err;
							resultingResult = result;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
		
				// `place.aggregate`
				itShouldCallPlaceAggregateNormally();
			
				// `place.find`
				itShouldCallPlaceFindOnceNormally();
	
				// `resultingResult`
				itShouldResultNormally();
	
				// `resultingError`
				itShouldNotResultWithError();
			});
		});

		describe(`when the first 'Place.find' returns an error when user being admin`, () => {
			before((done) => {
				stubDependencies();
				
				userRequestLocation = '00';
				mockPlaceFindPlacesAndDependents.select.restore();
				mockPlaceFindPlacesAndDependents.select = () => { 
					return {
						exec: callback => callback(new Error('some error'))
					}; 
				};
				sinon.spy(mockPlaceFindPlacesAndDependents, 'select');
				Place.find.onFirstCall().returns(mockPlaceFindPlacesAndDependents);
				Place.find.onSecondCall().returns(mockPlaceFind);
	
				sut(
					userRequestLocation,
					includeInactive,
					(err, result) => {
						resultingError = err;
						resultingResult = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);

			// `place.aggregate`
			itShouldNotCallPlaceAggregate();
	
			// `place.find`
			itShouldCallFirstPlaceFindOneOnly();

			// `resultingResult`
			itShouldResultWithNothing();

			// `resultingError`
			itShouldResultWithError();
		});

		describe(`when the second 'Place.find' returns an error when user being admin`, () => {
			before((done) => {
				stubDependencies();
				
				userRequestLocation = '00';
				mockPlaceFind.exec.restore();
				mockPlaceFind.exec = (callback) => callback(new Error('some error'));
				sinon.spy(mockPlaceFind, 'exec');
				Place.find.onFirstCall().returns(mockPlaceFindPlacesAndDependents);
				Place.find.onSecondCall().returns(mockPlaceFind);
	
				sut(
					userRequestLocation,
					includeInactive,
					(err, result) => {
						resultingError = err;
						resultingResult = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);

			// `place.aggregate`
			itShouldNotCallPlaceAggregate();
	
			// `place.find`
			itShouldCallPlaceFindTwiceNormally();

			// `resultingResult`
			itShouldResultWithNothing();

			// `resultingError`
			itShouldResultWithError();
		});
		
		describe(`when 'Place.aggregate' returns an error`, () => {
			before((done) => {
				stubDependencies();
				
				userRequestLocation = 'xx';
				mockPlaceAggregate.exec.restore();
				mockPlaceAggregate.exec = (callback) => callback(new Error('some error'));
				sinon.spy(mockPlaceAggregate, 'exec');
				Place.aggregate.returns(mockPlaceAggregate);
	
				sut(
					userRequestLocation,
					includeInactive,
					(err, result) => {
						resultingError = err;
						resultingResult = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);

			// `place.aggregate`
			itShouldCallPlaceAggregateNormally();
	
			// `place.find`
			itShouldNotCallPlaceFind();

			// `resultingResult`
			itShouldResultWithNothing();

			// `resultingError`
			itShouldResultWithError();
		});
	});

	function stubDependencies() {
		userRequestLocation = '00';
		includeInactive = false;

		mockPlaceFindPlacesAndDependents = {
			select: () => { 
				return {
					exec: callback => callback(null, [
						{
							placeId: '01',
							sisterClinics: [ '02', '03', '04', '05' ]
						},
						{
							placeId: '11',
							sisterClinics: [ '12', '13', '14', '15' ]
						},
						{
							placeId: '21',
							sisterClinics: [ '22', '23', '24', '25' ]
						},
					])
				}; 
			},
		};
		mockPlaceAggregate = {
			exec: (callback) => callback(null, {})
		};
		mockPlaceFind = {
			select: () => { return this; },
			exec: (callback) => callback(null, [
				{ plannedHours: [ { modificationApplied: false } ] },
				{ plannedHours: [ { modificationApplied: true } ] },
			])
		};
		
		sinon.stub(Place, 'aggregate');
		sinon.stub(Place, 'find');
		sinon.spy(mockPlaceFindPlacesAndDependents, 'select');
		sinon.spy(mockPlaceFind, 'exec');
		sinon.spy(mockPlaceFind, 'select');
		sinon.spy(mockPlaceAggregate, 'exec');
	}

	function restoresAllStubs() {
		Place.find.restore();
		Place.aggregate.restore();
		mockPlaceFindPlacesAndDependents.select.restore();
		mockPlaceFind.exec.restore();
		mockPlaceFind.select.restore();
		mockPlaceAggregate.exec.restore();
	}


	// `place.aggregate`

	function itShouldNotCallPlaceAggregate() {
		it(`should not call 'Place.aggregate'`, () => {
			expect(Place.aggregate).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceAggregateNormally() {
		it(`should call 'Place.aggregate' once`, () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Place.aggregate' with 1 argument`, () => {
			expect(Place.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.aggregate' with an array`, () => {
			expect(Place.aggregate).to.have.been.calledWith(sinon.match.array);
		});
		it(`should call 'Place.aggregate' with $match stage`, () => {
			expect(Place.aggregate.getCall(0).args[0][0]).to.have.property('$match');
		});
		it(`should call 'Place.aggregate' with $graphLookup stage`, () => {
			expect(Place.aggregate.getCall(0).args[0][1]).to.have.property('$graphLookup');
		});
		it(`should call 'Place.aggregate' with $project stage`, () => {
			expect(Place.aggregate.getCall(0).args[0][2]).to.have.property('$project');
		});

		it(`shoudl call 'place.aggregate.exec' once`,() => {
			expect(mockPlaceAggregate.exec).to.have.been.calledOnce;
		});
		it(`shoudl call 'place.aggregate.exec' with a function`,() => {
			expect(mockPlaceAggregate.exec).to.have.been.calledWith(sinon.match.func);
		});
	}


	// `place.find`

	function itShouldNotCallPlaceFind() {
		it(`should not call 'Place.find'`, () => {
			expect(Place.find).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceFindTwiceNormally(includeInactive) {		// ADMIN
		it(`should call 'Place.find' twice`, () => {
			expect(Place.find).to.have.been.calledTwice;
		});
		
		// First call section
		it(`should call first 'Place.find' with 1 argument`, () => {
			expect(Place.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call second 'Place.find' with an empty object`, () => {
			expect(Place.find.getCall(0).args[0]).to.be.empty;
		});
		it(`should call first 'Place.find.select' once`, () => {
			expect(mockPlaceFindPlacesAndDependents.select).to.have.been.calledOnce;
		});
		it(`should call first 'Place.find.select' with an object`, () => {
			expect(mockPlaceFindPlacesAndDependents.select).to.have.been.calledWith(sinon.match.object);

			const props = [ 'placeId', '_id', 'sisterClinics' ];
			props.forEach(prop => {
				expect(mockPlaceFindPlacesAndDependents.select.getCall(0).args[0]).to.have.property(prop);
			})
		});

		// Second call section
		it(`should call second 'Place.find' with 1 argument`, () => {
			expect(Place.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call second 'Place.find' with the 'placeId' which isn't empty`, () => {
			expect(Place.find.getCall(1).args[0]).to.have.property('placeId').which.has.property('$in').which.is.not.empty;
		});
		if (!includeInactive) {
			it(`should call second 'Place.find' with the 'active' prop`, () => {
				expect(Place.find.getCall(1).args[0]).to.have.property('active').which.is.true;
			});
		}
		it(`should call second 'Place.find.select' once`, () => {
			expect(mockPlaceFind.select).to.have.been.calledOnce;
		});
		it(`should call second 'Place.find.select' with an object`, () => {
			expect(mockPlaceFind.select).to.have.been.calledWith(sinon.match.object);

			const props = [ 'placeId', 'name', '_id', 'description', 'placeType', 'address', 'active', 'ownPatientOnly', 'sisterClinicType', 'supportPandemic', 'automaticClosureDelay', 'plannedHours.hours', 'plannedHours.blockedHours', 'plannedHours.modificationApplied' ];
			props.forEach(prop => {
				expect(mockPlaceFind.select.getCall(0).args[0]).to.have.property(prop);
			})
		});
		it(`should call second 'Place.find.exec' once`, () => {
			expect(mockPlaceFind.exec).to.have.been.calledOnce;
		});
		it(`should call second 'Place.find.exec' with a function`, () => {
			expect(mockPlaceFind.exec).to.have.been.calledWith(sinon.match.func);
		});
	}

	function itShouldCallPlaceFindOnceNormally() {
		it(`should call 'Place.find' once`, () => {
			expect(Place.find).to.have.been.calledOnce;
		});
		it(`should call second 'Place.find' with the 'placeId' which isn't empty`, () => {
			expect(Place.find.getCall(0).args[0]).to.have.property('placeId').which.has.property('$in').which.is.not.empty;
		});
		it(`should call second 'Place.find.select' once`, () => {
			expect(mockPlaceFind.select).to.have.been.calledOnce;
		});
		it(`should call second 'Place.find.select' with an object`, () => {
			expect(mockPlaceFind.select).to.have.been.calledWith(sinon.match.object);

			const props = [ 'placeId', 'name', '_id', 'description', 'placeType', 'address', 'active', 'ownPatientOnly', 'sisterClinicType', 'supportPandemic', 'automaticClosureDelay', 'plannedHours.hours', 'plannedHours.blockedHours', 'plannedHours.modificationApplied' ];
			props.forEach(prop => {
				expect(mockPlaceFind.select.getCall(0).args[0]).to.have.property(prop);
			})
		});
		it(`should call second 'Place.find.exec' once`, () => {
			expect(mockPlaceFind.exec).to.have.been.calledOnce;
		});
		it(`should call second 'Place.find.exec' with a function`, () => {
			expect(mockPlaceFind.exec).to.have.been.calledWith(sinon.match.func);
		});
	}

	function itShouldCallFirstPlaceFindOneOnly() {	// When ADMIN
		it(`should call 'Place.find' once`, () => {
			expect(Place.find).to.have.been.calledOnce;
		});
		it(`should call first 'Place.find' with 1 argument`, () => {
			expect(Place.find.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call second 'Place.find' with an empty object`, () => {
			expect(Place.find.getCall(0).args[0]).to.be.empty;
		});
		it(`should call first 'Place.find.select' once`, () => {
			expect(mockPlaceFindPlacesAndDependents.select).to.have.been.calledOnce;
		});
		it(`should call first 'Place.find.select' with an object`, () => {
			expect(mockPlaceFindPlacesAndDependents.select).to.have.been.calledWith(sinon.match.object);

			const props = [ 'placeId', '_id', 'sisterClinics' ];
			props.forEach(prop => {
				expect(mockPlaceFindPlacesAndDependents.select.getCall(0).args[0]).to.have.property(prop);
			})
		});
	}


	// `resultingResult`

	function itShouldResultWithNothing() {
		it(`should result with nothing`, () => {
			expect(resultingResult).to.not.exist;
		});
	}

	function itShouldResultNormally() {
		it(`should result with something`, () => {
			expect(resultingResult).to.exist;
		});
		it(`should result with plannedHours.modificationApplied being false only`, () => {
			resultingResult.forEach(place => {
				if (place.plannedHours) place.plannedHours.forEach(plannedHour => {
					expect(plannedHour.modificationApplied).to.be.false;
				});
			});
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
	}
});
