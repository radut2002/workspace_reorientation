
@ECHO OFF
SET "REORMONGOURI=%1"
IF "%REORMONGOURI%"=="" SET "REORMONGOURI=mongodb://localhost/reorientation-local" 
  
ECHO --- Inserting places
ECHO ... Inserting institutions (etablissements)
mongoimport ./institutions.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri %REORMONGOURI%
ECHO ... Inserting hospitals
mongoimport ./hospitals.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri %REORMONGOURI%
ECHO ... Inserting clinics
mongoimport ./clinics.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri %REORMONGOURI%

ECHO ...
ECHO --- Inserting sectors
mongoimport ./sectors.json --jsonArray --collection sectors --mode upsert --upsertFields sectorId --uri %REORMONGOURI%

ECHO ...
ECHO --- Inserting users
mongoimport ./users.json --jsonArray --collection users --mode upsert --upsertFields email --uri %REORMONGOURI%

ECHO ...
ECHO --- Insertion completed
