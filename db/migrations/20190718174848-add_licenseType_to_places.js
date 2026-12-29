'use strict';

module.exports = {
	up(db, next) {
        db.collection('places').updateMany({}, {
            $set: {
                licenseType: 'full'
            }
        }, next);
	},

    down(db, next) {
        db.collection('places').updateMany({}, {
            $unset: {
                licenseType: ''
            }
        }, next);
	}
};
