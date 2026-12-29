'use strict';

module.exports = {

	// Sets plannedHours for all clinics.
	up(db, next) {

		db.collection('places').updateMany({ placeType: 'clinic' }, { $set: { plannedHours: [] }}, next);

	},

	// Unsets plannedHours for all clinics.
	down(db, next) {

		db.collection('places').updateMany({ placeType: 'clinic' }, { $unset: { plannedHours: 0 }}, next);

	}

};
