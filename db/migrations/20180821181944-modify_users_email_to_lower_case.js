'use strict';

module.exports = {

	up(db, next) {
		db.collection('users').find({}, {'email': 1}).forEach(function (item) {
			db.collection('users').update(
				{_id: item._id},
				{$set: {'email': item.email.toLowerCase()}},
				{multi: true}
			);
		}, next);
	},

	down(db, next) {
		// Rollback not possible here
		next();
	}

};