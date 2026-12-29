'use strict'

module.exports = {
    up(db, next) {
        db.collection('places').updateMany({}, {
            $rename: { 'ponctualClosures': 'punctualClosures' },
        }, next);
    },

    down(db, next) {
        db.collection('places').updateMany({}, {
            $rename: { 'punctualClosures': 'ponctualClosures' }
        }, next);
    }
};
