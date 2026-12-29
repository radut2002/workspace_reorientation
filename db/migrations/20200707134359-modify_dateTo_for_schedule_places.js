'use strict';
const async = require('async');
const moment = require('moment-timezone');

module.exports = {
	up(db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({});

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				let i = 0;
				async.whilst(
					() => i < places.length,
					function (callback) {
						if (places[i].placeType === "clinic") {
							//placeID of clinic's hospital
							const hospitalId = places[i].parentPlaces[0];
							//get EtablissementId
							const etablissementId = places.find(item => item.placeId === hospitalId).parentPlaces[0];
							//get timezone of etablissement
							const tzid = places.find(item => item.placeId === etablissementId).timezone;

							//compare to new dateMax
							const dateMax = moment.tz(tzid).year(9998).endOf("year");
							const schedules = places[i].schedules || [];
							schedules.forEach(function (item, index, schedules) {
								if (moment(schedules[index].dateTo).isAfter(dateMax)) {
									schedules[index].dateTo = dateMax.toDate();
								}
							}, schedules);

							db.collection('places').findOneAndUpdate(
								{ placeId: { $eq: places[i].placeId } },
								{
									$set: {
										schedules: schedules,
									}
								}, callback
							);
							i++;
						} else {
							i++;
							callback(null, {});
						}
					},
					function (error, n) {
						callback(error, n);
					}
				);
			}
		], function (error, results) {
			next(error);
		});
	},

	down(db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({});

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				let i = 0;
				async.whilst(
					() => i < places.length,
					function (callback) {
						if (places[i].placeType === "clinic") {
							//placeID of clinic's hospital
							const hospitalId = places[i].parentPlaces[0];
							//get EtablissementId
							const etablissementId = places.find(item => item.placeId === hospitalId).parentPlaces[0];
							//get timezone of etablissement
							const tzid = places.find(item => item.placeId === etablissementId).timezone;

							//compare to new dateMax
							const dateMax = moment.tz(tzid).year(9998).endOf("year");
							const schedules = places[i].schedules || [];
							schedules.forEach(function (item, index, schedules) {
								if (moment(schedules[index].dateTo).isSameOrAfter(dateMax)) {
									schedules[index].dateTo = new Date(8640000000000000);
								}
							}, schedules);
							db.collection('places').findOneAndUpdate(
								{ placeId: { $eq: places[i].placeId } },
								{
									$set: {
										schedules: schedules,
									}
								}, callback
							);
							i++;
						} else {
							i++;
							callback(null, {});
						}
					},
					function (error, n) {
						callback(error, n);
					}
				);
			}
		], function (error, results) {
			next(error);
		});
	}
};
