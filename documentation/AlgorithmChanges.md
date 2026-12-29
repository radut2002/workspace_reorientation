# Detailed process of how to make changes to the medical algorithm or exclusion blocs
Here is the detailed process to handle changes to the medical algorithm.

## Followup and version tracking
When working with the medical algorithm, make sure you always start from the latest version and ask for approval of modification from the doctor.
Also, make sure the latest (modified) algorithm is then updated on the corresponding [protected confluence page](https://loginet.logibec.com/display/REOR/Medical+Algorithm).
An email to the doctor notifying that the changes are ready, with the latest algorithm file as attachment, is also a good practice.

Note that additional validation steps might be needed before injecting the change into production.

## How to execute the script to inject modifications

1. Make sure you use the latest version of the script: i.e: `setup\db_complaints_createMedicalAlgorithm.js`.
2. Promote the application to the appropriate version. If deploying to CI this means merging into master. Otherwise use appropriate Heroku pipeline to deploy.
3. You must use the Azure jumpbox, `reor-jumpbox` to execute the script. Thus, start it and connect to it. (see `DatabaseManagement.md`, section: Access to cloud database instances). Note that you can also execute them directly when working from home.
4. Transfer `setup\db_complaints_createMedicalAlgorithm.js` to the jumpbox if you're using it.
5. Start a Windows command prompt from the directory you placed the file in.
6. Obtain the connection string to the database, either from mLab or the password manager. In mLab, login and select the database to update. The connection string is located in a textbox at the top of the page.  
7. At the end, after the password, add a space than the script name. It should look similar to this:
`mongo ds*****.mlab.com:*****/database-name -u dbconnectUser -p dbConnectpassword db_complaints_createMedicalAlgorithm.js`
*If working in production, make sure the extra parameters like ssl and replica set are added properly to the connection string.
8. Clean-up the files, clear the cmd history, log-off from the VM and shut it down in Azure so it doesn’t waste resources.
9. You're done! Good work, go grab a beer.