'use strict';

module.exports = {

	up(db, next) {
		db.collection('places').update({}, {
			$set: {
				csstPatientOnly: false
			}
		}, {
			multi: true
		}, next);
	},

	down(db, next) {
		db.collection('places').update({}, {
			$unset: {
				csstPatientOnly: ""
			}
		}, {
			multi: true
		}, next);
		next();
	}

};