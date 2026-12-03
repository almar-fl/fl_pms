# Restores all SMS files from SMS_Backup_PreDisable back to the application root.
$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = Split-Path -Parent $scriptDir

$restoreMap = @{
    "Web.config.bak"                                  = "Web.config"
    "Views\Utilities\SMSCentral.cshtml"               = "Views\Utilities\SMSCentral.cshtml"
    "Views\Shared\PrivateLayout.cshtml"               = "Views\Shared\PrivateLayout.cshtml"
    "ViewModels\Utilities\SmsCentralViewModel.js"     = "ViewModels\Utilities\SmsCentralViewModel.js"
    "ViewModels\Utilities\SmsCentralViewModel.min.js" = "ViewModels\Utilities\SmsCentralViewModel.min.js"
}

foreach ($entry in $restoreMap.GetEnumerator()) {
    $src = Join-Path $scriptDir $entry.Key
    $dst = Join-Path $rootDir $entry.Value
    if (-not (Test-Path $src)) {
        throw "Backup file missing: $src"
    }
    Copy-Item -Path $src -Destination $dst -Force
    Write-Output "Restored: $($entry.Value)"
}

Write-Output "SMS operations restored successfully. Recycle the IIS App Pool if needed."
