'use strict';

module.exports = {

	up(db, next) {
		db.collection('places').update({}, {
			$set: {
				sisterClinics: []
			}
		}, {
			multi: true
		}, next);
	},

	down(db, next) {
		db.collection('places').update({}, {
			$unset: {
				sisterClinics: ""
			}
		}, {
			multi: true
		}, next);
		next();
	}

};