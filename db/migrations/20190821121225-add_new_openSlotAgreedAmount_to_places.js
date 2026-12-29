'use strict';
const moment = require('moment-timezone');
moment.tz.setDefault("America/New_York");
const async = require('async');
const ShortDayNames = [ 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'holiday'];

module.exports = {
	up(db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({ placeType: 'clinic' }, { placeId: 1, blockedHours: 1, hours: 1, _id: 0 });

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				let i = 0;
				async.whilst(
					function () {
						return (i < places.length);
					},
					function (callback) {
						if (!places[i].schedules) {
							let openSlotAgreementAmount = { mon: 0, tue: 0,  wed: 0, thu: 0, fri: 0, sat: 0, sun: 0, holiday: 0 };
	
							ShortDayNames.forEach(function(dayName){
								const clinicOpenHours = places[i].hours[dayName].open;
								const clinicCloseHours = places[i].hours[dayName].close;
	
								let blockedHoursCounter = 0;
								places[i].blockedHours[dayName].forEach((item) => {
									if (item >= clinicOpenHours && item < (clinicCloseHours - 30)) {
										blockedHoursCounter++;
									}
								});
								// Minus 30 because the clinic closes the last slot of the day (30 minutes).
								var openSlots = ((clinicCloseHours - 30) - clinicOpenHours) / 30 - blockedHoursCounter;
								openSlotAgreementAmount[dayName] = Math.max(0, isNaN(openSlots) ? 0 : openSlots);
							});
	
							db.collection('places').updateOne(
								{ placeId : {$eq: places[i].placeId }},
								{ $set: { 'openSlotAgreementAmount': openSlotAgreementAmount } },
								callback);
							i++;
						} else {
							i++;
							callback(null);
						}
					},
					function(error, n) {
						// /quand le while est terminé
						callback(error, n);
					}
				);
			}
		], function (error, results) {
			next(error);
		});
	},

	down(db, next) {
		db.collection('places').updateMany({ placeType: 'clinic' }, {
			$unset: {
				openSlotAgreementAmount: ''
			}
		}, next);
	}
};
