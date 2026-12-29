'use strict';
const async = require('async');
const moment = require('moment-timezone');

module.exports = {
	up(db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({}, { placeId: 1, hours: 1, blockedHours: 1, openSlotAgreementAmount: 1, _id: 0 });

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				let i = 0;

				async.whilst(
					function () {
						return (i < places.length);
					},
					function (callback) {
						//set to start of the project
						let dateFrom = moment.tz('America/New_York').startOf('day').set({ 'year': 2015, 'month': 5, 'day': 15 }).toDate();
						let dateTo = new Date(8640000000000000);

						let schedule = {
							hours: places[i].hours,
							blockedHours: places[i].blockedHours,
							openSlotAgreementAmount: places[i].openSlotAgreementAmount,
							dateFrom: dateFrom,
							dateTo: dateTo,
							approvalDate: null,
							approvedFrom: ''
						}

						db.collection('places').updateOne(
							{ placeId: { $eq: places[i].placeId } },
							{
								$addToSet: {
									schedules: schedule
								}
							},
							callback);
						i++;
					},
					function (error, n) {
						// /quand le while est terminé
						callback(error, n);
					}
				);
			}
		], function (error, results) {
			if (error) {
				next(error);
			} else {
				db.collection('places').updateMany({}, {
					$unset: {
						'hours': '',
						'blockedHours': '',
						'openSlotAgreementAmount': '',
					}
				}, next);
			}
		});
	},
	down(db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({}, { placeId: 1, hours: 1, blockedHours: 1, openSlotAgreementAmount: 1, _id: 0 });

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				let i = 0;
				async.whilst(
					function () {
						return (i < places.length);
					},
					function (callback) {
						db.collection('places').updateOne(
							{ placeId: { $eq: places[i].placeId } },
							{
								$set: {
									hours: places[i].schedules[0].hours,
									blockedHours: places[i].schedules[0].blockedHours,
									openSlotAgreementAmount: places[i].schedules[0].openSlotAgreementAmount,
								}
							},
							callback);
						i++;
					},
					function (error, n) {
						// /quand le while est terminé
						callback(error, n);
					}
				);
			}
		], function (error, results) {
			if (error) {
				next(error);
			} else {
				db.collection('places').updateMany({}, {
					$unset: {
						'schedules': ''
					}
				}, next);
			}
		});
	}
};
