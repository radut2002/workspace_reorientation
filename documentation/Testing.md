[TOC]

# Testing

## Various commands to run the tests

* `npm test` to run the whole automated test suite.
* `npm run testWithReport` to run the whole automated test suite and generate an HTML report. It will be located at: `/test/reports/reor-all-tests-results.html`.
* `npm run unitTest` to run only the unit tests.
* `npm run e2eTest` to run only the end-to-end tests.
* `npm run testUnitCoverage` to run the unit test and produce a coverage analysis report, located at `/test/reports/coverage/index.html`.

You can also debug them using the "Tests" _VS Code_ launch configuration (or _Web Storm_).

## Important notices about the tests:

* The test framework is `mocha`.
* The `supertest-session` library is used in end-to-end tests to easily fake HTTP requests while supporting session management (to test session/authentication/cookies).
* `sinon` is used to fake/spy/stub stuff, while `chai` is used for assertions.
* Tests are composed of the files that match the pattern `test/**/*.spec.js`.
* End-to-end tests create the necessary temporary users and delete them afterward (unless the test session is interrupted, so don't interrupt it).
* End-to-end tests **should never** be run against a sensible (exposed) environment because temporary usernames and passwords are highly guessable and this would lead to very low security.

---

## Unit tests
These tests can be run without an application (and a database) running. They validate the behavior of particular parts of the code. For now the coverage is not extensive, as only some critical parts of the application are tested, but this will be improved later.

## End-to-end tests (E2E)
These need a full application to be able to be started in the same container/machine from where the command is launched. Thus, a database and proper environment variables are needed. These simulate a full API call, from the controllers to the database to ensure the behavior is valid.

## Automated tests
Automated tests are done with Katalon. They are full tests ran from a working application's web user interface. They are typically ran against a hosted application (`testbuild` or `QA`). 
The files are located in `test/automated` and can be opened as a Katalon projet in [Katalon Studio](https://www.katalon.com).
You can use the `Build` or `default` profiles depending on your needs (default is set to run against QA at the moment).

### How to add data-tags in views to be used in the tests
Add the following tag to the element needed for automatisation testing: data-qa
Ex: `<input id='someId' data-qa='somepage-tagname'>`

### Naming convention of data-tags

Name of tag used in our html files should be meaningful and include a prefix.

* The first word represents the context: template name or included name.
* The second word, optional, represents the section of a page: example: punctuals closures of places management page.
* The third word, optional, represents the element type of an element: example: input, checkbox dropdown etc.
* The fourth word represents the name of a element: example: login

Example: `auth-login` is the data-tag for the "input" of "login" field in the context of the "auth" page/template.

Example: `placemanagement-tablelist-hreflink-manage` is the data-tag for the "hreflink" of "manage" item in the section "tablelist" in the context of the "placemanagement" page/template.

### Katalon

#### Profiles
Each profile contains the URL of the environment were the automated tests will be executed.   
Each profile also contains the password for the users (all users have the same password in order to make things simpler).

##### default
Tests are executed in the [QA](https://reorientation-qa.logibec.cloud) environment.

##### Build
Tests are executed in the [BUILD](https://reorientation-build.logibec.cloud) environment.

##### Local
Tests are executed in local environment. To run your automated tests with this profile, you need to run REOR locally. Or else, tests will all fail.

#### Users
Users are stored in `usersData` under the `Data Files` menu in Katalon.   
The users that are used for the tests are the one used for QA environment. They can be found in the [users_automated.js](/setup/reorientation-qa/users_automated.js) file. To have them when running locally, you'll have to run the [runAllScripts_automated.js](/setup/reorientation-qa/runAllScripts_automated.js) script. This will populate your DB with the right users for the automated tests.

##### How to import the users from the files
Generic way :
``` 
mongo *db-name* *path/to/script.js*
```
Exemple :
```
mongo reorientation-local /setup/reorientation-qa/runAllScripts_automated.js
```
My local DB name is `reorientation-local` and the file I'm trying to import is `runAllScripts_automated.js`.

#### Test Suites
A `Master Suite` contains all the test suites. It is the one used in our pipeline.   
Other test suites can be created, but will have to be called in the `Master Suite` in order to be executed in our pipeline.   
To make things short, `Test Suites` are made out of `Test Cases`. `Master Suite` is made out of `Test Suites`.   
- Master Suite
    - Test Suite 1
        - Test Case 1
        - Test Case 2
        - Test Case 3
    - Test Suite 2
        - Test Case 4
        - Test Case 5
        - Test Case 6

#### Handling data binding
When creating a new `Test Case`, you'll might need to use some variables. To properly bind your variables to `Data Files`, here's what to do...   
- In a `Test Case`, when you create a variable, give it a `String` value. View it as it's default value.
- In the `Test Suite` where your `Test Case` is call, open the `Data Binding` section.   
- In there, you'll be able to see the variables used in your different `Test Cases` and to bind them with the desired `Data Files`.