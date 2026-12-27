#!/usr/bin/env bash
# Builds the Windows app folder. Usage: bash desktop/build.sh OUTPUT_FOLDER
set -euo pipefail
V=45.8.2; HERE=$(cd "$(dirname "$0")" && pwd); OUT=${1:?give an output folder}; W=$(mktemp -d); cd "$W"
B=https://github.com/electron/electron/releases/download/v$V; Z=electron-v$V-win32-x64.zip
curl -fsSLO $B/$Z; curl -fsSLO $B/SHASUMS256.txt; grep " \*$Z\$" SHASUMS256.txt | sha256sum -c -
mkdir el; unzip -q $Z -d el; rm -f el/resources/default_app.asar; npm i --silent resedit@3 >/dev/null
cat > ic.mjs <<'J'
import * as R from 'resedit';import fs from 'fs';
const exe=R.NtExecutable.from(fs.readFileSync('el/electron.exe')),res=R.NtExecutableResource.from(exe),ico=R.Data.IconFile.from(fs.readFileSync(process.argv[2])),g=R.Resource.IconGroupEntry.fromEntries(res.entries)[0];
R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,g.id,g.lang,ico.icons.map(i=>i.data));
const v=R.Resource.VersionInfo.fromEntries(res.entries)[0];v.setStringValues(v.getAllLanguagesForStringValues()[0],{ProductName:'Gone to Atlantis',FileDescription:'Gone to Atlantis',InternalName:'Reefstead',OriginalFilename:'Reefstead.exe'});v.outputToResourceEntries(res.entries);res.outputResource(exe);fs.writeFileSync('el/Reefstead.exe',Buffer.from(exe.generate()));
J
node ic.mjs "$HERE/icon.ico"; rm el/electron.exe
mkdir -p "$OUT" el/resources/app; cp -r "$HERE"/{main.js,update.js,discord.js,preload.js,package.json,icon.ico,offline} el/resources/app/; cp -r el/. "$OUT/"; echo "Built $OUT/Reefstead.exe"
