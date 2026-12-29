'use strict';

module.exports = {
    up: function(db, next) {

        db.collection('places').update({
            placeId: '12'
        }, {
            $set: {
                logoImage: 'logo_CiusssNordDeIle.png'
            }
        }, next);
    },
    down: function(db, next) {
        db.collection('places').update({}, {
            $unset: {
                logoImage: 1
            }
        }, {
            multi: true
        }, next);
    }
};