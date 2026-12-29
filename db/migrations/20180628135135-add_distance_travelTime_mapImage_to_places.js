'use strict';

const async = require('async');

module.exports = {

  up(db, next) {

    async.parallel([

      function update03(callback) {

        // Update Clinique d'urgence Saint-Laurent
        db.collection('places').update({
          placeId: '03'
        }, {
          $set: {
            distance: 3.4,
            travelTime: 8,
            mapImage: 'map_StLaurent.png'
          }
        }, callback);

      }, function update04(callback) {

        // Update Centre Médical Le Plein Ciel
        db.collection('places').update({
          placeId: '04'
        }, {
          $set: {
            distance: 6.5,
            travelTime: 12,
            mapImage: 'map_PleinCiel.png'
          }
        }, callback);

      }, function update06(callback) {

        // Update Clinique Forcemedic (Jean-Talon)
        db.collection('places').update({
          placeId: '06'
        }, {
          $set: {
            distance: 0.5,
            travelTime: 1,
            mapImage: 'map_ForcemedicJT.png'
          }
        }, callback);

      }, function update07(callback) {

        // Update Polyclinique Coeur de l'Île
        db.collection('places').update({
          placeId: '07'
        }, {
          $set: {
            distance: 2,
            travelTime: 6,
            mapImage: 'map_CoeurDeLile.png'
          }
        }, callback);

      }, function update08(callback) {

        // Update Clinique Papineau Villeray
        db.collection('places').update({
          placeId: '08'
        }, {
          $set: {
            distance: 2.5,
            travelTime: 8,
            mapImage: 'map_GMFRVilleray.png'
          }
        }, callback);

      }, function update11(callback) {

        // Update Clinique Forcemedic (Henri-Bourassa)
        db.collection('places').update({
          placeId: '11'
        }, {
          $set: {
            distance: 2.9,
            travelTime: 7,
            mapImage: 'map_ForcemedicHB.png'
          }
        }, callback);

      }

    ], next);

  },

  down(db, next) {

    db.collection('places').update({}, {
      $unset: {
        distance: 1,
        travelTime: 1,
        mapImage: 1
      }
    }, {
      multi: true
    }, next);

  }

};