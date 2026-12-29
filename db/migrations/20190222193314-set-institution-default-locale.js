'use strict';

module.exports = {

  // Sets all institutions (CIUSSS) default locale to "fr".
  up(db, next) {

    db.collection('places').updateMany({ placeType: 'ciusss' }, { $set: { locale: 'fr' }}, next);

  },

  // Unsets all institutions (CIUSSS) default locale property.
  down(db, next) {

    db.collection('places').updateMany({ placeType: 'ciusss' }, { $unset: { locale: 0 }}, next);

  }

};