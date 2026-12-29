#!/bin/sh

#===How to use===
#Simply call this script with the following command. Adjust and maintain variables bellow if needed.
# Args: -p (authToken) for the Flexera api key, -d (true|false) if we should delete projets before scan (in case of lib removal). This is typically false.
# Command:   bash ./Flexera_scanPrep.sh -p $FLEXERA_API_KEY -d $FLEXERA_DELETE_PROJECTS

#===Pre-req===

#Install npm, this is not needed for the pipeline as it is already installed.
#echo "Setting pre-requisites. Installing rsync..."
#sudo apt-get install npm
#echo "Done."

#===Variables===

#Retrieving arguments
while getopts ":p:d:" option; do
    case "${option}" in
      p )
        #Flexera's API key. This should be set in SECURE env vars of the pipeline and passed as the p argument
        flexeraAPIKey=${OPTARG}
        ;;
      d )
        #Should we delete projects before scan? Set in env vars of the pipeline and passed as the d argument
        deleteProject=${OPTARG}
        ;;
      \? )
        echo "Invalid option: $OPTARG" 1>&2
        exit 1
        ;;
      : )
        echo "Invalid option: $OPTARG requires an argument" 1>&2
        exit 1
        ;;
    esac
done

#Argument validations
#Api key
if [ -z "$flexeraAPIKey" ]
  then
    echo "ERROR: No API key supplied as -p argument. See How to use section. Exiting..."
    exit 1
fi

#Delete value key
if [ -z "$deleteProject" ]
#if [ "$deleteProject" != "true" ] || [ "$deleteProject" != false ];  ######################## Doesn't work at the moment. For now we only check if empty
  then
    echo "ERROR: No valid argument supplied as -d argument. See How to use section. Exiting..."
    exit 1
fi

#Folders configs
flexeraMainOutput="flexera_output"
feOutputName="redirection-fe-latest"
beOutputName="redirection-be-latest"
beFoldersToExclude=".git|.idea|.nyc_output|.vscode|public|node_modules|logs|license-checker-result|flexera_output"
beFilesToExclude="sonar.json|.env|.env.example|.gitignore"

#Scan configs
feProjectId=344
beProjectId=343
deleteProject=false
expansionLevel=1

#===Prep FE package===
echo "Starting to copy FE files..."
mkdir -p ../$flexeraMainOutput/$feOutputName/public
cp -r ../public ../$flexeraMainOutput/$feOutputName/
echo "Done."
echo "Zipping (.tar.gz) FE files..."
tar -zcf ../$flexeraMainOutput/$feOutputName.tar.gz ../$flexeraMainOutput/$feOutputName
echo "Done."

#===Prep BE package===
echo "Starting to copy BE files..."
shopt -s extglob
mkdir -p ../$flexeraMainOutput/$beOutputName
echo "Excluding folders: " $beFoldersToExclude
echo "Excluding files: " $beFilesToExclude
cp -r ../!($beFoldersToExclude|$beFilesToExclude) ../$flexeraMainOutput/$beOutputName
echo "Done."

#TODO: npm not working with WSL 1 if running locally... Pause process for now
#Use this in powershell instead, from the be output location:  npm install --only=production --ignore-scripts --no-package-lock --no-optional --no-audits
function pause(){
   read -p "$*"
}

echo "Installing node modules, production libs only (You need npm for this)"
echo "Navigating to output folder first..."
cd ../$flexeraMainOutput/$beOutputName
npm install --only=production --ignore-scripts --no-package-lock --no-optional --no-audits
cd ../../setup
pause "===> Did the NPM install work? Go do it now if not, then press [Enter] key to continue..."
echo "Zipping (.tar.gz) BE files..."
tar -zcf ../$flexeraMainOutput/$beOutputName.tar.gz ../$flexeraMainOutput/$beOutputName
echo "Done."

#===Flexera scans===
#Send files to flexera for scan
#FE
echo "Sending FE bundle to flexera server..."
curl -X POST "https://codeinsight.logibec.com/codeinsight/api/project/uploadProjectCodebase?projectId=$feProjectId&deleteExistingFileOnServer=$deleteProject&expansionLevel=$expansionLevel" -H "accept: application/json" -H "Authorization: Bearer $flexeraAPIKey" -H "content-type: application/octet-stream" --data-binary "@../$flexeraMainOutput/$feOutputName.tar.gz"
echo "Done."
#BE
echo "Sending BE bundle to flexera server..."
curl -X POST "https://codeinsight.logibec.com/codeinsight/api/project/uploadProjectCodebase?projectId=$beProjectId&deleteExistingFileOnServer=$deleteProject&expansionLevel=$expansionLevel" -H "accept: application/json" -H "Authorization: Bearer $flexeraAPIKey" -H "content-type: application/octet-stream" --data-binary "@../$flexeraMainOutput/$beOutputName.tar.gz"
echo "Done."

#Launch scan
#FE
echo "Trigerring FE rescan..."
curl -X POST "https://codeinsight.logibec.com/codeinsight/api/scanResource/projectScan/$feProjectId?fullRescan=true" -H "accept: application/json" -H "Authorization: Bearer $flexeraAPIKey"
echo "Done."
#BE
echo "Trigerring BE rescan..."
curl -X POST "https://codeinsight.logibec.com/codeinsight/api/scanResource/projectScan/$beProjectId?fullRescan=true" -H "accept: application/json" -H "Authorization: Bearer $flexeraAPIKey"
echo "Done."