# Logibec Reorientation - Changelog

This file will keep track of changes within the application. It is based on the version number of the application, which can be found in `package.json` as well as in the bottom of the footer on any page of the application.

The changes are ordered by most recent to oldest.

_The version number is based on [Semantic Versioning Specification (SemVer)](https://semver.org/)._

_Changelog format is inspired by [KeepAChangelog](https://keepachangelog.com/en/1.0.0/)._

*Structure last modified on: 2018-05-22*

---

## Released changes

## [2.337.3] - 2021-10-28
### Changes
* **Security** : Fixed the version of the ua-parser-js package to 0.7.28 due to a security issue in the 0.7.29 version.

## [2.337.2] - 2021-10-27
### Changes
* **Fixed** : Displayed clinics in the hospitals' associated sectors when pandemic mode is activated.

## [2.337.1] - 2021-10-26
### Changes
* **Added** : New data set for QA-EU.

## [2.337.0] - 2021-10-25
### Changes
* **Changed** : Replace rdv manager "getSchduleBySector" by schedule manager "getSchduleByClinics" in various pages.

## [2.336.0] - 2021-10-25
### Changes
* **Changed** : Replace rdv manager "getSchduleByClinics" by schedule manager "getSchduleByClinics" in various pages.

## [2.335.0] - 2021-10-22
### Changes
* **Changed** : Refactor schedule manager «getSchduleByClinics», remove duplicated code, move code to function for lisibility, etc...

## [2.334.1] - 2021-10-22
### Changes
* **Fixed** : Replace npm package "jszip" by "pizzip" for security reason, adjust "docxtemplater" to support "pizzip".

## [2.334.0] - 2021-10-22
### Changes
* **Changed** : Render punctual closures in schedule place management, even on the closed timeslot.

## [2.333.0] - 2021-10-21
### Changes
* **Added** : Add api endPoint validation to take appointments, check if clinic is a member of hospital’s sectors.

## [2.332.0] - 2021-10-20
### Changes
* **Added** : New amendment (redirections per service offering) for the schedule modifications stats type.

## [2.331.1] - 2021-10-20
### Changes
* **Fixed** : In the getScheduleByClinics call, place ids are now sorted by their number value and not their string value.

## [2.331.0] - 2021-10-20
### Changes
* **Added** : FE and BE password validations on user registration and forgot password process.

## [2.330.0] - 2021-10-18
### Changes
* **Added** : Add reCAPTCHA to login and password reset page.
* **Changed** : Use reCAPTCHA "invisible" instead of reCAPTCHA "checkbox".

## [2.329.1] - 2021-10-14
### Changes
* **Added** : Some backend validations to ensure covid cases are sent to clinics supporting it.

## [2.329.0] - 2021-10-13
### Changes
* **Changed** : The user session duration to 4h (previously 8h).
* **Changed** : The user session duration is now in the env var.

## [2.328.0] - 2021-10-13
### Changes
* **Added** : Marker clusterer in the Maps schedule page.

## [2.327.1] - 2021-10-06
### Changes
* **Fixed** : Authorized roles for the search appointment by ID route.

## [2.327.0] - 2021-10-04
### Changes
* **Added** : Appointment' status warning modal at the end of a clinics' day.

## [2.326.0] - 2021-10-04
### Changes
* **Added** : New user application role (Statistics viewing profile)

## [2.325.0] - 2021-10-04
### Changes
* **Added** : Added date picker in Clinic’s schedule for navigation to previous days.

## [2.324.0] - 2021-10-04
### Changes
* **Changed** : The COVID configuration for the clinics is now only enable when the REOR pandemic mode is on.
* **Changed** : The COVID sectors in the sector configuration of an hospital are now only visible when the REOR pandemic mode is on.
* **Changed** : A universal exclusion criteria’s description is now only visible when the REOR pandemic mode is on.
* **Removed** : The exclusion block 8 when retrieving all the exclusion blocks for its clinic’s configuration.

## [2.323.6] - 2021-09-30
### Changes
* **Fixed** : Missing condition in schedule drop-down since sort order change.

## [2.323.5] - 2021-09-29
### Changes
* **Fixed** : Missing infinite sign in schedule drop-down since sort order change.

## [2.323.4] - 2021-09-29
### Changes
* **Changed** : The white space property in the schedule tables' header.

## [2.323.3] - 2021-09-28
### Changes
* **Fixed** : When taking an appointment using map,on Clinic search: add a marker to map, case of no appointment available.

## [2.323.2] - 2021-09-24
### Changes
* **Fixed** : Base schedule list, have the working copy display first.

## [2.323.1] - 2021-09-24
### Changes
* **Fixed** : Fixed preview date calculation for getScheduleByClinics API call.

## [2.323.0] - 2021-09-24
### Changes
* **Added** : Button to compute a path, the distance and the time to Clinics' in map page.

## [2.322.0] - 2021-09-24
### Changes
* **Changed** : Remove markers with no availability from map.
* **Added** : Panel to toggle masked clinics on map.

## [2.321.0] - 2021-09-22
### Changes
* **Added** : Logging on backend of user’s browser during login.
* **Added** : Alerts on schedule and scheduleReadOnly pages when user is using IE.

## [2.320.3] - 2021-09-21
### Changes
* **Fixed** : PP creation from the FE.

## [2.320.2] - 2021-09-21
### Changes
* **Fixed** : Missing EU label in the maps page.

## [2.320.1] - 2021-09-21
### Changes
* **Added** : Warning message when the postal code is invalid in the Maps page.
* **Changed** : The toaster notification message when no results are found from a postal code search in the Maps page.

## [2.320.0] - 2021-09-21
### Changes
* **Changed** : migrate-mongo package version.
* **Fixed** : Calls to db.collection.find since it now returns a cursor and not a promis anymore.

## [2.319.3] - 2021-09-13
### Changes
* **Changed** : A condition to prevent users with gestInstallation and gestClinic accounts to access the getDowngradableHospitals when changing status of other users.

## [2.319.2] - 2021-09-13
### Changes
* **Changed** : Displaying all the clinics (and their sisters) in the search by clinic’s name widget when taking an appointment via the Map.

## [2.319.1] - 2021-09-08
### Changes
* **Fixed** : Missed label adjustment about the additional information feature + moved the label in an appropriate file.

## [2.319.0] - 2021-09-08
### Changes
* **Added** : A new control to indicate if a clinic has a personalized specification.
* **Added** : A new property in the place model.

## [2.318.0] - 2021-09-08
### Changes
* **Added** : Quick appointments button panel when taking an appointment via the map.

## [2.317.0] - 2021-09-08
### Changes
* **Added** : Have clinics' markers display color code based on timeslots availability in the map when taking an appointment via the map.

## [2.316.0] - 2021-09-08
### Changes
* **Added** : Schedule view for selected clinic in the map when taking an appointment via the map.

## [2.315.0] - 2021-09-08
### Changes
* **Added** : Two schedule modes (partners professionals and external systems).
* **Removed** : External systems button in the schedule global view.

## [2.314.0] - 2021-09-08
### Changes
* **Added** : Control with mask and regex validation to enter postal code when taking an appointment via the map.
* **Added** : Feature to pan to the region of the postal code on the map if it is valid when taking an appointment via the map.

## [2.313.0] - 2021-09-08
### Changes
* **Added** : New Typeahead control with fuzzy search support to enter the clinics' names.
* **Added** : Smooth animations for when the map pans to a specific clinic’s marker.

## [2.312.0] - 2021-09-08
### Changes
* **Added** : Introduced a map as a new mode in the schedule appointment page.

## [2.311.1] - 2021-09-08
### Changes
* **Fixed** : Import path in one of the DB migrations' file.

## [2.311.0] - 2021-09-08
### Changes
* **Added** : New location property in place and doctor schema.
* **Added** : Migration to set location property in place.
* **Changed** : Address X-Editable widget sets the location property on update.

## [2.310.3] - 2021-09-07
### Changes
* **Fixed** : Missing English label for the warning modal confirmation message in the confirm RDV page.

## [2.310.2] - 2021-09-03
### Changes
* **Fixed** : Missing labels in create place management page.

## [2.310.1] - 2021-09-03
### Changes
* **Fixed** : Missing error message in the UI when setting a new password that is invalid.

## [2.310.0] - 2021-09-03
### Changes
* **Removed** : COVID stats in the dashboard page.

## [2.309.0] - 2021-09-02
### Changes
* **Added** : Warning modal when the print confirmation button is clicked more than once.
* **Removed** : The current location widget in the user dropdown is not available to admin anymore.

## [2.308.0] - 2021-09-01
### Changes
* **Added** : The possibility to activate/deactivate complaints inside an exclusion bloc in the clinics configuration for the Gestionnaire Etablissement and Installation.

## [2.307.1] - 2021-09-01
### Changes
* **Fixed** : Error handling when registering a duplicate user.

## [2.307.0] - 2021-09-01
### Changes
* **Changed** : Appointment’s statuses changed to support phone’s appointments.

## [2.306.1] - 2021-09-01
### Changes
* **Fixed** : Fixed case of entering addresses in a region not defined.

## [2.306.0] - 2021-09-01
### Changes
* **Added** : The user can now change its current location directly from the user dropdown.

## [2.305.0] - 2021-08-31
### Changes
* **Added** : Tweaks and improvements to the appointment search page.

## [2.304.0] - 2021-08-31
### Changes
* **Fixed** : Refresh schedule in the current sector when taking appointment raises an error.

## [2.303.3] - 2021-08-30
### Changes
* **Removed** : The PP from the appointment list when asking for external systems in the advanced statistics.

## [2.303.2] - 2021-08-27
### Changes
* **Fixed** : Changed array find function to filter in the advanced stats module for IE compatibility.

## [2.303.1] - 2021-08-26
### Changes
* **Fixed** : Trailing commas for IE compatibility.

## [2.303.0] - 2021-08-25
### Changes
* **Added** : Fix to the widgets in the DataTables elements used on the stats page.

## [2.302.0] - 2021-08-25
### Changes
* **Added** : Professional partner stats in the dashboard.
* **Fixed** : The count of redirections via external systems in the dashboard and in the redirection' stats doesn’t include the professional partners.
* **Changed** : The label of the external system in the appointment’s destination of the complaints and users' stats so it includes the professional partners.

## [2.301.0] - 2021-08-25
### Changes
* **Added** : Partner health professional statistics in the advanced statistics page.

## [2.300.0] - 2021-08-25
### Changes
* **Changed** : Refactored the advanced statstics' detailed table building process in the FE.

## [2.299.2] - 2021-08-24
### Changes
* **Fixed** : Translated complaint name in the take appointment modal.
* **Fixed** : Issue where we couldn’t save a new professional partner.

## [2.299.1] - 2021-08-24
### Changes
* **Fixed** : For timeslot with an appointment, display timeslot modification in base schedule.

## [2.299.0] - 2021-08-23
### Changes
* **Added** : Database script for Laurentide’s personalized instruction messages.

## [2.298.3] - 2021-08-20
### Changes
* **Changed** : Github link for the combat-cli package dependency.

## [2.298.2] - 2021-08-18
### Changes
* **Fixed** : Regeneration of package-lock.json to allow proper npm dependency install without secret key.

## [2.298.1] - 2021-08-12
### Changes
* **Fixed** : Winston log directory.

## [2.298.0] - 2021-08-12
### Changes
* **Added** : Added logging in master cluster when clustering.
* **Changed** : Move HTTP logger middleware to a separate file.

## [2.297.0] - 2021-08-12
### Changes
* **Removed** : Remove unused libraries in public folder.
* **Changed** : Move login.css to assets/global folder.

## [2.296.0] - 2021-08-12
### Changes
* **Security** : Updated nodemailer and new relic package versions according to npm audit.
* **Deprecated** : Mongodb options has been removed as they were deprecated.
* **Fixed** : Changed "phlyctène" to "Ampoule" for fr-fr language.
* **Fixed** : Ensure that placeholders in the professionnal partners are always visible.
* **Changed** : Set default amount of users to 50 in the table.
* **Fixed** : The 403 errors are now properly handled in order to display message in error toast.
* **Fixed** : Removed association with .map files to stop warning messages in the console.
* **Changed** : Default sort in profesionnal partners are now set on their name.
* **Changed** : Default sort in places are now set on descending type then their name.
* **Changed** : Changed inactive profesionnal partners logo to a ban icon, similar to users.
* **Changed** : Minor UI improvements for appointment search.
* **Changed** : In the sectors configuration, there is now a new drag and drop icon that doesn't overlap clinic name.
* **Changed** : Updated french terms for long name (description) and short names throughout the application for sectors and clinics.
* **Changed** : The clinic schedule view navigation menu for admin is now with a 3 column megamenu setup.
* **Changed** : In the user profile, the cancel button is now disabled until you make any changes.

## [2.295.2] - 2021-08-12
### Changes
* **Fixed** : Broken unit tests.

## [2.295.1] - 2021-08-12
### Changes
* **Changed** : The error message in the fields validation of the reset day schedule route.

## [2.295.0] - 2021-08-12
### Changes
* **Changed** : When searching for an inexistant patient ID, the call returns a 204 instead of returning an error.

## [2.294.0] - 2021-08-11
### Changes
* **Changed** : Added validation in case of punctual openings removal for multiple slots.

## [2.293.3] - 2021-08-11
### Changes
* **Fixed** : Approuve button state in the config base schedule page.

## [2.293.2] - 2021-08-05
### Changes
* **Changed** : In the preview page, the number of normally opened slots for a day now considers multiple slots.

## [2.293.1] - 2021-08-05
### Changes
**Fixed** :  Missing properties like punctuals in place no longer crash the BE on taking a RDV
**Fixed** :  Added missing property to data generator for future use.

## [2.293.0] - 2021-08-05
### Changes
* **Changed** : New colors of the wrench indicators to distinguish punctual types in the daily interactive preview.

## [2.292.3] - 2021-08-04
### Changes
* **Fixed** : Correction to instance detection modal, condition to display and URL redirection.

## [2.292.2] - 2021-08-04
### Changes
* **Fixed** : Ensured multipleSlots is in plannedHours object when asking for the plannedHours.

## [2.292.1] - 2021-08-04
### Changes
* **Fixed** : Now able to delete a schedule modification that is on another page then the first one in the table.

## [2.292.0] - 2021-08-03
### Changes
* **Changed** : Service offerings statistics now handle multiple time slots.

## [2.291.0] - 2021-07-28
### Changes
* **Changed** : The blocked hours are now retrieved via a click on a search button in the clinic schedule visualization page.

## [2.290.0] - 2021-07-28
### Changes
* **Added** : List of base schedule modifications in the approve modal.

## [2.289.2] - 2021-07-28
### Changes
* **Fixed** : The fuse search in the transfer user modal by initializing the fuse with data.

## [2.289.1] - 2021-07-28
### Changes
* **Fixed** : Downgrading a GestionnaireEtablissement that has not the new location in it’s multipleLocations doesn’t crash anymore.

## [2.289.0] - 2021-07-27
### Changes
* **Changed** : The look of the user's deactivation modal was updated.

## [2.288.1] - 2021-07-27
### Changes
* **Fixed** : Hiding the sector configuration panel when the hospital has no sectors.
* **Fixed** : State of the Save button after a click on the cancel button.

## [2.288.0] - 2021-07-27
### Changes
* **Added** : Popover containing information about an appoinment when the agent clinic hovers their mouse over it for a specified amount of time.

## [2.287.4] - 2021-07-27
### Changes
* **Fixed** : When no role is selected in the activation modal, the activate button is disabled.

## [2.287.3] - 2021-07-20
### Changes
* **Fixed** : Incompatibility with Internet Explorer when clearing clipboard.

## [2.287.2] - 2021-07-20
### Changes
* **Fixed** : Fix institutions table resize in institutions management page.

## [2.287.1] - 2021-07-15
### Changes
* **Fixed** : Clear clipboard for external system appointment and access to confirm page from page view only.

## [2.287.0] - 2021-07-13
### Changes
* **Changed** : Display "Covid-19 accepted" tag for covid track or SAG complaints only.

## [2.286.0] - 2021-07-13
### Changes
* **Changed** : Clear clipboard before a new appointment, clinic or P.P.

## [2.285.0] - 2021-07-13
### Changes
* **Added** : A gestionnaire etablissement can now be downgraded to other installation roles.

## [2.284.0] - 2021-07-13
### Changes
* **Changed** : The widget for the configuration of the appointment type of a clinic in the configuration page.

## [2.283.0] - 2021-07-13
### Changes
* **Added** : Support to update existing sectors information from the frontend.

## [2.282.5] - 2021-07-13
### Changes
* **Changed** : Need help link in the maintenance page.

## [2.282.4] - 2021-07-12
### Changes
* **Fixed** : Localized label for the Close this day button in the interactive daily preview page.

## [2.282.3] - 2021-07-07
### Changes
* **Fixed** : Added more values to the limits in the clinics' base schedule configuration since the multiple slots are possible.

## [2.282.2] - 2021-07-07
### Changes
* **Fixed** : Conditions adjusted for multiple time slots schedule configuration.

## [2.282.1] - 2021-07-05
### Changes
* **Fixed** : Plus and minus icons rendering position in the place base schedule configuration section.

## [2.282.0] - 2021-06-23
### Changes
* **Changed** : Multi-segments time slot configuration in the clinic’s base schedule configuration page.

## [2.281.6] - 2021-06-23
### Changes
* **Fixed** : Computing available and soft locked slots for available slots badge display.

## [2.281.5] - 2021-06-23
### Changes
* **Changed** : Tooltips no longer stick to table cell in schedule after the auto-refresh,

## [2.281.4] - 2021-06-18
### Changes
* **Fixed** : Punctual closures problem on a day converted to holiday. 

## [2.281.3] - 2021-06-16
### Changes
* **Fixed** : Enabled the appointment deletion for the schedules (by sector).

## [2.281.2] - 2021-06-15
### Changes
* **Fixed** : Force redraw for only first 6 sectors or less in schedule.

## [2.281.1] - 2021-06-15
### Changes
* **Fixed** : Correction for compatibility with Internet Explorer.

## [2.281.0] - 2021-06-14
### Changes
* **Changed** : Improve table rendering for schedule and scheduleReadOnly pages.
* **Changed** : Have scheduleBySectors api call «main event loop» friendly.
* **Changed** : Have scheduleByClinics api call «main event loop» friendly.
* **Fixed** : Default admin region when user region not in the list.

## [2.280.0] - 2021-06-09
### Changes
* **Changed** : Reworked the Base Schedule controller.

## [2.279.0] - 2021-06-08
### Changes
* **Added** : Multislots handling in the daily interactive preview for clinics.

## [2.278.0] - 2021-06-08
### Changes
* **Added** : The count of opened slots for each sector in the schedule and schedule read-only pages.

## [2.277.0] - 2021-06-08
### Changes
* **Added** : Multiple timeslots display in the global, clinic and readonly schedules.

## [2.276.0] - 2021-06-08
### Changes
* **Added** : Indicators in the simplified view.

## [2.275.0] - 2021-06-08
### Changes
* **Added** : Display mode, toggle between simplified and extended, in the schedule pages.

## [2.274.0] - 2021-06-08
### Changes
* **Changed** : Base schedule configuration, rework the schedule comparaison.

## [2.273.0] - 2021-06-08
### Changes
* **Changed** : The template is now using full width on wider screens.

## [2.272.0] - 2021-06-08
### Changes
* **Added**: Pagination and search box in the institution page.
* **Changed**: The text of the Excel buttons in the doctors and the stats pages.

## [2.271.0] - 2021-06-08
### Changes
* **Added** : Feature to hide some legend statuses for clinics.

## [2.270.0] - 2021-06-07
### Changes
* **Added** : Implemented a cache for the IP location service.

## [2.269.3] - 2021-06-04
### Changes
* **Fixed** : In doctor management, fixe rendering for active column.

## [2.269.2] - 2021-06-02
### Changes
* **Fixed** : Correction to cancel, save record callback, open panel function call.

## [2.269.1] - 2021-06-01
### Changes
* **Fixed** : Problem with patient limit calculation for 24h schedule clinic.

## [2.269.0] - 2021-05-31
### Changes
* **Added** : Added create professional partner button on the partner management page.

## [2.268.0] - 2021-05-31
### Changes
* **Added** : Added address and phone info in dropdown when searching for doctor in P.P. appointment page.
* **Added** : Added fuzzy search when no exact result found for doctor in P.P. appointment page.

## [2.267.0] - 2021-05-31
### Changes
* **Added** : Added maintenance page.

## [2.266.0] - 2021-05-31
### Changes
* **Added** : The number of planned opened slots for a clinic in the service offering statistics so it can be compared.

## [2.265.0] - 2021-05-31
### Changes
* **Changed** : Refactored the Schedule Modifications stats to reduce the number of call to the BE to 1.

## [2.264.0] - 2021-05-31
### Changes
* **Changed** : Improved the overall performance of the Service Offering computation.

## [2.263.8] - 2021-05-26
### Changes
* **Fixed** : Appointment deletion based on the appointment’s ownership.
* **Fixed** : Phone appointment icon when the user can’t delete an appointment.

## [2.263.7] - 2021-05-26
### Changes
* **Fixed** : Timeslot calculation in schedule and schedule readOnly, first timeslot of the day.
* **Fixed** : Return to basic schedule button position correction.


## [2.263.6] - 2021-05-25
### Changes
* **Removed** : Icon for sorting in the Schedule List in the Clinic configuration page.
* **Fixed** : XSS problems for place’s description in the registration page.

## [2.263.5] - 2021-05-19
### Changes
* **Fixed** : Holiday, hours calculation for API calls.
* **Fixed** : Default 24h display for schedule preview in place management.

## [2.263.4] - 2021-05-19
### Changes
* **Removed** : Pulsate on display mode change.
* **Fixed** : Reset button date BE validation.

## [2.263.3] - 2021-05-18
### Changes
* **Fixed** : Default schedule for a new clinic, have all timeslots closed.

## [2.263.2] - 2021-05-18
### Changes
* **Fixed** : Now reseting the value of the appointment’s type when doing a new appointment search.

## [2.263.1] - 2021-05-17
### Changes
* **Fixed** : Wrong option (0) for the patient limit configuration in the basic clinic’s configuration page.

## [2.263.0] - 2021-05-14
### Changes
* **Added** : Script for new CHI Redon-Carentoir.

## [2.262.1] - 2021-05-13
### Changes
* **Fixed** : Missing tooltip message in clinic creation page.

## [2.262.0] - 2021-05-07
### Changes
* **Added** : Script for personalized RDV instructions, Montérégie-Centre.

## [2.261.0] - 2021-05-06
### Changes
* **Added** : Support for adding regions to clinics if the instance allows it.

## [2.260.1] - 2021-05-06
### Changes
* **Fixed** : An issue where clicking on one of the quick filters would not update the datepicker values.

## [2.260.0] - 2021-05-06
### Changes
* **Added** : 24h schedule display support in the preview page of a clinic.

## [2.259.0] - 2021-05-06
### Changes
* **Added** : A new control to pick between a traditional (07-21) schedule display or a full 24 hour display in the base schedule configuration page of a clinic.

## [2.258.0] - 2021-05-06
### Changes
* **Added** : 24h support for schedule.
* **Added** : Multi-time slots support for schedule.

## [2.257.0] - 2021-05-05
### Changes
* **Changed** : Have schedules displayed in reverse order in base schedule configuration.

## [2.256.2] - 2021-04-28
### Changes
* **Fixed** : Message panel in schedule pages when no clinics is defined.

## [2.256.1] - 2021-04-28
### Changes
* **Added** : Browser tab title for authentication page and select place page.

## [2.256.0] - 2021-04-27
### Changes
* **Added** : Test environment for Redon.

## [2.255.0] - 2021-04-27
### Changes
* **Changed** : Improve test data generator.

## [2.254.2] - 2021-04-27
### Changes
* **Fixed** : Sorting icons in the datatables.

## [2.254.1] - 2021-04-26
### Changes
* **Fixed** : Filtering non-covid clinics in covid sectors.

## [2.254.0] - 2021-04-26
### Changes
* **Added** : Added: Init config for Ciusss Est-de-l'Île-de-Montréal

## [2.253.9] - 2021-04-26
### Changes
* **Fixed** : Loop end situation when in “Add Clinic” mode and changing the state of the COVID checkbox.

## [2.253.8] - 2021-04-23
### Changes
* **Fixed** : Send confirmation email only when the checkbox is checked in the Activate User module.

## [2.253.7] - 2021-04-23
### Changes
* **Fixed** : Now able to configure an md on the second page of the Partner Health Professional’s table.

## [2.253.6] - 2021-04-23
### Changes
* **Fixed** : compatibility checker package url

## [2.253.5] - 2021-04-23
### Changes
* **Fixed** : Loop end situation when in “Add Clinic” mode and changing the state of the COVID checkbox.

## [2.253.4] - 2021-04-22
### Changes
* **Fixed** : Correction to compat-cli npm package.

## [2.253.3] - 2021-04-20
### Changes
* **Fixed** : Fixed doctor request based on user role.

## [2.253.2] - 2021-04-20
### Changes
* **Fixed** : Undetermined stats on stats page.
* **Fixed** : External appointments taken at midnight having invalid values on rdvConfirm page.

## [2.253.1] - 2021-04-14
### Changes
* **Fixed** : Added options to hpp middleware.

## [2.253.0] - 2021-04-06
### Changes
* **Added** : XSS validation using regular expressions on frontend and backend.
* **Added** : XSS sanitization, NoSQL injection and HTTP parameter pollution prevention middleware on backend.

## [2.252.0] - 2021-04-06
### Changes
* **Added** : New fields on appoinment search result page.

## [2.251.0] - 2021-04-06
### Changes
* **Added** : New date intervals that cover only 1 month by default.
* **Added** : Paging with length menus that start at 25.

## [2.250.0] - 2021-04-06
### Changes
* **Changed** : The way the appointment time is displayed for external appointments.
* **Added** : Support for new appointment types to be displayed in appointments table.

## [2.249.1] - 2021-04-06
### Changes
* **Fixed** :  Removed unused param in places controller.

## [2.249.0] - 2021-04-06
### Changes
* **Changed** : Refactor columns update in doctor management.
* **Fixed** : Fixed sort problem in active column after update.

## [2.248.0] - 2021-04-06
### Changes
* **Changed** : Partner health professional import mechanism.

## [2.247.4] - 2021-03-31
### Changes
* **Fixed** : English label adjustment in the Add Clinic section of an hospital configuration.
* **Fixed** : Librairies import order in the Search Appointment page.

## [2.247.3] - 2021-03-31
### Changes
* **Fixed** : Label fix in the Associated Sectors section of an hospital configuration.

## [2.247.2] - 2021-03-30
### Changes
* **Fixed** : Fixed a problem with language including country code at sector creation.

## [2.247.1] - 2021-03-30
### Changes
* **Fixed** : Edge case when there is no sector for an hospital.
* **Fixed** : Grammar errors in labels.
* **Added** : Missing translations.

## [2.247.0] - 2021-03-25
### Changes
* **Added** : Script to automate the process of adding appointment types to some clincis.

## [2.246.0] - 2021-03-22
### Changes
* **Added** : New administrative regions dropdown at user registration.

## [2.245.0] - 2021-03-22
### Changes
* **Added** : Hospital configuration, add Clinics to a sector section.

## [2.244.0] - 2021-03-19
### Changes
* **Added** : Hospital configuration, add/create new sector to an hospital.

## [2.243.0] - 2021-03-19
### Changes
* **Added** : Hospital configuration, sectors can be reordered.

## [2.242.0] - 2021-03-19
### Changes
* **Added** : Hospital configuration, clinics can be reordered inside a sector.

## [2.241.1] - 2021-03-18
### Changes
* **Fixed** : Typos in labels and covered edge case for external appointments.

## [2.241.0] - 2021-03-17
### Changes
* **Added** : Control to show or hide the button used to add an appointment using an external system based on an hospital’s configuration.

## [2.240.3] - 2021-03-17
### Changes
* **Fixed** : Multiple locations' user, fixes to various labels.

## [2.240.2] - 2021-03-15
### Changes
* **Removed** : Tooltip on the transfer button when user's deleted.
* **Fixed** : Typo in user deletion modal.

## [2.240.1] - 2021-03-12
### Changes
* **Changed** : User deletion condition for multiple locations' user.

## [2.240.0] - 2021-03-11
### Changes
* **Added** : Link to FOSS licenses page.

## [2.239.4] - 2021-03-11
### Changes
* **Fixed** : Correction to date of appointment calculation at server.

## [2.239.3] - 2021-03-11
### Changes
* **Fixed** : Correction to tooltips display at location select.

## [2.239.2] - 2021-03-11
### Changes
* **Fixed** : Correction to tooltips display at base schedule in place management.

## [2.239.1] - 2021-03-08
### Changes
* **Fixed** : Support for Internet Explorer.

## [2.239.0] - 2021-03-05
### Changes
* **Added** : Clipboard button in confirmation page to copy the reference number.

## [2.238.3] - 2021-03-04
### Changes
* **Fixed** : In the _pug_ file of the doctor configuration and the place creation, the variable _userRole_ has been replaced with _user.role_.

## [2.238.2] - 2021-03-02
### Changes
* **Fixed** : Adjusted broken user management after multiple merge conflicts.

## [2.238.1] - 2021-03-01
### Changes
* **Changed** : User injection (injecting only the necessary stuff) in the FE pages.

## [2.238.0] - 2021-03-01
### Changes
* **Added** : Script for new clinics for cisss des Laurentides.

## [2.237.0] - 2021-03-01
### Changes
* **Added** : A manager can make a change location request (transfer) for users.

## [2.236.0] - 2021-03-01
### Changes
* **Added** : Managers can now approve location change request from users.

## [2.235.0] - 2021-03-01
### Changes
* **Added** : A user can make a change location request (transfer-add).

## [2.234.1] - 2021-03-01
### Changes
* **Fixed** : Deactivated user count in the dashboard page.
* **Fixed** : Displayed deactivated users in the user management page.

## [2.234.0] - 2021-03-01
### Changes
* **Added** : Multiple locations for user.

## [2.233.1] - 2021-02-26
### Changes
* **Fixed** : Appointment type labels in the confirmation ticket.

## [2.233.0] - 2021-02-25
### Changes
* **Added** : Two new appointment types (_regularPersonalizedInstructions_ and _phonePersonalizedInstructions_)

## [2.232.0] - 2021-02-24
### Changes
* **Added** : Init. config for CHP du Cotentin.

## [2.231.0] - 2021-02-11
### Changes
* **Added** : Go Back button in the RDV doctor page and in the clinic creation steps page.

## [2.230.1] - 2021-02-11
### Changes
* **Fixed** : Fixed unit tests for API call.

## [2.230.0] - 2021-02-11
### Changes
* **Added** : Display sectors with clinics in hospital configuration page.

## [2.229.0] - 2021-02-11
### Changes
* **Added** : Associated Sectors configuration section, for hospitals, in place management page.

## [2.228.0] - 2021-02-11
### Changes
* **Changed** : Allow search on MD redirections in search page.
* **Changed** : Adjust appointment DateTime in confirm appointment page and appointment ticket.

## [2.227.0] - 2021-02-11
### Changes
* **Changed** : Labels and DateTimePicker maximum value in MD’s appointment.

## [2.226.2] - 2021-02-10
### Changes
* **Changed** : Error handling in the stats

## [2.226.1] - 2021-02-10
### Changes
* **Changed** : FE first name last name regex is now injected for proper validation.

## [2.226.0] - 2021-02-02
### Changes
* **Added** : Retrieving and displaying licenses table in the about page.

## [2.225.0] - 2021-02-02
### Changes
* **Added** : New «About this application» page.

## [2.224.0] - 2021-02-02
### Changes
* **Added** : Support for Node Clustering.
* **Changed** : Optimization of «Service Offer» statistics, release cpu time to main Event Loop.

## [2.223.2] - 2021-02-02
### Changes
* **Fixed** : Element ID retrieving for the getBlocked call in the place management page.

## [2.223.1] - 2021-02-02
### Changes
* **Fixed** : Schedule validation (error handling) in the getScheduleByClinics and getScheduleBySector calls.

## [2.223.0] - 2021-02-02
### Changes
* **Changed** :  Some regex modifications to make them more secure - Sonarqube scan.

## [2.222.1] - 2021-01-19
### Changes
* **Added** : Add çÇ to regexp

## [2.222.0] - 2021-01-15
### Changes
* **Changed** : MD’s appointment page as MD lookup diacritic insensitive.

## [2.221.0] - 2021-01-15
### Changes
* **Changed** : Changed: Enable/Disable buttons refactoring.

## [2.220.0] - 2021-01-11
### Changes
* **Added** : New appointment type, physical with possible phone call.

## [2.219.0] - 2021-01-08
### Changes
* **Added** : Unit tests in the placeManager file.

## [2.218.1] - 2021-01-08
### Changes
* **Added** : Documentation about our automated language translator detection process.

## [2.218.0] - 2020-12-21
### Changes
* **Added** : Added boundaries to «Service Offer» statistics.
* **Changed** : Improvements to «Service Offer» statistics.

## [2.217.0] - 2020-12-18
### Changes
* **Changed** : Script for new clinic for CH d'Angoulême.

## [2.216.0] - 2020-12-18
### Changes
* **Added** : Script for new clinic Cisss Montérégie-Centre

## [2.215.1] - 2020-12-17
### Changes
* **Fixed** : Fixed 'Service Offering' calculation in case of a holiday.

## [2.215.0] - 2020-12-16
### Changes
* **Changed** : Script to rename clinic and change sector for Cisss des Laurentides.

## [2.214.3] - 2020-12-16
### Changes
* **Fixed** : Missing spaces on appointment ticket, French and English.

## [2.214.2] - 2020-12-16
### Changes
* **Fixed** : Fixed display, missing “step warning” at approval step.

## [2.214.1] - 2020-12-16
### Changes
* **Fixed** : Typos in doctor management translation files, French and English.

## [2.214.0] - 2020-12-16
### Changes
* **Added** : Added specific criteria to complaints in the medical algorithm, French and English.
* **Added** : Added «Avis» to universal criterias in template.

## [2.213.1] - 2020-12-15
### Changes
* **Fixed** : Typos in doctor management translation file, English.

## [2.213.0] - 2020-12-14
### Changes
* **Added** : Add test unit route takeRDVMD.

## [2.212.0] - 2020-12-10
### Changes
* **Added** :  New CDÉ clinics config for ciusss Ouest de l'Île.

## [2.211.0] - 2020-12-09
### Changes
* **Added** : New installation config for cisss Montérégie-Centre.

## [2.210.2] - 2020-12-08
### Changes
* **Fixed** : Minor corrections to NA appointment confirmation ticket.

## [2.210.1] - 2020-12-08
### Changes
* **Fixed** : Proper handling to avoid crash in service offering stats in case of missing schedule causing a coverage gap.
* **Fixed** : Reworked click handler to avoid being able to click in trailing white space in schedule modification statistics category tabs.
* **Fixed** : Restored missing code to allow clinic creation and timeline click interactions.
* **Fixed** : Fixed remaining typo for "appointemnt" in the modal button for external rdvs.

## [2.210.0] - 2020-12-07
### Changes
* **Added** : Modification of professional partner in the professional partner manager page.

## [2.209.1] - 2020-12-07
### Changes
* **Changed** : Minor corrections to professional health partner appointment page.

## [2.209.0] - 2020-12-03
### Changes
* **Changed** : Refactor direction and static map service for various destinations, places and professional partners.
* **Added** : Map for professional partner redirection in the confirmation page and confirmation ticket.

## [2.208.1] - 2020-12-03
### Changes
* **Fixed** : Correction to labels in the clinic creation page.

## [2.208.0] - 2020-12-03
### Changes
* **Changed** : Add links to steps columns in pending clinic table
* **Changed** : Add logic in buttons navigation

## [2.207.0] - 2020-12-02
### Changes
* **Changed** : Add query select clause to the get places fonction

## [2.206.0] - 2020-11-30
### Changes
* **Changed** : Tooltips refactoring.

## [2.205.0] - 2020-11-25
### Changes
* **Added** : New service offering in the advanced stats module.

## [2.204.0] - 2020-11-25
### Changes
* **Added** : Added appointment with professional partner page.

## [2.203.1] - 2020-11-25
### Changes
* **Fixed** : Minor corrections to various labels.

## [2.203.0] - 2020-11-25
### Changes
* **Added** : New clinic config for cisss Montérégie-Centre.

## [2.202.1] - 2020-11-20
### Changes
* **Fixed** : Label having wrong quotation mark due to pug interpolation.

## [2.202.0] - 2020-11-19
### Changes
* **Added** : Added configuration panel for hospitals in Place’s Management page.
* **Added** : Added option to enable md redirection mode for hospitals in Place’s Management page.

## [2.201.0] - 2020-11-19
### Changes
* **Added** : New clinic config for Cisss des Laurentides.

## [2.200.0] - 2020-11-13
### Changes
* **Added** : Added Partner Doctor Management page.

## [2.199.0] - 2020-11-13
### Changes
* **Added** : Added step 5, approval, within clinic creation page.

## [2.198.0] - 2020-11-02
### Changes
* **Changed** : The referring installation is now based on the appointment and not the user.

## [2.197.3] - 2020-10-30
### Changes
* **Changed** : Last 12 months label of the dashboard is the same as the one in the advanced statistics.

## [2.197.2] - 2020-11-02
### Changes
* **Fixed** : Missing modification for the default value of patient limit and unknown patient limit

## [2.197.1] - 2020-10-30
### Changes
* **Fixed** : Correction to date-qa identifier, specific criterias page.

## [2.197.0] - 2020-10-30
### Changes
* **Added** : New option, per day, ‘patient known to the clinic’ for unknown patient limit.

## [2.196.0] - 2020-10-30
### Changes
* **Added** : Added step 3, exclusion blocks, within clinic creation page.

## [2.195.0] - 2020-10-29
### Changes
* **Added** : Added step 2, base schedule, within clinic creation page.

## [2.194.0] - 2020-10-29
### Changes
* **Added** : Added phone icon to various pages in case of phone appointment.

## [2.193.0] - 2020-10-29
### Changes
* **Changed** : Allow holidays after tomorrow at midnight, preview schedule page.

## [2.192.0] - 2020-10-29
### Changes
* **Added** : New date quick filters for the dashboard stats.

## [2.191.0] - 2020-10-20
### Changes
* **Added** : List of the pending clinics in the place creation page.

## [2.190.0] - 2020-10-19
### Changes
* **Added** : Added step 1, basic informations, within clinic creation page.

## [2.189.0] - 2020-10-16
### Changes
* **Added** : In place management, a new page for clinic creation.

## [2.188.0] - 2020-10-15
### Changes
* **Added** : Modal warning when user’s built-in translator is activated.

## [2.187.0] - 2020-10-15
### Changes
* **Removed** : External appointments selection for the Gestionnaire Clinic in the advanced statistics page.

## [2.186.1] - 2020-10-15
### Changes
* **Fixed** : Brought back the `No limit` label when patient limits are 0.

## [2.186.0] - 2020-10-15
### Changes
* **Changed** : Removing all whitespaces in the date when taking an appointment (built-in translators added whitespaces).

## [2.185.0] - 2020-10-14
### Changes
* **Changed** : Change statistics results header.
* **Changed** : In statistics results, move the total column at the end.

## [2.184.1] - 2020-10-14
### Changes
* **Fixed** : Correction to save a working copy in the base schedule, permit value to zero in case of the number of time slot agreement.

## [2.184.0] - 2020-10-14
### Changes
* **Changed** : Index file refacto.

## [2.183.2] - 2020-10-08
### Changes
* **Fixed** : Correction to the appointment report for the clinic manager.

## [2.183.1] - 2020-10-02
### Changes
* **Fixed** : Correction to allow empty phone in user profile.
* **Fixed** : Correction to allow empty phone at registration API validation.

## [2.183.0] - 2020-10-01
### Changes
* **Removed** : Referrer name for gestClinic.

## [2.182.0] - 2020-09-28
### Changes
* **Changed** : User can now modify his profile information in the User Profile page.

## [2.181.3] - 2020-09-25
### Changes
* **Fixed** : Correction to close all button tooltip, also missing English translation

## [2.181.2] - 2020-09-23
### Changes
* **Fixed** : Clashing ids in injection script for Ouest-de-ile new client.

## [2.181.1] - 2020-09-22
### Changes
* **Fixed** : In Basic Schedules, fixed button status of approval button when modifying the schedule.

## [2.181.0] - 2020-09-21
### Changes
* **Added** : You can now close all timeslots with a quick action in daily interactive preview.

## [2.180.0] - 2020-09-17
### Changes
* **Added** : Gestionnaire Etablissement/Installation can modify the clinic’s address.

## [2.179.0] - 2020-09-16
### Changes
* **Added** : Showing the changes made to the open slots agreement amount when saving a planned hours.

## [2.178.0] - 2020-09-11
### Changes
* **Changed** : Admin dashboard widget.

## [2.177.0] - 2020-09-11
### Changes
* **Added** : Profile page

## [2.176.1] - 2020-09-10
### Changes
* **Fixed** : Adjust text alignments in the search appointment page.

## [2.176.0] - 2020-09-10
### Changes
* **Added** : Added a static analysis tool for detecting browser compatibility issues in JavaScript.

## [2.175.0] - 2020-09-08
### Changes
* **Changed** : Gestionnaire is now able to control all time slots configurations (no limit on the last time slot).

## [2.174.0] - 2020-09-08
### Changes
* **Changed** : Reorganize sectors, CH d’angoulême.

## [2.173.0] - 2020-09-08
### Changes
* **Added** : Four new sister clinics for Covid-19 clinics, CHRU de Nancy.

## [2.172.0] - 2020-09-03
### Changes
* **Added** :  Gestionnaire Etablissement/Installation can modify the “phone number” clinic'.

## [2.171.0] - 2020-09-02
### Changes
* **Changed** : Changed universal criteria to the medical algorithm, French and English.

## [2.170.3] - 2020-08-24
### Changes
* **Fixed** : Given rights to gestClinic to gather basic clinic infos.

## [2.170.2] - 2020-08-21
### Changes
* **Fixed** : Clicking on action buttons in a portlet header will no longer trigger an expand/collapse.
* **Fixed** : In schedule modifications portlet, the portlet will no longer re-open on schedule refresh.

## [2.170.1] - 2020-08-20
### Changes
* **Fixed** : Added margin on undo button for cases where width is limited.

## [2.170.0] - 2020-08-19
### Changes
* **Added** : Two new Azur clinics for Monteregie.

## [2.169.2] - 2020-08-18
### Changes
* **Fixed** : Sonarqube flagged bugs.

## [2.169.1] - 2020-08-18
### Changes
* **Fixed** : Removed multiple toast of notification when using the ownPatientOnly checkbox multiple times between clinics.
* **Added** : We now have a tooltip on the pen button for the agreement amount.
* **Changed** : The infinite sign is now a little bit bigger. We will keep this icon for now.
* **Fixed** : Some tooltips, in the interactive daily preview on a schedule refresh/date change, will be cleared and no longer stuck.
* **Fixed** : Some concurrent BE toast error messages when applying a planned hours are not translated, even though concurrency is not fully supported.
* **Fixed** : It is no longer possible to delete a schedule starting tomorrow, as it is already available.
* **Added** : You can now open/close collapsable portlets by clicking on any part of the header in stats and place management.

## [2.169.0] - 2020-08-18
### Changes
* **Added** : Base schedules drop down menu, comparison with working copy based on selected base schedule.

## [2.168.0] - 2020-08-17
### Changes
* **Added** : Test users for Nancy.

## [2.167.0] - 2020-08-17
### Changes
* **Changed** : Improvements in place management.

## [2.166.1] - 2020-08-14
### Changes
* **Added** : In the status help modal, a dual background color is now used to indicate closed or unavailable slots.
* **Changed** : In the status help modal, the term “Pathologie” was changed for “Plainte” (in french).
* **Changed** : Changed the word "Pathologie" for "Plainte" in the exclusion block popover in schedule.
* **Changed** : The english title for a RDV modal in read-only schedule is now similar to the french version “… Confirmation Page (for Reprinting) or Deletion”. Parenthesis moved.
* **Changed** : Error toasts doesn't contain "oups!" anymore, changed for common "Error".
* **Fixed** : Numbers displayed with the countUp animation are no longer formatted (it is handled already).
* **Fixed** : Browser tab name for dashboard page is now properly translated.
* **Changed** : In searchManagement, error toast doesn’t container “Oops” and “?” in the message ("Oops! Appointment does not exist?" → “Appointment does not exist”).
* **Changed** : Removed “!” from most toast messages except warnings.
* **Fixed** : Clinics are now excluded from excel export stats results when it is a type external system. They also output properly on a single line.
* **Changed** : In the stats result table header for the appointment list, we changed the label with some lower case.
* **Added** : All dataTables in stats results (redirections, with groupBy and List, appointments, schedule modifications) now user the full paging options (First, prev..)
* **Changed** : In the appointment list stats results, the column headers in english now properly both state “date and time” (instead of one “date/time”)
* **Changed** : For selectInit (global exclusion criterias), the button to display/hide vital signs now properly change it’s label, matching the action that it will trigger.

## [2.166.0] - 2020-08-06
### Changes
* **Added** : Preview button in the schedule list of the place management.

## [2.165.0] - 2020-08-06
### Changes
* **Added** : Delete button in the schedule list of the place management.

## [2.164.0] - 2020-08-06
### Changes
* **Added** : In place management configuration display base schedules list and schedule "working copy" in base schedule.

## [2.163.3] - 2020-08-05
### Changes
* **Fixed** : Missing regular expression to filter institutions and clinics name for Excel export.

## [2.163.2] - 2020-08-05
### Changes
* **Fixed** : Soft locked cells are now computed in the number of currently opened slots in the daily preview.

## [2.163.1] - 2020-08-04
### Changes
* **Changed** : Replaced some functions that weren’t handled by IE.

## [2.163.0] - 2020-08-04
### Changes
* **Removed** : Remove old statistics manager, routing and menu item.

## [2.162.0] - 2020-08-04
### Changes
* **Added** : In place management configuration display patient limit in right side of base schedule.

## [2.161.2] - 2020-08-04
### Changes
* **Fixed** : Minutes increase/decrease for time picker in the schedule config.

## [2.161.1] - 2020-08-03
### Changes
* **Fixed** : Clinics, daily preview, block changes when patient limit per day is reached.

## [2.161.0] - 2020-08-03
### Changes
* **Changed** :  Role labels are now localized in the user management page.

## [2.160.0] - 2020-08-03
### Changes
* **Added** : More details about the appointment count in the dashboard.

## [2.159.0] - 2020-07-27
### Changes
* **Added** : Audit event creation when applying and saving changes in the base schedule configuration (apply planned hours / save planned hours).

## [2.158.0] - 2020-07-27
### Changes
* **Security** : Update npm package for security reasons.
* **Security** : Removed unused npm package.
* **Security** : Removed unused jquery addons.

## [2.157.0] - 2020-07-27
### Changes
* **Added** : New unknown patient limit configuration in the base schedule.

## [2.156.0] - 2020-07-27
### Changes
* **Added** : Clinics search criteria in document header when saving to Excel, advanced statistics page.

## [2.155.0] - 2020-07-27
### Changes
* **Added** : New role "Viewing profile", user can do a Redirection without taking an appointment.

## [2.154.3] - 2020-07-27
### Changes
* **Changed** : Migration script to set maximum date of schedules dateTo to value supported by Moment.
* **Changed** : Set Moment default timezone according to instance.

## [2.154.2] - 2020-07-24
### Changes
* **Fixed** : Date match stage for the appointment list call.

## [2.154.1] - 2020-07-23
### Changes
* **Fixed** : Date comparaison in the match stage of stats aggregates.

## [2.154.0] - 2020-07-23
### Changes
* **Added** : Added universal criteria to the medical algorithm, French and English

## [2.153.1] - 2020-07-23
### Changes
* **Removed** : Sorting stage in the aggregate of the appointment list call.

## [2.153.0] - 2020-07-20
### Changes
* **Changed** : The punctual stats are now computed with a Mongo aggregate.

## [2.152.4] - 2020-07-20
### Changes
* **Fixed** : Multiple improvements to the new appointment list grouping option + hiding/disabling the button for now.

## [2.152.3] - 2020-07-20
### Changes
* **Changed** : Accepted roles to update the patient only status.

## [2.152.2] - 2020-07-20
### Changes
* **Fixed** : Localized complaint name in the appointment visualisation modal.

## [2.152.1] - 2020-07-16
### Changes
* **Changed** : Reworked roles for the `getRdvById` route.

## [2.152.0] - 2020-07-15
### Changes
* **Added** : New clinics config for Angoulême

## [2.151.0] - 2020-07-15
### Changes
* **Added** : New clinic config for Angoulême

## [2.150.0] - 2020-07-13
### Changes
* **Added** : Gestionnaire Etablissement can now configure the “own patient only” clinic' status.

## [2.149.0] - 2020-07-13
### Changes
* **Added** : More infos in the Confirm Appointment modal in the readonly schedule.

## [2.148.1] - 2020-07-10
### Changes
* **Fixed** : Instructions preview in place management now match new EU ticket terms.
* **Fixed** : Name of the hospital appear and title changed in english version of the EU ticket.

## [2.148.0] - 2020-07-09
### Changes
* **Changed** : Few labels and the confirmation ticket EU template were updated.

## [2.147.2] - 2020-07-07
### Changes
* **Fixed** : Date calculation for EU timezone when calling apply planned hours.

## [2.147.1] - 2020-07-06
### Changes
* **Removed** : Appointment list button.

## [2.147.0] - 2020-07-03
### Changes
* **Added** : New Centre SAD virtual installation setup script.

## [2.146.4] - 2020-07-02
### Changes
* **Fixed** : QR code size in the confirm appointment page.

## [2.146.3] - 2020-07-02
### Changes
* **Changed** : Label of the new slot status in the help modal.

## [2.146.2] - 2020-07-02
### Changes
* **Changed** : Punctual openings notification title for caps as first letters.

## [2.146.1] - 2020-06-30
### Changes
* **Fixed** : Admin timezone set according to instance type with fallback.

## [2.146.0] - 2020-06-30
### Changes
* **Changed** : Emergency algorithm modifications.

## [2.145.1] - 2020-06-30
### Changes
* **Fixed** : Wrong labels in the confirmation & notifications when reverting an appointment status.

## [2.145.0] - 2020-06-29
### Changes
* **Added** : New clinic config scripts for Angouleme.

## [2.144.5] - 2020-06-26
### Changes
* **Added** : Default value for the patientLimit config when retrieving a clinic’s plannedHours.

## [2.144.4] - 2020-06-25
### Changes
* **Fixed** : Failing unit tests due to status labels change.

## [2.144.3] - 2020-06-25
### Changes
* **Changed** : The status labels for the singular ones and the most explicit ones.

## [2.144.2] - 2020-06-25
### Changes
* **Fixed** : Parsed the complementary complaint ID to check if it’s a COVID appointment.

## [2.144.1] - 2020-06-25
### Changes
* **Fixed** : Data QA tags that were duplicated.

## [2.144.0] - 2020-06-23
### Changes
* **Added** : Patient know only confirmation when taking a rdv.

## [2.143.0] - 2020-06-23
### Changes
* **Added** : Appointment list grouping in the reorientation statistics.

## [2.142.1] - 2020-06-22
### Changes
* **Fixed** : Using patient limit of defined holidays when required.

## [2.142.0] - 2020-06-22
### Changes
* **Changed** : Button for an external appointment system is disabled once taking appointment.
* **Added** : Added spinner when the user clicks in the schedule to make an appointment.

## [2.141.0] - 2020-06-19
### Changes
* **Added** : Patient limit per day per clinic.

## [2.140.0] - 2020-06-17
### Changes
* **Added** : Revert appointment status in the readonly schedule.

## [2.139.2] - 2020-06-16
### Changes
* **Changed** : Disabled search buttons (search & group by) while stats are fetching.

## [2.139.1] - 2020-06-12
### Changes
* **Fixed** : Stats by week condition - doesn’t add stats from the previous week now.

## [2.139.0] - 2020-06-12
### Changes
* **Added** : GroupeAlerte Santé configuration script for ciusss, hospital and sectors.
* **Added** : GroupeAlerte Santé to public assets.

## [2.138.3] - 2020-06-12
### Changes
* **Changed** : Correct language modification at login.

## [2.138.2] - 2020-06-11
### Changes
* **Changed** : Close the specific criteria panel when clicking the search button.

## [2.138.1] - 2020-06-11
### Changes
* **Removed** : Unused problematic libraries in the front end bundle are no longer present.

## [2.138.0] - 2020-06-09
### Changes
* **Added** : West Island configuration script for ciusss, hospitals, clinics and sectors.
* **Added** : West Island logo to public assets.

## [2.137.0] - 2020-06-09
### Changes
* **Added** : Search criteria in document header when saving to Excel, advanced statistics page.

## [2.136.0] - 2020-06-09
### Changes
* **Changed** : When sending an email, use the SendGrid API key instead of username/password.

## [2.135.0] - 2020-06-09
### Changes
* **Added** : Added «check all» / «uncheck all» places in statistics pages.

## [2.134.2] - 2020-06-09
### Changes
* **Fixed** : Punctual stats grouped by week date formats.

## [2.134.1] - 2020-06-05
### Changes
* **Removed** : Button for schedule modifications in advanced statistics is hidden (temporary).

## [2.134.0] - 2020-06-04
### Changes
* **Changed** : Recents modifications to medical algorithm, French and English

## [2.133.1] - 2020-06-03
### Changes
* **Changed** : Labels across the app.

## [2.133.0] - 2020-06-03
### Changes
* **Added** : Additional stats criteria for external appointments.

## [2.132.2] - 2020-06-03
### Changes
* **Changed** : Condition that verifies wether a date is ok for punctual stats when grouping by week and month.

## [2.132.1] - 2020-06-02
### Changes
* **Added** : Fallback to default language for error pages.

## [2.132.0] - 2020-06-01
### Changes
* **Changed** : Statistics, specific criteria for COVID-19 appointment.

## [2.131.0] - 2020-06-01
### Changes
* **Added** : Punctual stats int the advanced statistics page.

## [2.130.1] - 2020-05-28
### Changes
* **Fixed** : Missing userId in audit event documents.

## [2.130.0] - 2020-05-28
### Changes
* **Added** : External RDV label in the search RDV section.

## [2.129.0] - 2020-05-27
### Changes
* **Added** : Display «suspected covid» in clinic daily report.
* **Added** : Display covid label in clinic schedule.

## [2.128.0] - 2020-05-26
### Changes
* **Changed** : Finish redirection process without an appointment to a partner clinic.
* **Changed** : Adjust confirmation ticket for redirection without a clinic specified.

## [2.127.0] - 2020-05-26
### Changes
* **Added** : Add audit events for user activation, deactivation and deletion.

## [2.126.2] - 2020-05-25
### Changes
* **Fixed** : Voucher now support old RDVs and added a few minor indication corrections.
* **Fixed** : No more FE console error when submitting password reset.

## [2.126.1] - 2020-05-22
### Changes
* **Fixed** : Corrections to labels in confirmation ticket and others.

## [2.126.0] - 2020-05-21
### Changes
* **Changed** : Update front-end libraries to solve some vulnerabilities issues.

## [2.125.0] - 2020-05-21
### Changes
* **Changed** : Remove the new feature modal window in place management.

## [2.124.0] - 2020-05-20
### Changes
* **Added** : New appointment type in clinic configuration, place management.
* **Changed** : Appointment confirmation ticket according to clinic configurations.

## [2.123.0] - 2020-05-19
### Changes
* **Added** : New dynamic automatic closure delay parameter.

## [2.122.5] - 2020-05-19
### Changes
* **Fixed** : French quotation mark instead of english ones for COVID status message.

## [2.122.4] - 2020-05-15
### Changes
* **Changed** : Remove the “remember me” box.

## [2.122.3] - 2020-05-12
### Changes
* **Fixed** : Place controllers initialisation is now done in the proper order.

## [2.122.2] - 2020-05-11
### Changes
* **Changed** : CISSS ouest de l'ile place ids for test env.
* **Changed** : CISSS ouest de l'ile and GAS user passwords for training accounts (test env).

## [2.122.1] - 2020-05-08
### Changes
* **Fixed** : Missing sort for complaints and exclusion blocks.

## [2.122.0] - 2020-05-08
### Changes
* **Added** : New environment for the 2 new client.

## [2.121.0] - 2020-05-06
### Changes
* **Added** : RDV searching now displays if it is `suspectedCovid`.

## [2.120.4] - 2020-05-06
### Changes
* **Fixed** : Retrieving the client’s IP address.

## [2.120.3] - 2020-05-05
### Changes
* **Fixed** : Inf. Search can now suppress her own rdv.

## [2.120.2] - 2020-05-05
### Changes
* **Fixed** : RDV delete button only visible in read-only schedule.

## [2.120.1] - 2020-05-05
### Changes
* **Fixed** : Retrieving location variable verification.

## [2.120.0] - 2020-05-04
### Changes
* **Changed** : At registration, assign user locale based on clinic locale if defined.

## [2.119.0] - 2020-05-04
### Changes
* **Added** :  New audit events functionality.
* **Added** :  Audit events when adding/removing exclusionBlocks in place management.

## [2.118.1] - 2020-05-01
### Changes
* **Added** : New api call to get the clinic basic information.

## [2.118.0] - 2020-04-29
### Changes
* **Changed** : Recents modifications to medical algorithm, English translation.

## [2.117.1] - 2020-04-28
### Changes
* **Fixed** :  Correction to covid-19 status checkbox in place management configuration, Etablissement manager only.

## [2.117.0] - 2020-04-27
### Changes
* **Changed** : Ability to change a clinic’s COVID status.

## [2.116.0] - 2020-04-27
### Changes
* **Changed** : gestEtablissement and gestInstallation can now remove rdv taken by their triage user.

## [2.115.0] - 2020-04-22
### Changes
* **Changed** : Medical algorithm adjustments according to the coronavirus situation.

## [2.114.1] - 2020-04-22
### Changes
* **Fixed** : Correction to french confirmation ticket when user language is English.
* **Fixed** : Sector tabs correction that was causing some errors when there was too many to display.

## [2.114.0] - 2020-04-22
### Changes
* **Added** : New Montérégie-Centre' clinics.

## [2.113.0] - 2020-04-22
### Changes
* **Added** : CHU Quatier Latin clinic.

## [2.112.1] - 2020-04-21
### Changes
* **Fixed** : COVID-19 clinics are now all properly displayed in alternate track, despite of the sector flag.

## [2.112.0] - 2020-04-20
### Changes
* **Added** : PandemicMode to handle redirection to a clinic that supports COVID-19.

## [2.111.0] - 2020-04-16
### Changes
* **Added** : New Laurentides' CDE clinics.

## [2.110.0] - 2020-04-16
### Changes
* **Added** : Two new clinics config for CISSS Laurentides.

## [2.109.1] - 2020-04-08
### Changes
* **Fixed** : Adjusted line endings to LF and tabs (except views) for all main files.

## [2.109.0] - 2020-04-06
### Changes
* **Added** : New pandemicMode to handle redirection to home.
* **Added** : In place management page, managers can view support pandemic property.

## [2.108.0] - 2020-04-06
### Changes
* **Added** : New Ste-Agathe clinics.

## [2.107.0] - 2020-04-06
### Changes
* **Added** : New St-Jerome clinics.

## [2.106.0] - 2020-04-06
### Changes
* **Added** : New virtual clinics and sector for CHUM.

## [2.105.0] - 2020-04-06
### Changes
* **Added** : New virtual clinics and sector for CIUSSS Nord de l'Île.

## [2.104.1] - 2020-04-06
### Changes
* **Fixed** : Exclusion blocks display order in place management.
* **Fixed** : Two column layout for exclusion blocks in small layout.

## [2.104.0] - 2020-04-03
### Changes
* **Added** : In place management page, managers are able to add and remove an exclusion block from a clinic.

## [2.103.2] - 2020-04-02
### Changes
* **Changed** : Medical algo spelling mistake fixed.

## [2.103.1] - 2020-04-02
### Changes
* **Changed** : Algorithm updates : CI sentence adjustment.

## [2.103.0] - 2020-04-01
### Changes
* **Changed** : Algorithm updates related to typos and formatting.
* **Changed** : Algorithm updates related to COVID-19.

## [2.102.0] - 2020-03-31
### Changes
* **Added** : Added unit tests for the confirmRDV route.

## [2.101.0] - 2020-03-23
### Changes
* **Added** : In user management page, managers are able to delete a user.
* **Added** : In user management page, managers can display deleted users.

## [2.100.0] - 2020-03-23
### Changes
* **Changed** : Improved search for the place of practice when registering a new user.

## [2.99.0] - 2020-03-23
### Changes
* **Added** : Unit tests in the ComplaintManager.

## [2.98.0] - 2020-03-19
### Changes
* **Added** : New exclusion bloc #8: Flu Symptoms.

## [2.97.2] - 2020-03-17
### Changes
* **Removed** : Coronavirus related CI from MSK pain in the algorithm db script.

## [2.97.1] - 2020-03-11
### Changes
* **Fixed** : Missing complaint language crash the app.

## [2.97.0] - 2020-03-11
### Changes
* **Changed** : Medical algorithm adjustments according to the coronavirus situation.

## [2.96.0] - 2020-03-09
### Changes
* **Added** : Added compound index to rdvs collection in preparation to Atlas migration.

## [2.95.1] - 2020-03-06
### Changes
* **Fixed** : Correction to tooltips display.
* **Added** : Tooltips on «Save All Changes» button in place management basic schedule configuration.

## [2.95.0] - 2020-03-06
### Changes
* **Added** : Unit tests to cover DST change in Europe/Paris timezone

## [2.94.0] - 2020-03-06
### Changes
* **Added** :  Confirmation ticket for Europe instance, french and english version.

## [2.93.0] - 2020-03-04
### Changes
* **Added** : Configuration file for CH d’Angoulême.

## [2.92.2] - 2020-03-03
### Changes
* **Fixed** : Clicking the timepicker’s clock in the base schedule config now opens the modal.
* **Fixed** : Handling timepicker’s random number entries.

## [2.92.1] - 2020-03-03
### Changes
* **Fixed** : In confirmation ticket, have complaint name to use specified language code.

## [2.92.0] - 2020-03-03
### Changes
* **Added** : Configuration file for CHRU de Nancy.

## [2.91.1] - 2020-02-28
### Changes
* **Fixed** : Missing exclusion criteria for blister pathology.
* **Fixed** : Decode HTML special caracters for Word report.
* **Fixed** : Missing exclusion blocs in Word report.

## [2.91.0] - 2020-02-25
### Changes
* **Changed** : Modification to medical algorithm, european french version.
* **Changed** : Modification to select category page for european french version.

## [2.90.0] - 2020-02-24
### Changes
* **Changed** : Modification to medical algorithm, french version.

## [2.89.0] - 2020-02-23
### Changes
* **Changed** : Same default status checkboxes in all the categories of the advanced stats page.

## [2.88.0] - 2020-02-21
### Changes
* **Added** : App version and app instance in the `healthcheck` endpoint.

## [2.87.1] - 2020-02-20
### Changes
* **Added** : New data set for NDA1 client in test environment.

## [2.87.0] - 2020-02-18
### Changes
* **Added** : Phone number regex for the EU and NA instance.
* **Changed** : Phone number now optional for everyone

## [2.86.0] - 2020-02-17
### Changes
* **Changed** : Conditional display of pathology in select category page.

## [2.85.2] - 2020-02-14
### Changes
* **Fixed** : Refactor unit tests to avoid date/time dependencies.

## [2.85.1] - 2020-02-12
### Changes
* **Fixed** : Approval button visible for Admin and GestEtab only.

## [2.85.0] - 2020-02-10
### Changes
* **Added** : New automated test for rdv creation.
* **Changed** : Update to version 7.2.3 of Katalon for automated tests.

## [2.84.0] - 2020-02-10
### Changes
* **Added** : Instance indicator in the footer to distinguish NA/EU.

## [2.83.1] - 2020-02-08
### Changes
* **Changed** : Typo adjustments + disabling `Reset schedule` button when no schedule’s received.

## [2.83.0] - 2020-02-05
### Changes
* **Added** : Configuration file for Montérégie-Centre Phase 2.

## [2.82.0] - 2020-02-05
### Changes
* **Added** : New secret exclusion bloc in creation script.
* **Added** : Support for exclusion blocs that have no "needed resource".

## [2.81.0] - 2020-02-03
### Changes
* **Added** : New dialog to warn European users trying to connect to North-American Instance.

## [2.80.2] - 2020-01-31
### Changes
* **Fixed** : Loading of the current schedule in place configuration

## [2.80.1] - 2020-01-31
### Changes
* **Fixed** : Unused error code and callback’s variable name - Sonarqube fixes.

## [2.80.0] - 2020-01-27
### Changes
* **Changed** : RDV’s reference number is now 4 to 8 digits long, it does not include the placeId anymore.

## [2.79.2] - 2020-01-24
### Changes
* **Fixed** : Correction to medical algorithm, missing accent in shortName.

## [2.79.1] - 2020-01-23
### Changes
* **Fixed** : Correction for missing complaint shortName in select complaint page.

## [2.79.0] - 2020-01-21
### Changes
* **Added** : New dialog to notify user of newly added features.
* **Changed** : Various modifications to basic schedule, user experience improvement.

## [2.78.0] - 2020-01-16
### Changes
* **Added** : New generic placeholder logo and injection script for special project client.

## [2.77.0] - 2020-01-14
### Changes
* **Added** : New dialog to approve a new schedule (working copy).

## [2.76.0] - 2020-01-13
### Changes
* **Changed** : Modification to medical algorithm, english version.

## [2.75.0] - 2020-01-09
### Changes
* **Added** : Multi-schedules support in different schedule pages.

## [2.74.0] - 2020-01-09
### Changes
* **Added** : User can modify the number of open slots per day according to the agreement.

---
## Possible type of changes:
* **Added**
* **Changed**
* **Deprecated**
* **Removed**
* **Fixed**
* **Security**
