# Archive of the changelog (~1+ year)

## [2.73.0] - 2019-12-19
### Changes
* **Changed** : Modification to medical algorithm, adding CIs to reenforce security.

## [2.72.4] - 2019-12-18
### Changes
* **Fixed** : Replace incompatible code under Internet Explorer in places controllers.

## [2.72.3] - 2019-12-16
### Changes
* **Fixed** : Added validation in case of missing clinic when taking an appointment

## [2.72.2] - 2019-12-13
### Changes
* **Fixed** : Missing universal criterias update in docx templates

## [2.72.1] - 2019-12-13
### Changes
* **Fixed** : Access to configure places restricted to gestEtablissement and gestInstallation

## [2.72.0] - 2019-12-13
### Changes
* **Changed** : Modification to medical algorithm, pediatric and seasonnal.

## [2.71.0] - 2019-12-11
### Changes
* **Added** : Monteregie centre configuration script for cisss, hospitals, clinics and sectors.
* **Added** : Monteregie centre logo to public assets.

## [2.70.0] - 2019-12-11
### Changes
* **Changed** : Adapt sister clinics to support CNESST clinics as well as GENERIC clinics.

## [2.69.0] - 2019-11-22
### Changes
* **Added** : You can now set a starting effective date for base schedule configuration.

## [2.68.2] - 2019-11-22
### Changes
* **Fixed** : Use lean() when querying documents keeping documents as POJO’s

## [2.68.1] - 2019-11-18
### Changes
* **Added** : Validation on nom and prenom fields on registration.

## [2.68.0] - 2019-11-18
### Changes
* **Added** : Overview of schedule changes per day in clinic configuration section.

## [2.67.0] - 2019-11-15
### Changes
* **Added** : Added block/unblock timeslots in clinics config section.

## [2.66.3] - 2019-11-11
### Changes
* **Fixed** : Fix punctualOpenings display in clinic management.

## [2.66.2] - 2019-11-08
### Changes
* **Fixed** : Fix blocked hours calculation bug under DST/EST change.

## [2.66.1] - 2019-11-08
### Changes
* **Fixed** : Condition to enable/disable delete icon for holidays in clinic management.

## [2.66.0] - 2019-11-04
### Changes
* **Added** : Added data-qa in the schedule page and confirm the appointment page.

## [2.65.0] - 2019-11-01
### Changes
* **Added** : Multiple unit tests

## [2.64.0] - 2019-10-30
### Changes
* **Added** : A proposed changes base schedule beside the current base schedule.

## [2.63.0] - 2019-10-28
### Changes
* **Added** : Redirect to login when the session expires, case of API calls.

## [2.62.1] - 2019-10-28
### Changes
* **Fixed** : Statistics results headers in plural.

## [2.62.0] - 2019-10-21
### Changes
* **Changed** : Using holiday hours when applying a holiday instead of sunday’s hours.

## [2.61.0] - 2019-10-21
### Changes
* **Added** : Added unit tests for check user login, reset password and renew password.

## [2.60.0] - 2019-10-17
### Changes
* **Added** : Added npm package license-checker with npm task

## [2.59.1] - 2019-10-15
### Changes
* **Changed** : Default paging to 100 for the Complaints detailed table in the Advanced Search section.

## [2.59.0] - 2019-10-14
### Changes
* **Added** : Script to add Clinique Médicale Blainville.

## [2.58.0] - 2019-10-07
### Changes
* **Added** : You can now see affected exclusion blocs for the selected clinic in place management.

## [2.57.0] - 2019-10-07
### Changes
* **Added** : Added opening and closing hours in clinics config section.

## [2.56.1] - 2019-10-03
### Changes
* **Fixed** : Printed dates are now valid for different timezone in appointment report.

## [2.56.0] - 2019-09-20
### Changes
* **Added** : Timezone concept was now introduced in different api calls.

## [2.55.0] - 2019-09-09
### Changes
* **Added** : New pathology «other processus» for trial mode.

## [2.54.2] - 2019-09-07
### Changes
* **Added** : Added two data scripts for the remaining clinics of CISSS-des-Laurentides (St-Eustache).

## [2.54.1] - 2019-09-05
### Changes
* **Added** : Added a data script to configure CISSS-des-Laurentides

## [2.54.0] - 2019-09-03
### Changes
* **Added** : New release calculator to count amount of CI releases and Prod deploys.
* **Added** : Various technical documentation about changes and releases.

## [2.53.1] - 2019-08-29
### Changes
* **Fixed** : Have a place registrable even if the place is not active yet.

## [2.53.0] - 2019-08-29
### Changes
* **Added** : Add script to extract schedule statistics for clinics.

## [2.52.0] - 2019-08-27
### Changes
* **Changed** : Display time slot intended in base schedule section.

## [2.51.1] - 2019-08-26
### Changes
* **Fixed** : Problem with Day Saving Time when calculating schedule.

## [2.51.0] - 2019-08-20
### Changes
* **Added** : New Base Schedule for clinics sub-section in the Configuration section.

## [2.50.0] - 2019-08-20
### Changes
* **Changed** : Adjust configuration section, label and visibility of items.

## [2.49.0] - 2019-08-14
### Changes
* **Removed** : Legacy routes and unused functions.

## [2.48.0] - 2019-08-08
### Changes
* **Changed** : Transfert api key in header for security reason.

## [2.47.0] - 2019-08-07
### Changes
* **Added** : Script to add clinic GMF-Medico Mont_Royal.

## [2.46.0] - 2019-08-06
### Changes
* **Added** : Animation for the preview schedule + list of schedule changes.

## [2.45.0] - 2019-08-05
### Changes
* **Added** : New `Configuration` section in the `Place Management` view, which contains a `Basic Information` sub-section.

## [2.44.1] - 2019-08-05
### Changes
* **Removed** : No more animations on the table in the Place Management section.

## [2.44.0] - 2019-08-01
### Changes
* **Changed** : Preview Schedule et Blocked Table now refreshes when directly changing a date.

## [2.43.1] - 2019-08-01
### Changes
* **Fixed** : Correction in english appoinment report template, use Redirection logo.

## [2.43.0] - 2019-07-31
### Changes
* **Changed** : Trial mode restrains complaints statistics results in Advanced Statistics page.

## [2.42.1] - 2019-07-31
### Changes
* **Fixed** : Correction in payload provided by scheduleByClinics for Holidays in the past.

## [2.42.0] - 2019-07-26
### Changes
* **Added** : New quick action button in preview schedule - Reset schedule.

## [2.41.0] - 2019-07-25
### Changes
* **Changed** : Trial mode restrains the view of some complaints in select/specific, schedule/global and takeRDV endpoint

## [2.40.1] - 2019-07-25
### Changes
* **Fixed** : Fixed typo in a complaint not available message.

## [2.40.0] - 2019-07-22
### Changes
* **Added** : New query parameters for Medical Algorithm export.

## [2.39.0] - 2019-07-22
### Changes
* **Added** : Trial mode for places.
* **Changed** : Trial mode restrains the view of some complaints in `selectCategory`.

## [2.38.5] - 2019-07-19
### Changes
* **Removed** : Tests config include removed.

## [2.38.4] - 2019-07-18
### Changes
* **Fixed** : French typo for the punctual opening tooltip.

## [2.38.3] - 2019-07-17
### Changes
* **Added** : Documentation for the usage of Katalon until now.

## [2.38.2] - 2019-07-17
### Changes
* **Fixed** : Sonarqube fixes - Removed unused variable.

## [2.38.1] - 2019-07-15
### Changes
* **Fixed** : Datepaginator doesn’t change the date of the List Of Schedule Changes section.

## [2.38.0] - 2019-07-11
### Changes
* **Added** : New section in the preview schedule that will contain Quick Actions.
* **Changed** : Convert to Holiday button is in the Quick Actions section + toggles to Remove Holiday when a holiday is set for the selected day.

## [2.37.0] - 2019-07-10
### Changes
* **Added** : Labels showing a summary of the selected day in the preview schedule.
* **Changed** : A missing confirmation popup when punctual happens in 48 hours or more in the preview schedule.

## [2.36.0] - 2019-07-09
### Changes
* **Added** : Date paginator at the bottom of the preview schedule.
* **Removed** : No confirmation popup anymore when punctual happens in 48 hours or more in the preview schedule.

## [2.35.0] - 2019-07-09
### Changes
* **Changed** : Rework of schedule amendments in place management.
* **Changed** : Merged “Overview of a specific day” and “Schedule overview and management“ panels.

## [2.34.1] - 2019-07-08
### Changes
* **Fixed** : Quick fix for Internet explorer, removing punctual closure.

## [2.34.0] - 2019-07-04
### Changes
* **Changed** : Multiple `data-qa` tags for automated tests that are related to taking a RDV.

## [2.33.3] - 2019-07-04
### Changes
* **Changed** : The convert to holiday button’s tooltip shows correctly the reason when it’s disabled.

## [2.33.2] - 2019-07-04
### Changes
* **Fixed** : Typo adjustments in the preview schedule view (tooltips and toastr).

## [2.33.1] - 2019-07-03
### Changes
* **Changed** : On the back-end side, `GestInstallation` only have access to their `lieuPratique` for complaints search.

## [2.33.0] - 2019-07-01
### Changes
* **Added** : It is now possible to add a punctual opening in place management.

## [2.32.0] - 2019-07-01
### Changes
* **Added** : An automated tests MasterSuite that will now be the executed suite in the pipeline.
* **Changed** : Now using the Test Data (kind of DB) to store data and use it in the test cases.

## [2.31.4] - 2019-06-28
### Changes
* **Fixed** : Replaced `const` for `var` in the for loops. Advanced Stats now work in IE11.

## [2.31.3] - 2019-06-27
### Changes
* **Fixed** : Toastr typo adjustment for schedule closure validation in place Management.

## [2.31.2] - 2019-06-21
### Changes
* **Changed** : Utilisateur label typo fixed.

## [2.31.1] - 2019-06-20
### Changes
* **Fixed** : For a user with role gestInstallation, only display its institution in Refering hospital centers list in Advanced statistics page.

## [2.31.0] - 2019-06-14
### Changes
* **Changed** : Complaints statistics adjustments.

## [2.30.0] - 2019-06-12
### Changes
* **Changed** : Statistic flow adjustments.
* **Added** : Next buttons to help the user naviguate through the different statistics panels.

## [2.29.0] - 2019-06-11
### Changes
* **Added** : Added Badges for sections in statistics page.

## [2.28.2] - 2019-06-11
### Changes
* **Changed** : Handle punctual closure validation properly.

## [2.28.1] - 2019-06-11
### Changes
* **Changed** : Sonarqube coverage now works.

## [2.28.0] - 2019-06-11
### Changes
* **Changed** : Complaint statistics in the advanced statistics.

## [2.27.1] - 2019-06-06
### Changes
* **Changed** : Correction after scan with quality code tool.

## [2.27.0] - 2019-06-03
### Changes
* **Added** : Automated tests now also cover the user account creation.

## [2.26.0] - 2019-06-03
### Changes
* **Added** : Added sonarqube-scanner npm package and added task to deployment pipeline.

## [2.25.3] - 2019-05-31
### Changes
* **Added** : Npm task to fail build if node packages vulnerablilities found.
* **Changed** : Update node module nyc to correct vulnerability.

## [2.25.2] - 2019-05-31
### Changes
* **Changed** : Group By buttons now keep the active state when selected.
* **Added** : A tooltip is shown when hovering the LWBS cell to explain what it means.
* **Added** : A tooltip is shown when hovering the Redirected cell to explain what it means.
* **Changed** : Group By buttons label are in lower case in French.
* **Changed** : Changing a date range empties all the result.
* **Added** : In results per clinic, when no clinics are shown, a bold dash is visible.
* **Changed** : When clicking some buttons, focus doesn’t stay. Avoids some bad behaviors.

## [2.25.1] - 2019-05-28
### Changes
* **Changed** : Date picker are now validated. If date range isn’t valid, submit button is disabled and a tooltip shows an error message.

## [2.25.0] - 2019-05-28
### Changes
* **Added** : User statistics wich includes different default statuses, hidding the places panel, a custom detailed table and a new call in the BE.
* **Added** : Sum and Average in the detailed table.

## [2.24.0] - 2019-05-24
### Changes
* **Added** : Empty records in `getStatsBySearch` response when grouping by day, week or month.
* **Changed** : First column of detailed tables (Redirected, _Réorientés_) now includes **all** redirections for the period (not only those for selected statuses).
* **Added** : Table footer with sum and average.
* **Changed** : Tooltip messages when “group by” buttons are disabled because the date range is too large now specifies the maximum valid range.
* **Fixes** : Wrong week labels.

## [2.23.2] - 2019-05-17
### Changes
* **Changed** : The custom icons link for the maps are now the production’s one.

## [2.23.1] - 2019-05-17
### Changes
* **Added** : Error message when the map's unable to load.
* **Added** : QR Code icon located top right above the map.
* **Added** : QR Code in a popover when clicking the QR Code icon.
* **Changed** : placeId for "12" instead of "00" for admins.

## [2.23.0] - 2019-05-17
### Changes
* **Added** : Redirection statistics from the "Advanced management" page can now be grouped per day, per week or per month.
* **Changed** : The "current month" quick filter has been adjusted to include the full current month (instead of ending today).

## [2.22.0] - 2019-05-13
### Changes
* **Added** : Database healthcheck.

## [2.21.2] - 2019-05-12
### Changes
* **Added** : Scripts to generate data for Demo and Test environment.

## [2.21.1] - 2019-05-09
### Changes
* **Removed** : QR code in rdv confirmation page is no longer visible.

## [2.21.0] - 2019-05-06
### Changes
* **Added** : Quick filters for date interval in statistic page.

## [2.20.0] - 2019-05-06
### Changes
* **Added** : New Types of Statistics section in Advanced Statistics page.

## [2.19.1] - 2019-05-03
### Changes
* **Fixed** : Missing sister clinics in advanced statistics page for clinic manager.

## [2.19.0] - 2019-05-03
### Changes
* **Added** : Cache busting mecanism for static assets.

## [2.18.0] - 2019-05-02
### Changes
* **Added** : Give access to advanced statistics to clinic manager.
* **Changed** : Display results for selected clinics only.

## [2.17.0] - 2019-04-29
### Changes
* **Added** : Added QR code to confirmation ticket, provide direction toward clinic.

## [2.16.0] - 2019-04-18
### Changes
* **Added** :  Maps to clinics are now generated using an external provider.

## [2.15.0] - 2019-04-18
### Changes
* **Added** : Distance and duration to clinics are now computed using and external provider.

## [2.14.0] - 2019-04-16
### Changes
* **Added** : Added a tooltip, to convert to holiday button, when button is disabled (reason of diasabling).

## [2.13.2] - 2019-04-16
### Changes
* **Added** : Added a data script to modify the CNESST clinic for Forcemedic H-B.

## [2.13.1] - 2019-04-15
### Changes
* **Changed** : Split in pre release and post release, create sectors script.

## [2.13.0] - 2019-04-15
### Changes
* **Added** : Added data-qa tags in authentication page.
* **Changed** : Correction to places script, use to inject data in qa environnement.

## [2.12.0] - 2019-04-08
### Changes
* **Added** : Automated tests run when deploying the application.
* **Added** : Optional environment variables: `CAPTCHA_OFF` to disable captcha and `DB_SCHEME` to support Mongodb Atlas's new database "DNS-constructed seed list" prefix.

## [2.11.0] - 2019-04-02
### Changes
* **Added** : Sectors are no longer fake installations but a whole new type of document.

## [2.10.0] - 2019-04-02
### Changes
* **Added** : Added data-qa in auth page, registration form and user management page.

## [2.9.1] - 2019-04-02
### Changes
* **Fixed** : Diacritics characters when searching in place of practice were not checked.

## [2.9.0] - 2019-03-25
### Changes
* **Added** : Added search capability to workplace dropdown at registration. Support fuzzy search.

## [2.8.0] - 2019-03-25
### Changes
* **Added** : Two new properties to _place_ schema, formatted address and location.

## [2.7.0] - 2019-03-24
### Changes
* **Added** : New exposed and secured endpoint to gather the amount of redirections in order to display them in a dashboard.

## [2.6.0] - 2019-03-19
### Changes
* **Changed** : Move connection to DB from models file to distinct logic.
* **Added** : Options for autoreconnect in connection layer.

## [2.5.1] - 2019-03-18
### Changes
* **Fixed** : Clinic schedule is now filled in order whatever the clinic and sister clinic IDs are.

## [2.5.0] - 2019-03-15
### Changes
* **Added** : Added data-qa in auth page and navigation section header.

## [2.4.0] - 2019-03-15
### Changes
* **Added** : Feature toggle, new environnement var APP_SUPPORTED_LANGUAGES to activate supported languages.

## [2.3.0] - 2019-03-15
### Changes
* **Changed** : Clinic schedule now displays the _CNESST_ badge.

## [2.2.0] - 2019-03-14
### Changes
* **Added** : Script to disable En Route clinics and theirs users.
* **Changed** : Condition for displaying sectors, need at least one clinic.
* **Changed** : Condition for user initial sector.

## [2.1.0] - 2019-03-10
### Changes
* **Removed** : Legacy stats no longer have the half-built clinic detailed stats.
* **Removed** : Legacy stats for users no longer count RDVs with status “left”, as it’s not really related to the referring nurse.
* **Changed** : Legacy stats for users now properly display referrer's full name instead of email.

## [2.0.2] - 2019-03-08
### Changes
* **Fixed** : Localization of complaint names in daily clinic report (on-screen and in _DOCX_).

## [2.0.1] - 2019-03-07
### Changes
* **Fixed** : Language toggle in confirmation page.
* **Fixed** : Daily clinic report (word, pdf) generation.
* **Fixed** : Typos in on-screen daily clinic report.
* **Changed** : Hides the create new complaint form in the complaint management view.
* **Fixed** : Typos in translation keys.
* **Fixed** : Loads the userMenuController only in "internal" pages.
* **Fixed** : Deprecated function in migration.
* **Fixed** : Date picker language in the place management view.

## [2.0.0] - 2019-03-06
### Changes
* **Added** : A selector in the user dropdown menu to select a different language for the current user.

## [1.71.0] - 2019-03-05
### Changes
* **Added** : A new (shorter) CNESST label in “schedule” and “scheduleReadOnly” views.
* **Changed** : Clinic (long) descriptions replace (short) names in some places.

## [1.70.0] - 2019-03-05
### Changes
* **Added** : Globalization of the Administrations pages of the application, english translations.

## [1.69.0] - 2019-03-04
### Changes
* **Changed** : Replaced the Logibec logos with new translated ones, when english language is set.

## [1.68.0] - 2019-03-04
### Changes
* **Added** : locale property for users.
* **Changed** : Authenticated requests are served in the language configured for the user’s.
* **Changed** : Various emails confirmation are in the language configured for the user’s.

## [1.67.2] - 2019-03-01
### Changes
* **Fixed** : Menu highlighting when in global schedule pages.

## [1.67.1] - 2019-03-01
### Changes
* **Fixed** : Replace deprecated Mongoose method collection.update() and collection.remove() .

## [1.67.0] - 2019-02-28
### Changes
* **Changed** : Globalization of the differents schedules of the application, english translations.

## [1.66.0] - 2019-02-25
### Changes
* **Changed** : Replace deprecated Mongoose method collection.count().

## [1.65.0] - 2019-02-25
### Changes
* **Added** : `locale` property for places.
* **Changed** : Authenticated requests are served in the language configured for the user’s institution.

## [1.64.0] - 2019-02-25
### Changes
* **Added** : Globalization of the administation pages of the application.

## [1.63.0] - 2019-02-22
### Changes
* **Added** : Globalization of the CORE of the application, english translations.

## [1.62.0] - 2019-02-15
### Changes
* **Added** : Globalization of the "usual flow" of the application.

## [1.61.0] - 2019-02-11
### Changes
* **Added** : Globalization of the CORE of the application.

## [1.60.0] - 2019-02-01
### Changes
* **Changed** : Update various node packages.

## [1.59.0] - 2019-02-01
### Changes
* **Added** : Globalization capabilities for the application.
* **Added** : French and English localizations for the login/register page and related messages.

## [1.58.0] - 2019-01-31
### Changes
* **Changed** : Update node packages, pug 2.0 and email-templates 5.0.

## [1.57.0] - 2019-01-25
### Changes
* **Added** : CHUM configuration with 4 new clinics, their maps and the establishment logo.

## [1.56.1] - 2019-01-24
### Changes
* **Fixes** : Message threshold for empty schedule preview in place management.
* **Fixes** : On screen daily clinic report layout.

## [1.56.0] - 2019-01-23
### Changes
* **Changed** : Holidays and punctual closures tables in place management view are now sortable.

## [1.55.0] - 2019-01-23
### Changes
* **Added** : The ability to generate a report of the daily rendez-vous for a clinic to display on screen or to download as a DOCX or PDF.

## [1.54.0] - 2019-01-22
### Changes
* **Added** : Unit tests for scheduleByClinics and schduleBySector end points.

## [1.53.0] - 2019-01-17
### Changes
* **Added** : Map for the new Desy clinic.

## [1.52.0] - 2019-01-11
### Changes
* **Added** : Added sister clinics to clinic schedule.

## [1.51.0] - 2019-01-10
### Changes
* **Changed** : Changed feedback message when user send a password reset request. 

## [1.50.0] - 2019-01-10
### Changes
* **Fixed** : Proper session invalidation when a user logs out
* **Fixed** : User can not have more than one active session

## [1.49.1] - 2019-01-10
### Changes
* **Fixed** : Correction to date interval for timeslots calculation when generating dynamic appointments schedules.

## [1.49.0] - 2019-01-07
### Changes
* **Changed** : Changed raison label for plainte.

## [1.48.2] - 2018-12-17
### Changes
* **Fixed** : View engine configuration problem.

## [1.48.1] - 2018-12-17
### Changes
* **Fixed** : End-to-end tests so that the whole test suite now succeeds.

## [1.48.0] - 2018-12-14
### Changes
* **Added** : User locking mecanism after too many login failures.

## [1.47.0] - 2018-12-14
### Changes
* **Added** : Added «cas de CSST» in header of taking appointments page.

## [1.46.0] - 2018-12-14
### Changes
* **Added** : Added new email template to confirm registration of user.

## [1.45.1] - 2018-12-12
### Changes
* **Changed** : Added validation after creation of appointment, check for other appointment in same time slot.

## [1.45.0] - 2018-12-03
### Changes
* **Changed** : Added password strength policy to user registration and user change password pages.

## [1.44.1] - 2018-11-30
### Changes
* **Fixed** : Fixed date interval when requesting schedule in place manager.

## [1.44.0] - 2018-11-27
### Changes
* **Changed** : Display number of appointments taken since beginning based on user location.

## [1.43.6] - 2018-11-27
### Changes
* **Changed** : Optimization of api Rest calls used to display schedule.

## [1.43.5] - 2018-11-22
### Changes
* **Fixed** : Proper unescaping is now done in the schedule to ensure some pathologies with apostrophes will render properly.

## [1.43.4] - 2018-11-20
### Changes
* **Fixed** : Correction to Medical algorithm report «Universal criterias of exclusion» section to fit init page of application.

## [1.43.3] - 2018-11-16
### Changes
* **Fixed** : Include appointments taken by a “gestionnaire d'établissement” in advanced statistics search results.

## [1.43.2] - 2018-11-15
### Changes
* **Fixed** : Adjusted the closing time calculation of clinics when loading schedules in order to close in advance.

## [1.43.1] - 2018-11-13
### Changes
* **Changed** : There is now a new clinic map for GMF-R Cité Médical Villeray, following their relocation.

## [1.43.0] - 2018-11-09
### Changes
* **Added** : The healthCheck endpoint now returns a new response payload.

## [1.42.2] - 2018-11-02
### Changes
* **Fixed** : Modal windows not showing when trying to add a punctual closure on an already taken time slot.

## [1.42.1] - 2018-11-02
### Changes
* **Fixed** : Include appointments taken by admin in advanced statistics search results.

## [1.42.0] - 2018-10-30
### Changes
* **Changed** : Updated new relic agent to latest version (4.9.0).

## [1.41.4] - 2018-10-30
### Changes
* **Fixed** : Modification to css class not working for Chrome under Mac OS X.

## [1.41.3] - 2018-10-30
### Changes
* **Fixed** : Remove unnecessary table refresh when adding appointment.

## [1.41.2] - 2018-10-30
### Changes
* **Fixed** : Modification to avoid conflict at creation for appointment api call.

## [1.41.1] - 2018-10-18
### Changes
* **Fixed** : Updated medical algorithm and global exclusion criteria in the document.

## [1.41.0] - 2018-10-08
### Changes
* **Added** : A new clinic parameter is now able to specify if the clinic only accepts their own patients. Information will be displayed in the schedule and in the family doctor reminder popup.

## [1.40.1] - 2018-10-05
### Changes
* **Fixed** : Error handling when trying to change status of a deleted appointment.
* **Fixed** : Error handling when trying to block a time slot with an already existing appointment.

## [1.40.0] - 2018-10-04
### Changes
* **Changed** : Modification to medical algorithm and template report.

## [1.39.1] - 2018-10-04
### Changes
* **Fixed** : Missing condition when getting collection of exclusion blocs.

## [1.39.0] - 2018-10-03
### Changes
* **Added** : Possibility to send emails when activating users.

## [1.38.0] - 2018-10-03
### Changes
* **Added** : Added excluded pathologies in appointment page, information in clinics header and api validation.

## [1.37.4] - 2018-10-02
### Changes
* **Fixed** : Fixed bug with IE 11 when parsing form data of type Date.

## [1.37.3] - 2018-10-02
### Changes
* **Fixed** : Fixed missing button in confirm appointment modal in schedule read only.

## [1.37.2] - 2018-10-01
### Changes
* **Changed** : Updates "Problèmes psychiatriques chroniques" complaint short name.

## [1.37.1] - 2018-09-19
### Changes
* **Fixed** : Now handle properly the case of missing environment variable upon algorithm export.

## [1.37.0] - 2018-09-17
### Changes
* **Added** : New exclusionBloc schema for pathology exclusion.
* **Changed** : Injection scripts for exclusionBlocs and Algorithm.
* **Changed** : Exported algorithm now includes a table with exclusion blocs at the bottom.

## [1.36.7] - 2018-09-17
### Changes
* **Changed** : Updated data injection scripts to reflect latest data structure changes.

## [1.36.6] - 2018-09-12
### Changes
* **Added** : Added script to create appointments in batch, for testing performance.
* **Added** : Added index to rdvTime in rdvs collection.

## [1.36.5] - 2018-09-12
### Changes
* **Changed** : Cache-Control headers now set for every responses.

## [1.36.4] - 2018-09-11
### Changes
* **Fixed** : Added migration to convert emails in rdvs to lower case.

## [1.36.3] - 2018-09-06
### Changes
* **Fixed** : Changed label in appointment confirmation page.

## [1.36.2] - 2018-09-06
### Changes
 * **Fixed** : Implemented pending automated tests.
 * **Changed** : Extracted the captchaValidator in its own module.

## [1.36.1] - 2018-09-05
### Changes
* **Added** : Validation to complaint name passed after “schedule/global”.
* **Added** : Unit tests for “schedule/global”.

## [1.36.0] - 2018-09-05
### Changes
* **Changed** : Establishment managers can now go through the algorithm and take a RDV.

## [1.35.0] - 2018-09-04
### Changes
* **Fixed** : Typos, uniformization and corrections to the medical algorithm.

## [1.34.3] - 2018-08-31
### Changes
* **Fixed** : Copyright label order and a few spelling errors were corrected.

## [1.34.2] - 2018-08-31
### Changes
* **Changed** : Uniformization of anti cross-side-request-forgery token usage (x-csrf-token).

## [1.34.1] - 2018-08-27
### Changes
* **Fixed** : Updates a falling auth route unit test.

## [1.34.0] - 2018-08-27
### Changes
* **Changed** : Email validation at login and registration is now more permissive and no longer case sensitive.

## [1.33.0] - 2018-08-24
### Changes
* **Changed** : The dashboard page now supports multitenancy.

## [1.32.0] - 2018-08-23
### Changes
* **Changed** : There is now only one option to print the confirmation ticket for a RDV, as medical advice will not be included anymore.

## [1.31.4] - 2018-08-21
### Changes
* **Fixed** : Four end-to-end test cases based on an invalid complaint ID.

## [1.31.3] - 2018-08-21
### Changes
* **Fixed** : Modified tests related to requesting an invalid complaintId in the specific pathology page.
* **Fixed** : Modified error handling behavior for a more standardized approach.

## [1.31.2] - 2018-08-21
### Changes
* **Added** : French Locale to passReset.jade
* **Modified** : the bootbox buttons text in userController.js for suspend and delete user
* **Fixed** : Various last minute text changes / grammar fixes

## [1.31.1] - 2018-08-21
### Changes
* **Changed** : Proper identification label is now used in the registration form.

## [1.31.0] - 2018-08-20
### Changes
* **Changed** : Soft delete for rendez-vous

## [1.30.0] - 2018-08-20
### Changes
* **Changed** : Standardize date format and comply with ISO standards.
* **Changed** : Api calls than containts dates are converted to ISO String.

## [1.29.0] - 2018-08-17
### Changes
* **Changed** : New version of the logo and design tweaks on external pages.

## [1.28.1] - 2018-08-16
### Changes
* **Fixed** : Unit tests for route register, fixed _checkPlace callback

## [1.28.0] - 2018-08-13
### Changes
* **Changed** : The new product logo and favicon are now replacing the old ones.

## [1.27.0] - 2018-08-13
### Changes
* **Added** : Adapt sectors nav bar tab in schedules for multi-tenancy.

## [1.26.1] - 2018-08-10
### Changes
* **Fixed** : Remove obsolete code in userManagement page causing error.

## [1.26.0] - 2018-08-10
### Changes
* **Added** : Navigation Bar middleware for multitenancy.

## [1.25.0] - 2018-08-09
### Changes
* **Added** : It is now possible to indicate a warning message at the top of the application via environment variables.

## [1.24.2] - 2018-08-09
### Changes
* **Fixed** : For api calls in placeController, use moment toISOString() for dateTime conversion.

## [1.24.1] - 2018-08-09
### Changes
* **Changed** : Optimisation of placeManager api functions that build places hierarchies.

## [1.24.0] - 2018-08-09
### Changes
* **Added** : Multitenancy for advanced statistics

## [1.23.0] - 2018-08-09
### Changes
* **Added** : Multitenancy for place management
* **Added** : Validation for placeManager api, check if place is under current user authority, check if place still active

## [1.22.0] - 2018-08-07
### Changes
* **Changed** : The search RDV page is no longer based on static content and now loads clinic names dynamically.
* **Added** : You can now see a deleted RDV event details in the search results.

## [1.21.0] - 2018-08-06
### Changes
* **Changed** : Multitenancy for user management.

## [1.20.0] - 2018-08-03
### Changes
* **Changed** : Corrections to medical algorithm.

## [1.19.0] - 2018-08-02
### Changes
* **Added** : A new task in the Bitbucket pipelines allows to automatically run unit tests before a deploy.

## [1.18.0] - 2018-08-02
### Changes
* **Added** : Unit tests for registration and password requests routes.

## [1.17.2] - 2018-07-31
### Changes
* **Fixed** : A request for an invalid pathology will now properly redirects to the general error page.

## [1.17.1] - 2018-07-31
### Changes
* **Fixed** : Modify required role for route scheduleByClinic/:id.

## [1.17.0] - 2018-07-30
### Changes
* **Changed** : Modification to medical algorithm (Dr Messier).

## [1.16.1] - 2018-07-24
### Changes
* **Changed** : Modified the CSS class on the object to make the black box reappear.

## [1.16.0] - 2018-07-23
### Changes
* **added** : Unit tests for Authorization middleware.

## [1.15.0] - 2018-07-20
### Changes
* **Added** : Unit tests for algorithm (general, category, specific, export).
* **Added** : Test coverage tool NYC (Istanbul).

## [1.14.0] - 2018-07-20
### Changes
* **Added** : Created a new route (/healthcheck) which returns 200 when accessed.

## [1.13.1] - 2018-07-17
### Changes
* **Changed** : Correction in requestDate calculation for clinic schedule.

## [1.13.0] - 2018-07-16
### Changes
* **Changed** : Removed static items from confirm rendez-vous page, établissement logo and clinics info loaded from database to have a fully dynamic page.

## [1.12.0] - 2018-07-16
### Changes
* **Changed** : Removed static items from confirm rendez-vous page, établissement logo and clinics info loaded from database to have a fully dynamic page.

## [1.11.0] - 2018-07-13
### Changes
* **Changed** : Adjust pathologies pages for new medical algorithm.
* **Changed** : Adjust medical algorithm creation script.

## [1.10.0] - 2018-07-13
### Changes
* **Added** : E2E tests for the basic application calls, authentication and medical algorithm process.
* **Added** : Routes unit tests for login and logout.
* **Added** : Test report rendered in html through mocha-simple-html-reporter.

## [1.9.0] - 2018-07-13
### Changes
* **Changed** : Use new endpoint for schedule in place management page, manage schedule with new time slot payload.

## [1.8.0] - 2018-07-11
### Changes
* **Changed** : Removed static items from scheduleReadOnly page, installations and clinics loaded from database to have a fully dynamic page.

## [1.7.0] - 2018-07-06
### Changes
* **Changed** : Clinic distances, travel times and maps displayed in the “global schedule” page are now fully dynamic (toward multi-tenancy).
* **Added** : `full-icu` node module to gain access to proper number formatting for `fr-CA` locale in _Node.js_ back-end.

## [1.6.2] - 2018-07-06
### Changes
* **Changed** : Improve error logging of role checking middleware.

## [1.6.1] - 2018-07-04
### Changes
* **Changed** : Added moment librarie to scripts.

## [1.6.0] - 2018-07-04
### Changes
* **Changed** : Removed static items from infirmière triage's schedule page, installations and clinics loaded from database to have a fully dynamic page.

## [1.5.0] - 2018-06-04
### Changes
* **Changed** : Migrate gestionnaire to new role (gestionnaire d'établissment, d'installation or de clinique) according to user lieuPratique.
* **Changed** : Users management according to new role, loading of data in respect of hierarchie of places, validation at activation phase.

## [1.4.0] - 2018-06-04
### Changes
* **Added** : Added new roles for manager : gestionnaire d'établissement, gestionnaire d'installation et gestionnaire de clinique.
* **Removed** : Removed old role for manager : gestionnaire
* **Changed** : Adjust authorization and navigation according to new roles.

## [1.3.0] - 2018-06-04
### Changes
* **Added** : It is now possible to deactivate places from the system with a property.
* **Changed** : It is no longer possible to register, login or access anything in the application for a user that is linked to a deactivated place.
* **Changed** : If a place from a sector in the schedule is deactivated, all the RDVs will be closed.
* **Changed** : Deactivated places are no longer accessible in the place management page.


## [1.2.0] - 2018-05-30
### Changes
* **Added** : property `registrable` to _Places_ (see `Add registrable to places` db migration). It is `false` by default for _establishments_ (_CI(U)SSS_) and `true` for everthing else.
* **Changed** : only _registrable_ places are displayed in the "Lieu de pratique" dropdown of the "Register" form.
* **Changed** : Selected "Lieu de pratique" is validated to be _registrable_ when processing a "Register" form.

## [1.1.0] - 2018-05-28
### Changes
* **Changed** : Spelling corrections to the application and the medical algorithm.

## [1.0.0] - 2018-05-23
### Changes
* **Changed** : The old statistics module is now called legacy statistics, and the newer searchable stats became the main statistics module (called Advanced statistics).
* **Changed** : The timeout to validate "punctual closures" in the next 48 hours in the place management page is now reduced from 30 to 5 seconds, as an additional validation mechanism is now present to avoid taking RDVs during the operation.
* **Removed** : Clinic 02 (Salaberry) and 10 (Gouin) are no longer accessible in the place management or schedule pages.
* **Removed** : Legacy statistics and pathology management modules are no longer accessible to end users (admin only).
* **Removed** : Some unused settings icons over the management tables are no longer visible.
* **Fixed** : The breadcrumb, when present, no longer display the first part as an empty link.

## [0.15.0] - 2018-05-18
### Changes
* **Added** : A new place hierarchy (parent and children relationships) is now available.
* **Added** : A new placeType, `CIUSSS`, and the corresponding place as been added.

## [0.14.0] - 2018-05-14
### Changes
* **Added** : A captcha is now present in the user registration page to prevent mass registration by bots.

## [0.13.0] - 2018-05-14
### Changes
* **Added** : A new secure route makes it possible for administrators to export the medical algorithm in an editable format (.docx). This route is disabled for demo and production environments.

## [0.12.0] - 2018-05-14
### Changes
* **Removed** : It is no longer possible to register using the old hscm code.
* **Changed** : Some field validations in the login and registration page are now more accurate (ex: enforce an email format as identifier).
* **Added** : Email format is now enforced in the database User schema.

## [0.11.3] - 2018-05-14
### Changes
* **Fixed** : Quite a few orthographic and syntax errors were fixed throughout the application. This is a first partial pass for french corrections.

## [0.11.2] - 2018-05-11
### Changes
* **Fixed** : Copyright information in the footer is now more accurate.

## [0.11.1] - 2018-05-10
### Changes
* **Removed** : An unused and exposed `/users` route was removed.
* **Security** : Cookies are now flagged as `secure`, which ensure that they are included only via an HTTPS connection.
* **Security** : HTTP request headers now contain additionnal limitations, avoiding DNS prefetching, clickjacking, MIME type sniffing, server type informations (Express), as well as other small protections.

## [0.11.0] - 2018-05-10
### Changes
* **Removed** : The footer content and structure was updated according to the new product details and description.

## [0.10.0] - 2018-05-10
### Changes
* **Changed** : Password recovery email content was updated and is now based on a seperate, easy-to-use template.

## [0.9.0] - 2018-05-04
### Changes
* **Changed** : Updated the Metronic library version to `v4.7.5`. Many minor UI changes were introduced by this update.
* **Changed** : The view rendering (jade) template structure is now more reusable and properly split into seperate blocks. The CSS and JS dependency injection was also adjusted according to library path changes.
* **Added** : Some older libraries into a seperate folder, easing future Metronic updates while maintaining current functionnality support.
* **Removed** : A few external plugins used by Metronic that were unused and heavy were excluded from the update.
* **Removed** : Various Metronic and demo scripts are no longer in our pages.
* **Removed** : Old unused `index` route is no longer accessible.
* **Security** : 2 XSS vulnerability were fixed in Metronic.js by updating, regarding the `location.hash` function.

## [0.8.0] - 2018-05-04
### Changes
* **Added** : Introduced the test framework `Mocha` and a few unit tests.

## [0.7.0] - 2018-05-04
### Changes
* **Added** : A script is now available to inject demo data (users and random RDVs) on demand, in order to prepare for a planned client demonstration.

## [0.6.0] - 2018-05-01
### Changes
* **Added** : Icons for the following pathologies: "Abcès cutané", "Phlyctène", "Allergies saisonnières", "Symptôme de rhume".

## [0.5.0] - 2018-05-01
### Changes
* **Added** : The available places in the registration page are now grouped in categories (Hospitals and Clinics).
* **Changed** : The list of available places in the registration page is now based on database data.

## [0.4.2] - 2018-04-27
### Changes
* **Fixed** : It is no longer possible to concurrently take 2 rdv at the same time for the same clinic

## [0.4.1] - 2018-04-26
### Changes
* **Fixed** : The link on the application logo now properly redirects to a valid page according to the user role.

## [0.4.0] - 2018-04-26
### Changes
* **Added** : A script to inject the medical algorithm into the database is now available. This will allow a valid update of the algorithm in any environment.

## [0.3.1] - 2018-04-25
### Changes
* **Fixed** : An error message is now properly displayed when a logging attempt is done with a non-email identifier.

---

**THE SECTIONS BELLOW ARE A WORK IN PROGRESS. THE PROCESS TO USE THEM WILL BE CLARIFIED LATER.**

---

## Release candidate _(Staging)_

## **0.14.0** - 2018-05-16
_Planned to be released in production on 2018-05-17_
### Changes
* (X.Y.Z) Example 1
* (X.Y.Z) Example 2
* (X.Y.Z) Example 3

---

## Released

## 0.3.0 - 2018-04-11
### Changes
* (0.3.0) Added HTTPS routing.
* (0.2.0) Added new logging with Winston.
* (0.1.0) First version of the code with new documentation (known as TC v2.36).

---
_-links-_

[0.15.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/2cf8235ff2671486c64cc2a7ad4013a9078fb0b6
[0.14.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/d3c341d852a7848d133839403b7d915f2d887ace
[0.13.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/4ec92487a0672580fa27cdceea6fa9911dc621e0
[0.12.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/3b0f4c642a6f7dde13bf2fffb6cb7c0e1c0b666a
[0.11.3]:https://bitbucket.org/cloud-logibec/reorientation/commits/48c9f67654f37b9e2de749beae32ff09b5a6e29b
[0.11.2]:https://bitbucket.org/cloud-logibec/reorientation/commits/aa2671a7d1f5e13610a7711407bb15e795b1db7e
[0.11.1]:https://bitbucket.org/cloud-logibec/reorientation/commits/b53a4b6a7096fe3de85d3b49a424123d7cd7dec5
[0.11.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/23826749319e0b6d612cb150d7f994790ab1e0be
[0.10.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/0a12991195817c294afa0c37c605d5d6d7211ef6
[0.9.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/4b7c22d1632dfe89db93b72aa96f596bd2cfcc89
[0.8.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/284596d3f154de28fdca7fa36e6885b2d02349b5
[0.7.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/caf9cb0ddd4734041e80a0087fde4adb29659111
[0.6.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/3a2e04f091d8a16481b7ad4977ef62bdb544e27a
[0.5.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/fd82cd68beb940dc9a71ccb745783d1a47882ccd
[0.4.2]:https://bitbucket.org/cloud-logibec/reorientation/commits/4d4ce9a018ae20e91b5ae20c195b29c86eef3af6
[0.4.1]:https://bitbucket.org/cloud-logibec/reorientation/commits/702add3231135895f4d92d2226180b33bce4ca25
[0.4.0]:https://bitbucket.org/cloud-logibec/reorientation/commits/e776616b2164899167b775da3c9425b87a514eb3
[0.3.1]:https://bitbucket.org/cloud-logibec/reorientation/commits/f18783c8d92885ada1c68730417f9f987ac88ab8
