'use strict';

module.exports = {
	up(db, next) {
		db.collection('places').updateMany({placeType: 'ciusss'}, {
			$set: {
				timezone: 'America/New_York'
			}
		}, next);
	},

	down(db, next) {
		db.collection('places').updateMany({placeType: 'ciusss'}, {
			$unset: {
				timezone: ''
			}
		}, next);
	}
};
