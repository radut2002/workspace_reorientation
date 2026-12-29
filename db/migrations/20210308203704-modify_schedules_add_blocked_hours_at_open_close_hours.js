'use strict';

const async = require('async');

function range(start, end, increment) {
	const len = Math.floor((end - start) / increment) + 1;
	return Array(len).fill().map((_, idx) => start + (idx * increment))
}

module.exports = {
	up(db, next) {
		async.waterfall([
			(callback) => {
				const cursor = db.collection('places').find({ placeType: 'clinic' }, {
					placeId: 1,
					schedules: 1,
					plannedHours: 1,
					_id: 0
				});

				cursor.toArray().then(places => callback(null, places));
			},
			(places, callback) => {
				let i = 0;
				async.whilst(
					() => {
						return i < places.length
					},
					(callback) => {
						const schedules = places[i].schedules || [];
						const plannedHours = places[i].plannedHours || [];

						schedules.forEach((item, index, schedules) => {
							Object.entries(schedules[index].hours).forEach(entry => {
								const [key, value] = entry;
								//generate blockedHours for hours outside of 7h to 21h30
								// opening
								let blockedHours = [];
								if (value.open < 420) {
									blockedHours = range(value.open, 390, 30)
								}
								//closing
								if (value.close > 1260) {
									blockedHours = blockedHours.concat(range(1260, value.close - 30, 30))
								}

								blockedHours.forEach((blockedHour) => {
									const idx = schedules[index].blockedHours[key].indexOf(blockedHour);
									if (idx === -1) {
										//add to blockedHours
										schedules[index].blockedHours[key].push(blockedHour);
									}
								});
							});
						}, schedules);

						plannedHours.forEach((item, index, plannedHours) => {
							Object.entries(plannedHours[index].hours).forEach(entry => {
								const [key, value] = entry;
								//generate blockedHours for hours outside of 7h to 21h30
								//opening
								let blockedHours = [];
								if (value.open < 420) {
									blockedHours = range(value.open, 390, 30)
								}
								//closing
								if (1260 < value.close) {
									blockedHours = blockedHours.concat(range(1260, value.close - 30, 30))
								}

								blockedHours.forEach((blockedHour) => {
									const idx = plannedHours[index].blockedHours[key].indexOf(blockedHour);
									if (idx === -1) {
										//add to blockedHours
										plannedHours[index].blockedHours[key].push(blockedHour);
									}
								});
							});
						}, plannedHours);

						db.collection('places').updateOne(
							{ placeId: { $eq: places[i].placeId } },
							{
								$set: {
									schedules: schedules,
									plannedHours: plannedHours
								}
							}, callback);
						i++;
					}, callback);
			}
		], (error, results) => {
			next(error);
		});
	},

	down(db, next) {
		// Rollback not possible here
		next();
	}
};
