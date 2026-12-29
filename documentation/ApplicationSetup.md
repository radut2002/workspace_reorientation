# Application setup
This will describe the few steps needed to run the application on your machine.

## Running the application

### How to install / run
* Clone this repository and switch to your appropriate working branch.
* Set your various environment variables in the `.env` file (see bellow).
* Make sure you have Node.js installed on your machine, version 6 or later (LTS preferable).
* At the root of the project, run `npm install`. This will install node modules and dependencies.
* Make sure your test database is running. Refer to the [How to setup the database](./DatabaseSetup.md) section.
* Run the database migration script "«dbMigrations»" from the [Database Management](./DatabaseManagement.md) section.
* Still at the root, to launch the app, run `npm start`.

That's it! You're good to go! You can log in the application on `http://localhost:3000`

_(To do so, you will need your first user created. Again, refer to the database setup guide.)_

## Required environment variables
Recently, all the application secrets and keys have been moved to environment variables. When deployed, these are set within the application settings on the cloud provider's website.

When you run it localy, you will need a `.env` file at the root of the project (same place as package.json). You need at least these variables:
* Database connection details
```
DB_URI
DB_USER
DB_PASSWORD
``` 

* User session duration (the duration must be in hours in order to work properly)
```
APP_USER_SESSION_DURATION=
```

* An application secret
```
APP_SECRET=APP_SECRET_HERE
```

* Sendgrid connection/account details (to send password recovery mails)
```
Auth:
MAIL_USER
MAIL_PASS

Sender adress:
MAIL_FROM

URI used for the password recovery link in the email
MAIL_URI
```
* Access path to foss report (Azure Blob Container DO NOT INCLUDE «/» AT THE END)
   ```
   REOR_FOSS_REPORT_PATH=ACCESS_PATH_HERE
   ```
* Optional number of workers, 
   ```
   REOR_WORKER_NUMBER=(number | 1), under Heroku we can use «Node Clustering» (https://devcenter.heroku.com/articles/node-concurrency)
   ```
* Optional Pandemic Mode, feature toggle for pandemic Mode (in 2020, covid-19)
   ```
   REOR_PANDEMICMODE=(true;false)
   ```
* Optional Patient Limit, feature toggle for patient Limit
   ```
   REOR_PATIENT_LIMIT=(true;false)
   ```
* Optional Create Places, feature toggle for cration of places (clinic)
   ```
   REOR_CREATE_PLACES=(true;false)
   ```
* Optional Partner Doctors Mode, feature toggle for partner doctors redirection (appointment)
   ```
   REOR_PARTNER_DOCTORS_MODE=(true;false)
   ```
* Optional Extended Schedule Mode, feature toggle for extended schedule mode (appointment)
   ```
   REOR_EXTENDED_SCHEDULE_MODE=(true;false)
   ```
You can take the `.env.example` file as a starter, which has basic values for a local setup (beside the sendgrid account), or ask a collegue for his `.env` file.

**Important notice:**
The `.env` file should never be commited (it's in the gitignore), as it contains sensitive information.



**Node package**

You need to install the following node global package (required by new relic)

Launch a command window under administrator, copy paste the following command: 

```npm install -g windows-build-tools```
