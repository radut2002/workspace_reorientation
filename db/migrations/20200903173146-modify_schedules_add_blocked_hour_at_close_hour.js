'use strict';
const async = require('async');

module.exports = {
	up(db, next) {
		async.waterfall([
			(callback) => {
				const cursor = db.collection('places').find({ placeType: 'clinic' }, { placeId: 1, schedules: 1, plannedHours: 1, _id: 0 });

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
								if (value.close > value.open) {
									let blockedHourToAdd = value.close - 30;
									var idx = schedules[index].blockedHours[key].indexOf(blockedHourToAdd);
									if (idx === -1) {
										//add to blockedHours
										schedules[index].blockedHours[key].push(blockedHourToAdd);
									}
								}
							});
						}, schedules);

						plannedHours.forEach((item, index, plannedHours) => {
							Object.entries(plannedHours[index].hours).forEach(entry => {
								const [key, value] = entry;
								if (value.close > value.open) {
									const blockedHourToAdd = value.close - 30;
									const idx = plannedHours[index].blockedHours[key].indexOf(blockedHourToAdd);
									if (idx === -1) {
										//add to blockedHours
										plannedHours[index].blockedHours[key].push(blockedHourToAdd);
									}
								}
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
		async.waterfall([
			(callback) => {
				const cursor = db.collection('places').find({ placeType: 'clinic' }, { placeId: 1, schedules: 1, plannedHours: 1, _id: 0 });

				cursor.toArray().then(places => callback(null, places));
			},
			(places, callback) => {
				let i = 0;
				async.whilst(
					() => i < places.length,
					(callback) => {
						const schedules = places[i].schedules || [];
						const plannedHours = places[i].plannedHours || [];

						schedules.forEach((item, index, schedules) => {
							Object.entries(schedules[index].hours).forEach(entry => {
								const [key, value] = entry;
								if (value.close > value.open) {
									const blockedHourToRemove = value.close - 30;
									const idx = schedules[index].blockedHours[key].indexOf(blockedHourToRemove);
									if (idx !== -1) {
										//remove from blockedHours
										schedules[index].blockedHours[key].splice(idx, 1);
									}
								}
							});
						}, schedules);

						plannedHours.forEach((item, index, plannedHours) => {
							Object.entries(plannedHours[index].hours).forEach(entry => {
								const [key, value] = entry;
								if (value.close > value.open) {
									const blockedHourToRemove = value.close - 30;
									const idx = plannedHours[index].blockedHours[key].indexOf(blockedHourToRemove);
									if (idx !== -1) {
										//remove from blockedHours
										plannedHours[index].blockedHours[key].splice(idx, 1);
									}
								}
							});
						}, plannedHours);

						db.collection('places').updateOne(
							{ placeId: { $eq: places[i].placeId } },
							{
								$set: {
									schedules: schedules,
									plannedHours: plannedHours
								}
							},
							callback);
						i++;
					}, callback);
			}
		], (error, results) => {
			next(error);
		});
	}
};
