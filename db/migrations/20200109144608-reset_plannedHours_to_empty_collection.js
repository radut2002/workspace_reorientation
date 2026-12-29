'use strict';

module.exports = {

  //Reset plannedHours to empty collection
  up(db, next) {

    db.collection('places').updateMany({ placeType: 'clinic' }, { $set: { plannedHours: [] }}, next);

  },

  //Reset plannedHours to empty collection
  down(db, next) {

    db.collection('places').updateMany({ placeType: 'clinic' }, { $set: { plannedHours: [] }}, next);
  }

};