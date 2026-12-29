'use strict';
var async = require('async');
//minimum object to set
var defaultValue = {
	idCreator: "",
	idUsersEvents: {
		arrived: "",
		seen: "",
		cancelled: "",
		removed: ""
	}
};
var toSet;

module.exports = {

	up(db, next) {
		db.collection('rdvs').find({}, {'idCreator': 1, 'idUsersEvents': 1}).forEach(function (item) {
			toSet = JSON.parse(JSON.stringify(defaultValue));
			toSet.idCreator = item.idCreator.toLowerCase();
			if(item.idUsersEvents){
				Object.keys(item.idUsersEvents).forEach(function(key) {
					if (item.idUsersEvents[key] && item.idUsersEvents[key] !== ''){
						toSet.idUsersEvents[key] = item.idUsersEvents[key].toLowerCase();
					}
				});
			}
			db.collection('rdvs').update(
				{_id: item._id},
				{$set: toSet}
			);
		}, next);
	},

	down(db, next) {
		// Rollback not possible here
		next();
	}

};