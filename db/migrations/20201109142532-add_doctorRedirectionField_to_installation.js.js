'use strict';

module.exports = {

  //Set doctorRedirection to hospital
  up(db, next) {

    db.collection('places').updateMany({ placeType: 'hospital' }, { $set: { doctorRedirection: false }}, next);

  },

  //Unset doctorRedirection to hospital
  down(db, next) {

    db.collection('places').updateMany({ placeType: 'hospital' }, { $unset: { doctorRedirection: "" }}, next);
  }

};
