@echo off
rem CV-017.DS-002.TS-2: the `mirror` command of the Core Nautilus embeds, for cmd and PowerShell.
rem It runs the app's own Node on that Core, both found beside this file.
"%~dp0..\node\node.exe" "%~dp0..\node_modules\mirror-mind\bin\mirror.js" %*
