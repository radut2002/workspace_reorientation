# Pipelines and Heroku deployments

Heroku is currently used as our cloud provider for the CI and DEMO environments. It might also be used for the first production client before we migrate to a more long term solution (Azure AKS most probably).

## How does it work
So basicly, here is the process that deploys a new version in CI:
Merge/commit to master -> bitbucket-pipelines execute -> pushed to heroku's git -> Application redeploy triggered.

TODO: Make a diagram!

### Bitbucket-pipelines
Bitbucket pipelines is a cool and simple feature that certainly have it's limitations. For now though, it meet our needs and is easy to access and manage.

Basically, you can add a `bitbucket-pipelines.yml`, with your deploy steps within. Bitbucket detects that file and run it when you push to master. The pipeline is fairly simple. Here is a description of each steps:

1. `Build and Run unit tests` : Used to setup the app and run unit tests.
2. `Database setup` : This step clears the `testbuild` database of any remaining data and inject a specific test dataset. It uses the official `mongo` docker image in order to run mongo shell commands.
3. `Deploy to testbuild` : This will deploy the latest code to the `testbuild` application.
4. `Automated tests` : This step uses the official `Katalon` docker image in order to run the automated test suite against the `testbuild` application.
5. `Deploy to CI` : If everything worked well and tests pass, we deploy the latest changes to CI and the automated build is done.

The `script:` section is up to you, you can for example:

* Add `- npm run unitTest` in order to run unitTests, although this is not always needed when testing, as the results should not be different than running the command on your local pc for the most part. Leaving it out avoids using build minutes. It will be ran when merged into master anyway.
* Add or remove the `- git push ...` command, if you need to deploy it or not in the `dev-test` environment.

As for which Heroku's git is used, this is set in Bitbucket, under the repository `Settings` -> `Environment variables`.

There you will need at least these for a CI deployment:
* `HEROKU_APP_NAME`, which corresponds to the app name in Heroku
* `HEROKU_API_KEY`, which corresponds to any api key that have access to administrative rights of the application. **This needs to be a secured value.**

You can consult bitbucket's documentation for further details [here](https://confluence.atlassian.com/bitbucket/deploy-to-heroku-872013667.html).

#### Automated tests and testbuild application
To test a running application beforehand an official deploy on CI, we use the `testbuild` app mentioned above.

This application is set up in Heroku in the development stage, similar to our CI environment. It is used only to run latest code and run automated tests against it. It is aimed to be an "on-demand" environment, solely for build testing purposes. 

The database used is also a separated one, `reorientation-testbuild`, located in Mongodb Atlas at the moment. The dataset is cleared before each build to ensure nothing remains on it. A fresh dataset is also injected before running the tests.

In order to run Katalon against the `testbuild` application, we must set the following parameter in the command: `-executionProfile="Build"`

To use it, we have these environment variables:
* `HEROKU_API_KEY_BUILD`
* `HEROKU_APP_NAME_BUILD`
* `DB_SCHEME`
* `DB_URI_SHELL`
* `DB_USER`
* `DB_PASSWORD`
* `DB_ADMIN_USER`
* `DB_ADMIN_PASSWORD`

**Notice that the `_BUILD` part is important in order to avoid deploying on CI. Never force a push on CI!**

#### Testing a pipeline build on your branch
You can test a pipeline build of your new code in your current branch without the need to overwrite the file on master.

A `dev-test` Heroku environment is available if you also want to test the deployment, although keep in mind that this env is free, sleeping when unused and the parameters are configured on a personnal account (see Alex Co.).
To use it, use these environment variables instead:
* `HEROKU_APP_NAME_TEST`
* `HEROKU_API_KEY_TEST`

**Notice that the `_TEST` part is important in order to avoid deploying on CI. Never force a push on CI!**

To summarize the usage, in the `bitbucket-pipelines.yml` file of your branch, add the following block, similar to the steps for a master build:

```
pipelines:
  branches:
    master:
      [...]
    feature/REOR-000-name-of-the-branch:
      - step:
        name: Build and Run unit tests
        [...]
      - step:
        name: Deploy on devtest
        [...]
      - step:
        name: Deploy to dev-test  
        script:
          - git push https://heroku:$HEROKU_API_KEY_TEST@git.heroku.com/$HEROKU_APP_NAME_TEST.git HEAD:master -f
```

And commit it. Make sure the indentation is valid, as it's in YAML. Bitbucket pipelines shout pick it up after a few minutes and run the build on that particular branch. Don't forget to remove that part when you are done, before the pull-request.
The code will be force pushed on master, to ensure that any older version is overwritten. This is valid only in this context, as we want to test once in a while. Make sure your migrations/data match accordingly.

## Online setup in Heroku's UI
You can access your applications directly on: https://dashboard.heroku.com

When an app is selected, in the settings tab, you can access it's various configuration variables. These are similar to the `.env` file you need for your local setup. Please refer to [ApplicationSetup.md](./ApplicationSetup.md) for more informations.

The rest of the settings can be ignored for now.

You might also need an API Key in order to deploy the application as stated above. I used my own for now. It is located in your user profile on heroku.

## How to run commands on the dynos

1. Download and install Heroku CLI (command line interface) [here](https://devcenter.heroku.com/articles/heroku-cli) .

2. Once installed, it should be available from anywhere (the PATH variable setup is done). Open a new command shell window and run `heroku --version` to make sure it worked.

3. You will need to login using your heroku account. To do so run `heroku login` and follow instruction.

4. You should now be able to send commands to any heroku app you have access! Make sure you add the app parameter to target a specific app like so (example with CI): `--app reorientation-ci`

### Useful commands:
* Tail the applicative logs:
`heroku logs --app reorientation-ci -n 200 --tail --source app`

* View environment variables (this doesn't seem to be working at the moment?)
`heroku run printenv`

* Restart the server:
`heroku restart --app reorientation-ci`

## Application promotion in Heroku
For now, the environment chain is as follow:

![Pipeline environments diagram](./images/Pipeline_summary.png)

When a build is triggered in Bitbucket Pipelines (after a merge commit in master), the build environment is reset and used to test the app. When all tests pass, it is deployed in CI.

Main environments details:

* **BUILD**: environment used only to test the app from a clean state.
* **CI**: Continuous Integration environment. Each potentially shippable version are deployed there at first.
* **QA**: Quality Assurance environment (manual promotion from CI). When ready for QA, all recent changes are promoted, ready to be manually tested. See this as a pre-prod / staging environment.
* **Prod**: Production environment (manual promotion from QA). Once the QA is done and the stakeholders approve of the changes, we finally ship the changes to production.

Alternate final environments:

* **Demo**: Demonstration environment (manual promotion from QA). This environment is used for client demonstrations, with a representative but generic dataset.
* **Test**: Testing environment (manual promotion from QA). This is used for client training purposes.

Stages promotion uses the application **slug**, a bundle of a ready-to-execute application in the current version. This is to ensure that the application will be exactly the same in further environments, as it's effectively the same app being promoted.

In order to promote a slug to the next stage, you simply have to:

1. Login your Heroku management account and go into the `reorientation-pipeline`.

2. Select the `promote` option on the appropriate app _(ie. reorientation-ci)_.

3. In the popup, make sure the correct next stage is selected __(ie. reorientation-qa)_. Watch out with multiple further stages to make sure you remove (with the X) the ones you don't want to promote. You can then click on `promote`.

That's it! the next stage will redeploy in only a few seconds!

_Note that you can add further actions when promoting, before a new release, like database migrations, deploying content to a cdn, etc. This is done via the `Procfile`. You can read more about it [here](https://devcenter.heroku.com/articles/procfile). For now no further steps are used beside db migrations._

## How to calculate the amount of releases
We have build a small rudimentary script in order to query Heroku's API to gather the amount of releases in an environment.

For **CI releases**, we want to observe how many shippable pieces of software we continuously integrate to the project. For this environment, configuration variable changes are excluded, as we often play around a lot with them.

For **Production releases**, we want to know each deployment that we "shipped" to our clients.
### How the script works
The script is in two phases. First, gather a json payload of all releases done for the environment. Then, the script will parse required details and count the amount of releases according to the criteria.
#### Prerequisites
You will need at the minimum an heroku's api authorization bearer token that have access to the environment you wish to query. This is the `API_TOKEN_HERE` parameter used in the commands bellow.
You can get it in Heroku's settings of your account in the ui (face icon top right -> Account settings -> Applications tab -> Authorizations section -> Create Authorization) or with a command by following the [documentation](https://devcenter.heroku.com/articles/platform-api-quickstart).
You also need to be able to do a `curl`, or transform the commands bellow for your favorite tool.

**Important: Remember to never leak, commit or save in any shared file/location any of Heroku's api key, token, ids, etc. These must be handled like secured secrets.**
#### Using the script
**Phase 1, gather releases**

1. Use the Heroku api to get the appropriate application ID.
Use the following command with you api token (obtained in the prerequisites) at the end instead of `API_TOKEN_HERE`: 

`curl -nX GET https://api.heroku.com/apps -H "Accept: application/vnd.heroku+json; version=3" -H "Authorization: Bearer API_TOKEN_HERE"`

Make sure you grab the "id" at the first level of each json object response (not the ID of the stack for example).
You can save that app ID, it will be useful for further runs.

2. Get and save all releases of an app ID:
Use this command, with token and replacing the `APP_ID_HERE` in the url:

`curl https://api.heroku.com/apps/APP_ID_HERE/releases -H "Accept: application/vnd.heroku+json; version=3" -H "Authorization: Bearer API_TOKEN_HERE" -H "Range: id ..; max=1000;" > responseProd.json`

Specify a different filename if you don't want to overwrite. We suggest `responseCi.json` and `responseProd.json` as defaults. It must match the one specified in the configuration part of the script.

**Phase 2, run script**

1. The script is located here : `/setup/releaseCalculator/release_calculator_prod.jd`. Open it to edit it.
2. Set the `env` variable to target the proper env, in the configuration section on top. For now we support `CI` or `PROD`.
TODO: In the future, we could pass these as script parameters instead of modifying config there.
3. Make sure the file names bellow that match your responses.
4. Run the script in a windows command prompt using : `node release_calculator_prod.js`.

It will list all releases, and at the end send a summary with:
* The total amount of releases
* The amount of config changes from the total
* The amount of code deploys from the total

You can then use these metrics! Update them in Stat-Elite!

_Note that there is a limit to the amount of releases that heroku supply. We might hit a barrier when reaching 1000 deploys._