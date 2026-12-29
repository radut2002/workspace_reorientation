'use strict';
var async = require('async');

var placesToDeactivate = ['02', '10'];

module.exports = {
	up: function (db, next) {
		async.waterfall([
			function getAllPlaces(callback) {
				const cursor = db.collection('places').find({});

				cursor.toArray().then(places => callback(null, places));
			},
			function updatePlaces(places, callback) {
				var i = 0;
				async.whilst(
					function () {
						return (i < places.length);
					},
					function (callback){
						var activePlace = !placesToDeactivate.includes(places[i].placeId);
						db.collection('places').update(
							{ placeId : {$eq: places[i].placeId }},
							{ $set: { 'active': activePlace }},
							{ strict: false },
							callback
						);
						i++;
					},callback);
			}
		],next);
	},
	down: function (db, next) {
		db.collection('places').update(
			{},
			{ $unset: { 'active': '' } },
			{ multi: true, strict: false },
			next
		);
	}

};