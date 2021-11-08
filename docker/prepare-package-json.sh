#!/bin/bash

VERSION="docker"

# Check if Gitlab CI is running this script
if [ "${CI}" = true ]; then
    VERSION=${CI_COMMIT_TAG}
fi

sed -i 's;"version": ".*";"version": "'"${VERSION}"'";' ../package.json
sed -i 's;releaseDate: string = ".*";releaseDate: string = "'"$(date --iso-8601)"'";' ../src/versions.ts
