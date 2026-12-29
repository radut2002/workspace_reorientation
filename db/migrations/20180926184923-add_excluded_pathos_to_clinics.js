'use strict';
var async = require('async');

module.exports = {
	up: function (db, next) {
		db.collection('places').update({}, {
			$unset: {
				pathologies: ""
			},
			$set: {
				excludedPathologies: []
			}
		}, {
			multi: true
		}, next);
	},
	down: function (db, next) {
		db.collection('places').update({}, {
			$set: {
				pathologies: "all"
			},
			$unset: {
				excludedPathologies: ""
			}
		}, {
			multi: true
		}, next);
	}
};