'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('chai-datetime'));
chai.use(require('sinon-chai'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Librairies
const moment = require('moment');
const searchManager = require('../../../../lib/searchManager');
const Place = require('mongoose').model('Place');

// System under test
const sut = searchManager.getScheduleModificationsStatsBySearch;

describe('searchManager.getScheduleModificationsStatsBySearch', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function of 4 params', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	let dateFrom, dateTo, dates, places, aggregateRes, error, resultingError, resultingStats, mockAggregate;
	const tzid = "America/New_York";
	const BASIC_SCHEDULE_SINGLE_SLOTS_WITH_BLOCKED = {
		dateFrom: moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf("day").toDate(),
		dateTo: moment.tz(tzid).year(9998).endOf("year").toDate(),
		hours: {
			sun: {
				open: 360,
				close: 420
			},
			sat: {
				open: 360,
				close: 420
			},
			fri: {
				open: 360,
				close: 420
			},
			thu: {
				open: 360,
				close: 420
			},
			wed: {
				open: 360,
				close: 420
			},
			tue: {
				open: 360,
				close: 420
			},
			mon: {
				open: 360,
				close: 420
			},
			holiday: {
				open: 360,
				close: 420
			}
		},
		blockedHours: {
			sun: [390],
			sat: [390],
			fri: [390],
			thu: [390],
			wed: [390],
			tue: [390],
			mon: [390],
			holiday: [390]
		},
		openSlotAgreementAmount: {
			mon: 1,
			tue: 1,
			wed: 1,
			thu: 1,
			fri: 1,
			sat: 1,
			sun: 1,
			holiday: 1
		}
	};
	const BASIC_SCHEDULE_MULTIPLE_SLOTS_NO_BLOCKED = {
		dateFrom: moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf("day").toDate(),
		dateTo: moment.tz(tzid).year(9998).endOf("year").toDate(),
		hours: {
			sun: {
				open: 360,
				close: 420
			},
			sat: {
				open: 360,
				close: 420
			},
			fri: {
				open: 360,
				close: 420
			},
			thu: {
				open: 360,
				close: 420
			},
			wed: {
				open: 360,
				close: 420
			},
			tue: {
				open: 360,
				close: 420
			},
			mon: {
				open: 360,
				close: 420
			},
			holiday: {
				open: 360,
				close: 420
			}
		},
		blockedHours: {
			sun: [],
			sat: [],
			fri: [],
			thu: [],
			wed: [],
			tue: [],
			mon: [],
			holiday: []
		},
		openSlotAgreementAmount: {
			mon: 1,
			tue: 1,
			wed: 1,
			thu: 1,
			fri: 1,
			sat: 1,
			sun: 1,
			holiday: 1
		},
		multipleSlots: {
			mon: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			tue: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			wed: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			thu: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			fri: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			sat: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			sun: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			holiday: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }]
		}
	};
	const BASIC_SCHEDULE_MULTIPLE_SLOTS_WITH_BLOCKED_OVERLAPPING = {
		dateFrom: moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf("day").toDate(),
		dateTo: moment.tz(tzid).year(9998).endOf("year").toDate(),
		hours: {
			sun: {
				open: 360,
				close: 420
			},
			sat: {
				open: 360,
				close: 420
			},
			fri: {
				open: 360,
				close: 420
			},
			thu: {
				open: 360,
				close: 420
			},
			wed: {
				open: 360,
				close: 420
			},
			tue: {
				open: 360,
				close: 420
			},
			mon: {
				open: 360,
				close: 420
			},
			holiday: {
				open: 360,
				close: 420
			}
		},
		blockedHours: {
			sun: [360],
			sat: [360],
			fri: [360],
			thu: [360],
			wed: [360],
			tue: [360],
			mon: [360],
			holiday: [360]
		},
		openSlotAgreementAmount: {
			mon: 1,
			tue: 1,
			wed: 1,
			thu: 1,
			fri: 1,
			sat: 1,
			sun: 1,
			holiday: 1
		},
		multipleSlots: {
			mon: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			tue: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			wed: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			thu: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			fri: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			sat: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			sun: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }],
			holiday: [{ time: 360, base: 2, closed: 1 }, { time: 390, base: 2, closed: 1 }]
		}
	};
	const BASIC_SCHEDULE_MULTIPLE_SLOTS_MIXED_WITH_BLOCKED = {
		dateFrom: moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf("day").toDate(),
		dateTo: moment.tz(tzid).year(9998).endOf("year").toDate(),
		hours: {
			sun: {
				open: 360,
				close: 420
			},
			sat: {
				open: 360,
				close: 420
			},
			fri: {
				open: 360,
				close: 420
			},
			thu: {
				open: 360,
				close: 420
			},
			wed: {
				open: 360,
				close: 420
			},
			tue: {
				open: 360,
				close: 420
			},
			mon: {
				open: 360,
				close: 420
			},
			holiday: {
				open: 360,
				close: 420
			}
		},
		blockedHours: {
			sun: [360],
			sat: [360],
			fri: [360],
			thu: [360],
			wed: [360],
			tue: [360],
			mon: [360],
			holiday: [360]
		},
		openSlotAgreementAmount: {
			mon: 1,
			tue: 1,
			wed: 1,
			thu: 1,
			fri: 1,
			sat: 1,
			sun: 1,
			holiday: 1
		},
		multipleSlots: {
			mon: [{ time: 390, base: 2, closed: 0 }],
			tue: [{ time: 390, base: 2, closed: 0 }],
			wed: [{ time: 390, base: 2, closed: 0 }],
			thu: [{ time: 390, base: 2, closed: 0 }],
			fri: [{ time: 390, base: 2, closed: 0 }],
			sat: [{ time: 390, base: 2, closed: 0 }],
			sun: [{ time: 390, base: 2, closed: 0 }],
			holiday: [{ time: 390, base: 2, closed: 0 }]
		}
	};

	describe(`when 'Place.aggregate' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('Some random error');
			mockAggregate.exec = callback => callback(error, null);
			Place.aggregate.returns(mockAggregate);
			
			sut(
				dates,
				places,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);
		
		// `Place.aggregate`
		itShouldCallPlaceAggregateNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingStats`
		itShouldNotResultWithStats();
	});

	describe(`when 'dates' object is null`, () => {
		before(done => {
			stubDependencies();

			// dates
			dates = null;
			// set dateFrom and dateTo for the expected values
			dateFrom = moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf('day');
			dateTo = moment.tz(tzid).endOf('year').add(1, 'year');
			
			sut(
				dates,
				places,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Place.aggregate`
		itShouldCallPlaceAggregateNormally();

		// `resultingError`
		itShouldNotResultInError();

		// `resultingStats`
		itShouldResult();
	});

	describe(`when 'dates' object has no 'dateFrom'`, () => {
		before(done => {
			stubDependencies();

			// dates
			dateTo = moment.tz(tzid).startOf('day');
			dates = { dateTo: dateTo };
			// set dateFrom for the expected values
			dateFrom = moment.tz(tzid).set({ years: 2015, months: 6, days: 15 }).startOf('day');
			
			sut(
				dates,
				places,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Place.aggregate`
		itShouldCallPlaceAggregateNormally();

		// `resultingError`
		itShouldNotResultInError();

		// `resultingStats`
		itShouldResult();
	});

	describe(`when 'dates' object has no 'dateTo'`, () => {
		before(done => {
			stubDependencies();

			// dates
			dateFrom = moment.tz(tzid).startOf('day');
			dates = { dateFrom: dateFrom };
			// set dateFrom for the expected values
			dateTo = moment.tz(tzid).endOf('year').add(1, 'year');
			
			sut(
				dates,
				places,
				tzid,
				(err, result) => {
					resultingError = err;
					resultingStats = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `Place.aggregate`
		itShouldCallPlaceAggregateNormally();

		// `resultingError`
		itShouldNotResultInError();

		// `resultingStats`
		itShouldResult();
	});
	
	describe(`usually`, () => {
		describe(`for one clinic - no multiple time slots - with blocked hours`, () => {
			describe(`for one day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 1, base: 1 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 0, base: 1 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 2, base: 1 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 1, base: 1 }
					},
					{
						description: '1 punctual opening and 1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 1, base: 1 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_SINGLE_SLOTS_WITH_BLOCKED],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
			describe(`for two day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '2 punctual closures',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes').subtract(1, 'day'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 0, base: 2 }
					},
					{
						description: '2 punctual openings',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes').subtract(1, 'day'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 4, base: 2 }
					},
					{
						description: '2 holidays',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day').subtract(1, 'day'), moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 2, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '2 punctual opening and 2 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes').subtract(1, 'day'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes').subtract(1, 'day'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 2, holidays: 0, service: 2, base: 2 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day').subtract(1, 'day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_SINGLE_SLOTS_WITH_BLOCKED],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
		});
		describe(`for one clinic - multiple time slots - no overlapping blockedHours-multiplesSlots`, () => {
			describe(`for one day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 1, base: 2 }
					},
					{
						description: '2 punctual closures at the same time',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 1, base: 2 }
					},
					{
						description: '2 punctual closures at different time',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 0, base: 2 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '2 punctual openings at the same time',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '2 punctual openings at different time',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 4, base: 2 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure outside opening hours',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(0, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(1410, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_MULTIPLE_SLOTS_NO_BLOCKED],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
			describe(`for two day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 3, base: 4 }
					},
					{
						description: '1 punctual closure, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at the same time in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 3, base: 4 }
					},
					{
						description: '2 punctual closures at the same time in the same day, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at different time in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at different time, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 4, holidays: 0, service: 0, base: 4 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at the same time in the same day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at the same time, for each day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 6, base: 4 }
					},
					{
						description: '2 punctual openings at different time in the same day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 6, base: 4 }
					},
					{
						description: '2 punctual openings at different time, for each day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 4, closures: 0, holidays: 0, service: 8, base: 4 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 2, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure outside opening hours',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(0, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(1410, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 4, base: 4 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day').subtract(1, 'day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_MULTIPLE_SLOTS_NO_BLOCKED],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
		});
		describe(`for one clinic - multiple time slots - with overlapping blockedHours-multiplesSlots`, () => {
			describe(`for one day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 1, base: 2 }
					},
					{
						description: '2 punctual closures at the same time',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 1, base: 2 }
					},
					{
						description: '2 punctual closures at different time',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 0, base: 2 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '2 punctual openings at the same time',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '2 punctual openings at different time',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 4, base: 2 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure outside opening hours',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(0, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(1410, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_MULTIPLE_SLOTS_WITH_BLOCKED_OVERLAPPING],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
			describe(`for two day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 3, base: 4 }
					},
					{
						description: '1 punctual closure, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at the same time in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 3, base: 4 }
					},
					{
						description: '2 punctual closures at the same time in the same day, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at different time in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at different time, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 4, holidays: 0, service: 0, base: 4 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at the same time in the same day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at the same time, for each day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 6, base: 4 }
					},
					{
						description: '2 punctual openings at different time in the same day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 6, base: 4 }
					},
					{
						description: '2 punctual openings at different time, for each day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 4, closures: 0, holidays: 0, service: 8, base: 4 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 2, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure outside opening hours',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(0, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(1410, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 4, base: 4 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day').subtract(1, 'day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_MULTIPLE_SLOTS_WITH_BLOCKED_OVERLAPPING],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
		});
		describe(`for one clinic - mixed (multiple slots and single slots) - with blocked hours`, () => {
			describe(`for one day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '2 punctual closures at different time',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 1, base: 2 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '2 punctual openings at the same time',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '2 punctual openings at different time',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 3, base: 2 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 2, base: 2 }
					},
					{
						description: '1 punctual opening and 1 punctual closure outside opening hours',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(0, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(1410, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 2, base: 2 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_MULTIPLE_SLOTS_MIXED_WITH_BLOCKED],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
			describe(`for two day interval`, () => {
				const rs = [
					{
						description: 'without punctuals or holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual closure',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 3, base: 4 }
					},
					{
						description: '1 punctual closure, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at the same time in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '2 punctual closures at the same time in the same day, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 4, holidays: 0, service: 0, base: 4 }
					},
					{
						description: '2 punctual closures at different time in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 1, holidays: 0, service: 3, base: 4 }
					},
					{
						description: '2 punctual closures at different time, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							punctualOpenings: [],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 2, holidays: 0, service: 2, base: 4 }
					},
					{
						description: '1 punctual opening',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at the same time in the same day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at the same time, for each day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 6, base: 4 }
					},
					{
						description: '2 punctual openings at different time in the same day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 0, holidays: 0, service: 5, base: 4 }
					},
					{
						description: '2 punctual openings at different time, for each day',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 0, holidays: 0, service: 6, base: 4 }
					},
					{
						description: '1 holiday',
						amendments: {
							punctualClosures: [],
							punctualOpenings: [],
							holidays: [moment.tz(tzid).startOf('day')]
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 1, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure in the same day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 1, closures: 1, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure, for each day',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(390, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(390, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(360, 'minutes'), moment.tz(tzid).startOf('day').subtract(1, 'day').add(360, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 2, closures: 2, holidays: 0, service: 4, base: 4 }
					},
					{
						description: '1 punctual opening and 1 punctual closure outside opening hours',
						amendments: {
							punctualClosures: [moment.tz(tzid).startOf('day').add(0, 'minutes')],
							punctualOpenings: [moment.tz(tzid).startOf('day').add(1410, 'minutes')],
							holidays: []
						},
						expectedOutput: { openings: 0, closures: 0, holidays: 0, service: 4, base: 4 }
					},
				];
				rs.forEach(r => {
					describe(r.description, () => {
						before(done => {
							stubDependencies();
			
							// dates
							dateFrom = moment.tz(tzid).startOf('day').subtract(1, 'day');
							dateTo = moment.tz(tzid).startOf('day');
							dates = {
								dateFrom: dateFrom,
								dateTo: dateTo
							};
	
							aggregateRes = [
								{
									placeId: '01',
									schedules: [BASIC_SCHEDULE_MULTIPLE_SLOTS_MIXED_WITH_BLOCKED],
									...r.amendments
								}
							];
							mockAggregate = { exec: (callback) => callback(null, aggregateRes) };
							Place.aggregate.returns(mockAggregate);
							
							sut(
								dates,
								places,
								tzid,
								(err, result) => {
									resultingError = err;
									resultingStats = result;
									done();
								}
							);
						});
				
						after(restoreAllStubs);
						
						// `Place.aggregate`
						itShouldCallPlaceAggregateNormally();
				
						// `resultingError`
						itShouldNotResultInError();
				
						// `resultingStats`
						itShouldResult(r.expectedOutput.openings, r.expectedOutput.closures, r.expectedOutput.holidays, r.expectedOutput.service, r.expectedOutput.base);
					});
				});
			});
		});
	});

	function stubDependencies() {
		dateFrom = moment.tz(tzid).startOf('day').subtract(1, 'week');
		dateTo = moment.tz(tzid).startOf('day');
		dates = {
			dateFrom: dateFrom,
			dateTo: dateTo
		};
		places = {
			clinics: ['01']
		};
		aggregateRes = [
			{
				placeId: '01',
				schedules: [BASIC_SCHEDULE_SINGLE_SLOTS_WITH_BLOCKED],
				punctualClosures: [],
				punctualOpenings: [],
				holidays: []
			}
		];
		
		mockAggregate = {
			exec: (callback) => callback(null, aggregateRes)
		};

		sinon.stub(Place, 'aggregate').returns(mockAggregate);
	}
	
	function restoreAllStubs () {
		Place.aggregate.restore();
	}


	// `Place.aggregate`
	
	function itShouldCallPlaceAggregateNormally() {
		it(`should call 'Place.aggregate' once`, () => {
			expect(Place.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Place.aggregate' with 1 argument`, () => {
			expect(Place.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.aggregate' with matching type argument`, () => {
			expect(Place.aggregate).to.have.been.calledWith(
				sinon.match.array
			);
		});
		it(`should call 'Place.aggregate' with 2 stages`, () => {
			expect(Place.aggregate.getCall(0).args[0]).to.have.lengthOf(2);
		});
		it(`should call 'Place.aggregate' with $match as first stage`, () => {
			expect(Place.aggregate.getCall(0).args[0][0]).to.have.property('$match')
				.which.has.property('placeId')
				.which.has.property('$in')
				.which.deep.equal(places.clinics);
		});
		it(`should call 'Place.aggregate' with $project as second stage`, () => {
			const props = ['_id', 'placeId', 'punctualOpenings', 'punctualClosures', 'holidays', 'schedules'];
			props.forEach(prop => {
				expect(Place.aggregate.getCall(0).args[0][1]).to.have.property('$project')
					.which.has.property(prop);
			});
		});
	}


	// `resultingError`

	function itShouldNotResultInError() {
		it('should not result in error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}


	// `resultingStats`
	
	function itShouldNotResultWithStats() {
		it(`should not result with stats`, () => {
			expect(resultingStats).to.not.exist;
		});
	}

	function itShouldResult(expectedNbOpenings, expectedNbClosures, expectedHoliday, expectedNbServiceOffering, expectedNbBase) {
		it('should result with stats', () => {
			expect(resultingStats).to.exist;
		});
		it(`should result with an array`, () => {
			expect(resultingStats).to.be.an('array');
		});
		it(`should result with an array of the same length as the number of given clinics`, () => {
			expect(resultingStats).to.be.an('array').which.has.lengthOf(places.clinics.length);
		});
		if (expectedNbOpenings) {
			it(`should result with a total of ${expectedNbOpenings} punctual openings`, () => {
				let nbOpenings = 0;
	
				resultingStats.forEach(clinic => {
					Object.values(clinic.detailedDaysForClinic).forEach(day => {
						nbOpenings += day.punctualOpenings;
					});
				});
	
				expect(nbOpenings).to.equal(expectedNbOpenings);
			});
		}
		if (expectedNbClosures) {
			it(`should result with a total of ${expectedNbClosures} punctual closures`, () => {
				let nbClosures = 0;
	
				resultingStats.forEach(clinic => {
					Object.values(clinic.detailedDaysForClinic).forEach(day => {
						nbClosures += day.punctualClosures;
					});
				});
	
				expect(nbClosures).to.equal(expectedNbClosures);
			});
		}
		if (expectedHoliday) {
			it(`should result with a total of ${expectedHoliday} punctual closures`, () => {
				let nbHoliday = 0;
	
				resultingStats.forEach(clinic => {
					Object.values(clinic.detailedDaysForClinic).forEach(day => {
						nbHoliday += (day.day === 'holiday' ? 1 : 0);
					});
				});
	
				expect(nbHoliday).to.equal(expectedHoliday);
			});
		}
		if (expectedNbServiceOffering) {
			it(`should result with a total of ${expectedNbServiceOffering} service offering`, () => {
				let nbServiceOffering = 0;
	
				resultingStats.forEach(clinic => {
					Object.values(clinic.detailedDaysForClinic).forEach(day => {
						nbServiceOffering += day.serviceOffering;
					});
				});
	
				expect(nbServiceOffering).to.equal(expectedNbServiceOffering);
			});
		}
		if (expectedNbBase) {
			it(`should result with a total of ${expectedNbBase} base planned slots`, () => {
				let nbBase = 0;
	
				resultingStats.forEach(clinic => {
					Object.values(clinic.detailedDaysForClinic).forEach(day => {
						nbBase += day.baseServiceOffering;
					});
				});
	
				expect(nbBase).to.equal(expectedNbBase);
			});
		}
	}
});
