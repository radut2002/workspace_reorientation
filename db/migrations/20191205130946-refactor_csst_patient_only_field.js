'use strict';
const sisterClinicTypes = require('../../lib/models/place').sisterClinicTypes;
const async = require('async');

module.exports = {

  up: function (db, next) {

    async.parallel([
      function updateCNESST(callback) {
        db.collection('places').updateMany(
            {csstPatientOnly:  true},
            {
              $set: {'sisterClinicType': sisterClinicTypes.cnesst},
              $unset: {'csstPatientOnly': ''}
            },
            {strict: false},
            callback
        );
      },
      function updateOthers(callback) {
        db.collection('places').updateMany(
            {csstPatientOnly:  false},
            {
              $set: {'sisterClinicType': null},
              $unset: {'csstPatientOnly': ''}
            },
            {strict: false},
            callback
        );
      }
    ], next);
  },

  down(db, next) {
    async.parallel([
        function updateOthers(callback) {
        db.collection('places').updateMany(
            {sisterClinicType: {$ne:  sisterClinicTypes.cnesst}},
            {
              $set: {'csstPatientOnly': false },
              $unset: {'sisterClinicType': ''}
            },
            {strict: false},
            callback
        );
      },
        function updateCNESST(callback) {
            db.collection('places').updateMany(
                {sisterClinicType:  sisterClinicTypes.cnesst},
                {
                    $set: {'csstPatientOnly': true },
                    $unset: {'sisterClinicType': ''}
                },
                {strict: false},
                callback
            );
        }], next);
  }
};
