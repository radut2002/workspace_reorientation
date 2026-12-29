'use strict';

module.exports = {

  up(db, next) {
    db.collection('places').updateMany({}, { $unset: {
      distance: "",
      mapImage: "",
      travelTime: ""
    }}, next);
  },

  down(db, next) {
    // rollback not possible
    next();
  }

};