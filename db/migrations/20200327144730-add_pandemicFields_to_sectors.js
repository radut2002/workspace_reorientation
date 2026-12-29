'use strict';

module.exports = {

  //Set supportPandemic to clinics
  up(db, next) {

    db.collection('sectors').updateMany({}, { $set: { supportPandemic: false }}, next);

  },

  //Unset supportPandemic to clinics
  down(db, next) {

    db.collection('sectors').updateMany({}, { $unset: { supportPandemic: "" }}, next);
  }

};
