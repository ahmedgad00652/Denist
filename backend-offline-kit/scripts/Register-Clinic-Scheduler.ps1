#Requires -Version 5.1
<#
.SYNOPSIS
  Optional: registers the framework scheduler as a Windows task running
  `schedule:run` every minute. Start-Clinic.ps1 already runs `schedule:work`
  as a background process. Use one or the other, not both.
#>
[CmdletBinding()]
param([string]$InstallPath = 'C:\DentalPro')
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$apiDir = Join-Path $InstallPath 'api'
$exe = Join-Path $apiDir 'dentalpro-backend.exe'
if (-not (Test-Path $exe)) { throw "Backend binary not found: $exe" }
$action = New-ScheduledTaskAction -Execute $exe -Argument 'schedule:run' -WorkingDirectory $apiDir
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 1) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 2)
Register-ScheduledTask -TaskName 'DentalPro Laravel Rust Scheduler' -Action $action -Trigger $trigger -Settings $settings -Description 'Run Laravel Rust scheduled tasks every minute (optional replacement for schedule:work).' -Force | Out-Null
Write-Host 'Scheduler task registered every minute.' -ForegroundColor Green
Write-Warning 'Start-Clinic.ps1 already starts schedule:work. Remove that line or skip this task to avoid running the scheduler twice.'
