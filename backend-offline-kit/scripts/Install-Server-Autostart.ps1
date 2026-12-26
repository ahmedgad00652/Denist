#Requires -Version 5.1
<#
.SYNOPSIS
  Registers a scheduled task that runs scripts\Start-Clinic.ps1 when the
  server Windows account signs in (the Mini PC should sign in automatically
  at boot with a protected local account).
#>
[CmdletBinding()]
param([string]$InstallPath = 'C:\DentalPro')
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$startScript = Join-Path $InstallPath 'scripts\Start-Clinic.ps1'
if (-not (Test-Path $startScript)) { throw "Start script not found: $startScript" }
$taskName = 'DentalPro Clinic Server'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$startScript`" -InstallPath `"$InstallPath`""
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 2) -ExecutionTimeLimit ([TimeSpan]::Zero)
$principal = New-ScheduledTaskPrincipal -UserId "$($env:USERDOMAIN)\$($env:USERNAME)" -LogonType Interactive -RunLevel Highest
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Start the DentalPro clinic server (containers, API, worker, scheduler) after Windows sign-in.' -Force | Out-Null

Write-Host "Autostart task '$taskName' registered for $($env:USERNAME)." -ForegroundColor Green
Write-Host 'Docker Desktop must be set to start when the user signs in.'
Write-Warning 'The API, queue worker, and scheduler are started by Start-Clinic.ps1. Do not also register Register-Clinic-Scheduler.ps1 unless you remove schedule:work from Start-Clinic.ps1.'
