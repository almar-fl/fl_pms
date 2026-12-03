# SMS Operations Backup & Revert Guide

All SMS operations in this staging deployment were disabled safely while keeping OR/AR posting, Agent/Prospect forms (`ReceiveSmsUpdate` required field), and Email `NotificationTemplate` functionality working.

## What Was Backed Up Here
- `Web.config.bak` -> original `Web.config` (with `SmartMessagingURL`, `SmartMessagingAccount`, and without SMS `denyUrlSequences`)
- `Views/Utilities/SMSCentral.cshtml` -> original SMS Central broadcast UI
- `Views/Shared/PrivateLayout.cshtml` -> original layout without SMS Central sidebar filter
- `ViewModels/Utilities/SmsCentralViewModel.js` -> original Knockout ViewModel
- `ViewModels/Utilities/SmsCentralViewModel.min.js` -> original minified ViewModel

## Option 1: Restore via PowerShell Script (Fastest on IIS Server)
Run from PowerShell inside the site root:
```powershell
powershell -ExecutionPolicy Bypass -File .\SMS_Backup_PreDisable\restore-sms.ps1
```

## Option 2: Restore via Git
A backup branch (`backup/sms-enabled`) and tag (`pre-sms-disable`) point to the exact commit before SMS was disabled:
```powershell
# Restore just the modified files from the backup tag:
git checkout pre-sms-disable -- Web.config Views/Utilities/SMSCentral.cshtml Views/Shared/PrivateLayout.cshtml ViewModels/Utilities/SmsCentralViewModel.js ViewModels/Utilities/SmsCentralViewModel.min.js

# Or revert the entire disable commit cleanly:
git revert HEAD
```

## Option 3: Manual File Copy
Copy each file from `SMS_Backup_PreDisable\` back to its matching path in the site root (renaming `Web.config.bak` back to `Web.config`).
