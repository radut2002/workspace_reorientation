'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
chai.use(require('chai-things'));

// `placeManager.getPlacesByIdWithFilteredDateInterval`

function stubPlaceManagerGetPlacesByIdWithFilteredDateInterval(placeManager, output) {
    sinon.stub(placeManager, 'getPlacesByIdWithFilteredDateInterval').callsFake((clinicIds, interval, checkForMissingSchedule, useSupportPandemicClinics, callback) => {
        callback(null, output);
    });
}

function itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly(placeManager) {
    it(`should call 'placeManager.getPlacesByIdWithFilteredDateInterval' once`, () => {
        expect(placeManager.getPlacesByIdWithFilteredDateInterval).to.have.been.calledOnce;
    });
    it(`should call 'placeManager.getPlacesByIdWithFilteredDateInterval' with 5 params`, () => {
        expect(placeManager.getPlacesByIdWithFilteredDateInterval.getCall(0).args).to.have.lengthOf(5);
    });
    it('invokes `placeManager.getPlacesByIdWithFilteredDateInterval` with specified clinicsIds', () => {
        expect(placeManager.getPlacesByIdWithFilteredDateInterval).to.have.been.calledWith(
            sinon.match.array,
            sinon.match.object,
            sinon.match.bool,
            sinon.match.bool,
            sinon.match.func
        );
    });
}

// `placeManager.getChildren`

function stubPlaceManagerGetChildren(placeManager, output) {
    sinon.stub(placeManager, 'getChildren')
        .callsFake((sectorId, interval, useSupportPandemicClinics, callback) => callback(null, output));
}

function itShouldCallPlaceManagerGetChildrenCorrectly(placeManager) {
    it(`should call 'placeManager.getChildren' once`, () => {
        expect(placeManager.getChildren).to.have.been.calledOnce;
    });
    it(`should call 'placeManager.getChildren' with 4 params`, () => {
        expect(placeManager.getChildren.getCall(0).args).to.have.lengthOf(4);
    });
    it('invokes `placeManager.getChildren` with specified clinicsIds', () => {
        expect(placeManager.getChildren).to.have.been.calledWith(
            sinon.match.string,
            sinon.match.object,
            sinon.match.bool,
            sinon.match.func
        );
    });
}


// `exclusionBlocManager.getAllExclusionBlocDetails`

function stubExclusionBlocManagerGetAllExclusionBlockDetails(exclusionBlocManager, output) {
    sinon.stub(exclusionBlocManager, 'getAllExclusionBlockDetails')
        .callsFake((locale, includeChildren, callback) => callback(null, output));
}

function itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails(exclusionBlocManager) {
    it(`should not call 'exclusionBlocManager.getAllExclusionBlockDetails'`, () => {
        expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.not.been.called;
    });
}

function itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsCorrectly(exclusionBlocManager) {
    it(`should call 'exclusionBlocManager.getAllExclusionBlockDetails' once`, () => {
        expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.been.calledOnce;
    });
    it(`should call 'exclusionBlocManager.getAllExclusionBlockDetails' with 3 params`, () => {
        expect(exclusionBlocManager.getAllExclusionBlockDetails.getCall(0).args).to.have.lengthOf(3);
    });
    it(`should call 'exclusionBlocManager.getAllExclusionBlockDetails' with specified clinicsIds`, () => {
        expect(exclusionBlocManager.getAllExclusionBlockDetails).to.have.been.calledWith(
            sinon.match.string,
            sinon.match.bool,
            sinon.match.func
        );
    });
}


// `userManager.getAllUsers`

function stubUserManagerGetAllUsers(userManager, output) {
    sinon.stub(userManager, 'getAllUsers').callsFake((user, excludedRoles, callback) => callback(null, output));
}

function itShouldNotCallUserManagerGetAllUsers(userManager) {
    it(`should not call 'userManager.getAllUsers' once`, () => {
        expect(userManager.getAllUsers).to.have.not.been.called;
    });
}

function itShouldCallUserManagerGetAllUsersNormally(userManager) {
    it(`should call 'userManager.getAllUsers' once`, () => {
        expect(userManager.getAllUsers).to.have.been.calledOnce;
    });
    it(`should call 'userManager.getAllUsers' with 3 params`, () => {
        expect(userManager.getAllUsers.getCall(0).args).to.have.lengthOf(3);
    });
    it(`should call 'userManager.getAllUsers' with matching params`, () => {
        expect(userManager.getAllUsers).to.have.been.calledWith(
            sinon.match.object,
            sinon.match.array,
            sinon.match.func
        );
    });
}


// `Rdv.aggregate`

function stubRdvAggregate(Rdv, output) {
    sinon.stub(Rdv, 'aggregate').callsFake((aggregations, callback) => callback(null, output));
}

function itShouldNotCallRdvAggregateCorrectly(Rdv) {
    it(`should not call 'Rdv.aggregate'`, () => {
        expect(Rdv.aggregate).to.have.not.been.called;
    });
}

function itShouldCallRdvAggregateCorrectly(Rdv) {
    it(`should call 'Rdv.aggregate' once`, () => {
        expect(Rdv.aggregate).to.have.been.calledOnce;
    });
    it(`should call 'Rdv.aggregate' with 2 params`, () => {
        expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(2);
    });
    it(`should call 'Rdv.aggregate' with an aggregation`, () => {
        expect(Rdv.aggregate).to.have.been.calledWith(
            sinon.match.array,
            sinon.match.func
        );
    });
    it(`should call 'Rdv.aggregate' with a '$match' param`, () => {
        expect(Rdv.aggregate.getCall(0).args[0][0]).to.have.property('$match');
    });
    it(`should call 'Rdv.aggregate' with a '$sort' param`, () => {
        expect(Rdv.aggregate.getCall(0).args[0][1]).to.have.property('$sort');
    });
    it(`should call 'Rdv.aggregate' with a '$group' param`, () => {
        expect(Rdv.aggregate.getCall(0).args[0][2]).to.have.property('$group');
    });
    it(`should call 'Rdv.aggregate' with a '$sort' param`, () => {
        expect(Rdv.aggregate.getCall(0).args[0][3])
            .to.have.property('$sort')
            .which.has.property('id.clinicId')
            .which.equals(1);
    });
}


module.exports = {
    /* placeManager.getPlacesByIdWithFilteredDateInterval */
    stubPlaceManagerGetPlacesByIdWithFilteredDateInterval,
    itShouldCallPlaceManagerGetPlacesByIdWithFilteredDateIntervalCorrectly,
    /* placeManager.getChildren */
    stubPlaceManagerGetChildren,
    itShouldCallPlaceManagerGetChildrenCorrectly,
    /* userManager.getAllUsers */
    stubUserManagerGetAllUsers,
    itShouldNotCallUserManagerGetAllUsers,
    itShouldCallUserManagerGetAllUsersNormally,
    /* exclusionBlocManager.getAllExclusionBlocDetails */
    stubExclusionBlocManagerGetAllExclusionBlockDetails,
    itShouldNotCallExclusionBlocManagerGetAllExclusionBlockDetails,
    itShouldCallExclusionBlocManagerGetAllExclusionBlockDetailsCorrectly,
    /* Rdv.aggregate */
    stubRdvAggregate,
    itShouldNotCallRdvAggregateCorrectly,
    itShouldCallRdvAggregateCorrectly,
};
