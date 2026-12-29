'use strict';
const async = require('async');
const mongoose = require('mongoose');

module.exports = {

	// Add indexes to subdocument.
	up(db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({placeType: 'clinic'}, { placeId: 1, schedules: 1, plannedHours: 1, _id: 0});

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				let i = 0;
				async.whilst(
					function () {
						return (i < places.length);
					},
					function (callback) {
						let schedules = places[i].schedules || [];
						let plannedHours = places[i].plannedHours || [];
						schedules.forEach(function(item, index, schedules){
							schedules[index]._id = new mongoose.Types.ObjectId();
						}, schedules);
						plannedHours.forEach(function(item, index, plannedHours){
							plannedHours[index]._id = new mongoose.Types.ObjectId();
						}, plannedHours);
						db.collection('places').updateOne(
							{placeId: {$eq: places[i].placeId}},
							{
								$set: {
									schedules: schedules,
									plannedHours: plannedHours
								}
							},
							callback);
						i++;
					},
					function (error, n) {
						//When the while is done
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
				db.collection('places').find({placeType: 'clinic'}, { placeId: 1, schedules: 1, plannedHours: 1, _id: 0}, callback);
			},
			function iteratePlaces(cursor, callback) {
				cursor.toArray(callback);
			},
			function updatePlaces(places, callback) {
				let i = 0;
				async.whilst(
					function () {
						return (i < places.length);
					},
					function (callback) {
						let schedules = places[i].schedules || [];
						let plannedHours = places[i].plannedHours || [];
						schedules.forEach(function(item, index, schedules){
							delete schedules[index]['_id'];
						}, schedules);
						plannedHours.forEach(function(item, index, plannedHours){
							delete plannedHours[index]['_id'];
						}, plannedHours);
						db.collection('places').updateOne(
							{placeId: {$eq: places[i].placeId}},
							{
								$set: {
									schedules: schedules,
									plannedHours: plannedHours
								}
							},
							callback);
						i++;
					},
					function (error, n) {
						//When the while is done
						callback(error, n);
					}
				);
			}
		], function (error, results) {
			next(error);
		});
	}
};
