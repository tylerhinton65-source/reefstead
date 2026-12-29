# Gone to Atlantis for Windows

The app is a small shell (Electron 45.8.2). The game itself is **not** inside it: each time the app opens, it checks the `main` branch of this repo and downloads the newest game files. So pushing to `main` is all it takes to update the PC. If there is no internet, it plays the last version it has.

- Only changed files are downloaded. Each request is retried, and an interrupted download carries on next time. Pictures and other loose files in the top folder of the repo are never downloaded.
- It never waits long: about 7 to 12 seconds for the check, 25 seconds without progress while downloading. Then the version already here opens, and `log.txt` says where it stopped. F5 while it checks or downloads skips the wait.
- The menus show which version is running (`js/fresh.js`), in yellow when a newer one is out.
- The game is saved before a check. The side buttons of a mouse (back and forward) do nothing: back once showed the old "Checking" page, where nothing was running.
- F5 checks for a newer version, F11 is full screen, F3 shows the frame rate, F12 opens developer tools.
- Open it from a shortcut. `Reefstead.exe` copied out of its folder does nothing at all when opened, because the files beside it are missing.
- Saves and `log.txt` (errors, update results) are in `%APPDATA%\Reefstead`.
- If `main` is broken, fix or revert it and press F5.

## Files
- `main.js` window, keys, closing. `update.js` finds and checks downloads. `preload.js` gives the page `desktop.full()` and `desktop.quit()`.
- `discord.js` shows the game on the player's Discord profile through the Discord app on the same computer. The lines, the Application ID and the off switch are in `js/game/discord.js`, so those change with a normal update. The picture is the art asset `porthole` on Discord's developer site.
- `offline/` three.js r160 and the Saira font. The game's web links to these are swapped for the local copies. If the three.js version in `index.html` changes, change it here and in `update.js` too.
- `icon.svg` is the source of `icon.ico`.

Folders named `desktop`, `tests`, `tools` and `docs` are never downloaded by the app.

## Rebuilding the shell
Only needed when files in this folder change. Run `bash desktop/build.sh OUTPUT_FOLDER` on Linux, macOS or WSL, with Node installed. Copy the result to the PC. It is not signed, so Windows may show a warning when the file came from the internet.
