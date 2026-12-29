'use strict';

const async = require('async');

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
					() => i < places.length,
					function (callback) {
						if (!places[i].schedules) {
							db.collection('places').updateOne(
								{ placeId : {$eq: places[i].placeId }},
								{ $set: { 'hours.holiday': places[i].hours.sun , 'blockedHours.holiday': places[i].blockedHours.sun } },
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
		db.collection('places').updateMany({}, {
			$unset: {
				'hours.holiday': '' ,
				'blockedHours.holiday': ''
			}
		}, next);
	}
};
