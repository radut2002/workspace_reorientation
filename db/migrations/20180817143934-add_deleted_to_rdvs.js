'use strict';
var async = require('async');

module.exports = {
	up: function (db, next) {
		async.parallel([
			function updateRemovedRdvs(callback) {
				db.collection('rdvs').update({ rdvStatus : {$eq: 'removed' }}, {
					$set: {
						deleted: true
					}
				}, {
					multi: true
				}, callback);
			},
			function updateOthers(callback) {
				db.collection('rdvs').update({ rdvStatus : {$ne: 'removed' }}, {
					$set: {
						deleted: false
					}
				}, {
					multi: true
				}, callback);
			}
		], next);
	},
	down: function (db, next) {
		db.collection('rdvs').update({}, {
			$unset: {
				deleted: 1
			}
		}, {
			multi: true
		}, next);
	}
};