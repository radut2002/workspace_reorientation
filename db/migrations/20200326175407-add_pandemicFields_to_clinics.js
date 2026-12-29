'use strict';

module.exports = {

  //Set supportPandemic to clinics
  up(db, next) {

     db.collection('places').updateMany({ placeType: 'clinic' }, { $set: { supportPandemic: false, home: false }}, next);

  },

  //Unset supportPandemic to clinics
  down(db, next) {

    db.collection('places').updateMany({ placeType: 'clinic' }, { $unset: { supportPandemic: "", home: "" }}, next);
  }

};