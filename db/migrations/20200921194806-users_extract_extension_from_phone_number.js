'use strict';
const async = require('async');

module.exports = {
	up(db, next) {
		async.waterfall([
			(callback) => {
				const cursor = db.collection('users').find({}, { telephone: 1 });

				cursor.toArray().then(users => callback(null, users));
			},
			(users, callback) => {
				let i = 0;
				async.whilst(
					() => i < users.length,
					(callback) => {
						const telephone = users[i].telephone.split('#')[0].trim();
						let extension = users[i].telephone.trim().split('#');
						extension = (extension.length > 0 && extension[1] && extension[1].trim() !== '') ? extension[1] : '';

						db.collection('users').updateOne(
							{ _id: { $eq: users[i]._id } },
							{
								$set: {
									telephone: telephone,
									extension: extension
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
				const cursor = db.collection('users').find({}, { telephone: 1 });

				cursor.toArray().then(users => callback(null, users));
			},
			(users, callback) => {
				let i = 0;

				async.whilst(
					() => i < users.length,
					(callback) => {
						const telephone = users[i].telephone + (users[i].extension) ? ' #' + users[i].extension : '';
						db.collection('users').updateOne(
							{ _id: { $eq: users[i]._id } },
							{
								$set: {
									telephone: telephone
								},
								$unset: {
									extension: ''
								}
							}, callback);
						i++;
					}, callback);
			}
		], (error, results) => {
			next(error);
		});
	}
};