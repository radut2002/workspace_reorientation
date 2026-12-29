'use strict';
const async = require('async');

module.exports = {
	up(db, next) {
		async.waterfall([
			(callback) => {
				const cursor = db.collection('places').find({ placeType: 'clinic' });

				cursor.toArray().then(places => callback(null, places));
			},
			(clinics, callback) => {
				let i = 0;

				async.whilst(
					() => i < clinics.length,
					(callback) => {
						const isMissingPunctualOpenings = clinics[i].punctualOpenings == null;
						const isMissingPunctualClosures = clinics[i].punctualClosures == null;
						const setStage = {};

						if (isMissingPunctualClosures) {
							setStage.punctualClosures = [];
						}

						if (isMissingPunctualOpenings) {
							setStage.punctualOpenings = [];
						}

						if (Object.keys(setStage).length) {
							db.collection('places').updateOne(
								{ placeId: { $eq: clinics[i].placeId } },
								{ $set: setStage },
								callback);
							i++;
						} else {
							i++;
							callback();
						}
					}, callback);
			}
		], (error, results) => {
			next(error);
		});
	},
	down(db, next) {
		next();
	}
};
