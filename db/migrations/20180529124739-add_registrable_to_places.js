'use strict';

var async = require('async');
var PlaceTypes = require('../../lib/placeTypes');

module.exports = {

  // Sets the `registrable` property for all existing places.
  // Places with a `placeType` of CIUSSS are not "registrable", all other places are.

  up(db, next) {

    async.parallel([
      function updateEstablishments(callback) {
        db.collection('places').updateMany(
          { placeType: { $eq: PlaceTypes.ciusss }},
          { $set: { 'registrable': false }},
          callback
        );
      },
      function updateOthers(callback) {
        db.collection('places').updateMany(
          { placeType: { $ne: PlaceTypes.ciusss }},
          { $set: { 'registrable': true }},
          callback
        );
      }
    ], next);

  },

  down(db, next) {

    db.collection('places').updateMany({}, { $unset: { 'registrable': '' }}, next);

  }

};