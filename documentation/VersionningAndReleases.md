# Versionning and releasing
Here is the first iteration of the versionning, changelog and release process.

# Version
The current application and API version is the same, specified in the `package.json` file. This version is consumed by the footer of the application. The version number is based on [semVer](https://semver.org/).

# Changelog
The changelog can be found in `CHANGELOG.MD`, at the root of the application. Only the top section, `Changes released (list)`, will be used for now. It will serve as a list of feature merged into master and released on CI (without considering if it's present in DEMO or PROD). The rest is a work in progress.

## Type of changes:
Possible type of changes used in the changelog:

* **Added**
* **Changed**
* **Deprecated**
* **Removed**
* **Fixed**
* **Security**

# Releases
For now, a release is when a change is merged into master. The application/API version must then be incremented according to changes and the changelog must be updated with details of what changed.

_Note: Not every changes impact the application/API version, like modifying developper documentation, DevOPS tools, setup scripts, etc. Think of it as "What impacts may affect any end-user", or "What would be relevant to mention to our directors/clients". If nothing comes to mind, don't increase the version._

## Release script
A small part of the release is automated via new npm script commands: `release` and `postrelease`, part of it using a custom script that can be found at: `/setup/releaseChangelog.js`.

The script will automatically increase the version in the `package.json` file, followed by the creation of a new release change block in the changelog, including the proper new version and current date of the release.

## Typical release/merge process of a feature:

1. A Pull Request is created for the changes I need to merge into master.

2. The **change type** AND the **changes block** description is included at the top of the pull request description on bitbucket. Ex:
```
Type: major/minor/patch
Changes:
* **Removed** : It is no longer possible to register using the old hscm code.
* **Changed** : Some field validations in the login and registration page are now more accurate (ex: enforce an email format as identifier).
* **Added** : Email format is now enforced in the database User schema.
```
_Refer to the type of changes and base your sentences on other examples already present in the changelog._

3. I declare my new Pull Request as ready to be reviewed in a simple Teams message to my development team members.

4. Reviewers approves code, test the feature + **approve the change type and changes description** (specified in the PR description).

5. When ready to merge, the person in charge run the release command:

`npm run release [changeType]`

_Supported `[changeType]` arguments are: `major`, `minor`, `patch`_

ex: `npm run release minor` 
 
6. The person in charge paste the **changes description** approved in the PR at the newly created block, at the top of the changelog's `Changes released (list)` section.

7. Last commit is made in the branch. The merge to master (of the PR) can now occur.

8. If the build passes, apply a **git tag** of the new version on the **master** branch. _(if not, fix the code/build with some hotfix before tagging)_

9. I comment on my Teams message that the Pull Request is merged and available in CI.

**Important notice:**

Steps 5 to 9 must be done in a rather quick succession, as they are now locking process steps: **Only one release process can occur at the same time.** This is in order to avoid that another PR merge increases the version before your changes. 




