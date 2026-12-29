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

						schedules.forEach((item, index, s) => {

							if (s[index].patientLimit) {
								Object.keys(s[index].patientLimit).forEach(key => {
									if (s[index].patientLimit[key] === 0) {
										s[index].patientLimit[key] = 999;
									}
								});
							}
							if (s[index].unknownPatientLimit) {
								Object.keys(s[index].unknownPatientLimit).forEach(key => {
									if (s[index].unknownPatientLimit[key] === 0) {
										s[index].unknownPatientLimit[key] = 999;
									}
								});
							}
						}, schedules);

						plannedHours.forEach((item, index, pHours) => {

							if (pHours[index].patientLimit) {
								Object.keys(pHours[index].patientLimit).forEach(key => {
									if (pHours[index].patientLimit[key] === 0) {
										pHours[index].patientLimit[key] = 999;
									}
								});
							}
							if (pHours[index].unknownPatientLimit) {
								Object.keys(pHours[index].unknownPatientLimit).forEach(key => {
									if (pHours[index].unknownPatientLimit[key] === 0) {
										pHours[index].unknownPatientLimit[key] = 999;
									}
								});
							}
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
							if (schedules[index].patientLimit) {
								Object.keys(schedules[index].patientLimit).forEach(key => {
									if (schedules[index].patientLimit[key] === 999) {
										schedules[index].patientLimit[key] = 0;
									}
								});
							}
							if (schedules[index].unknownPatientLimit) {
								Object.keys(schedules[index].unknownPatientLimit).forEach(key => {
									if (schedules[index].unknownPatientLimit[key] === 999) {
										schedules[index].unknownPatientLimit[key] = 0;
									}
								});
							}
						}, schedules);

						plannedHours.forEach((item, index, plannedHours) => {

							if (plannedHours[index].patientLimit) {
								Object.keys(plannedHours[index].patientLimit).forEach(key => {
									if (plannedHours[index].patientLimit[key] === 999) {
										plannedHours[index].patientLimit[key] = 0;
									}
								});
							}
							if (plannedHours[index].unknownPatientLimit) {
								Object.keys(plannedHours[index].unknownPatientLimit).forEach(key => {
									if (plannedHours[index].unknownPatientLimit[key] === 999) {
										plannedHours[index].unknownPatientLimit[key] = 0;
									}
								});
							}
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
