#Requires -Version 5.1
<#
.SYNOPSIS
  Registers scheduled tasks for encrypted local backups (every 4 hours) and,
  when a destination is given, offsite sync (every 15 minutes).
#>
[CmdletBinding()]
param(
  [string]$InstallPath = 'C:\DentalPro',
  [string]$DestinationDir = '',
  [string]$GcsBucket = '',
  [int]$BackupEveryHours = 4
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$backup = Join-Path $InstallPath 'scripts\Backup-Now.ps1'
if (-not (Test-Path $backup)) { throw "Backup script not found: $backup" }
$backupAction = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$backup`" -InstallPath `"$InstallPath`""
$backupTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(3) -RepetitionInterval (New-TimeSpan -Hours $BackupEveryHours) -RepetitionDuration (New-TimeSpan -Days 3650)
$backupSettings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 10)
Register-ScheduledTask -TaskName 'DentalPro Local Encrypted Backup' -Action $backupAction -Trigger $backupTrigger -Settings $backupSettings -Description 'Create an encrypted local PostgreSQL backup in backup\outbox.' -Force | Out-Null
Write-Host "Local encrypted backup task registered every $BackupEveryHours hour(s)." -ForegroundColor Green

if ($DestinationDir -or $GcsBucket) {
  $sync = Join-Path $InstallPath 'scripts\Sync-Backups.ps1'
  if (-not (Test-Path $sync)) { throw "Sync script not found: $sync" }
  $syncArgs = "-NoProfile -ExecutionPolicy Bypass -File `"$sync`" -InstallPath `"$InstallPath`""
  if ($DestinationDir) { $syncArgs += " -DestinationDir `"$DestinationDir`"" }
  if ($GcsBucket) { $syncArgs += " -GcsBucket `"$GcsBucket`"" }
  $syncAction = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $syncArgs
  $syncTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(8) -RepetitionInterval (New-TimeSpan -Minutes 15) -RepetitionDuration (New-TimeSpan -Days 3650)
  $syncSettings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 5)
  Register-ScheduledTask -TaskName 'DentalPro Offsite Backup Sync' -Action $syncAction -Trigger $syncTrigger -Settings $syncSettings -Description 'Upload encrypted backup files to the offsite destination when internet is available.' -Force | Out-Null
  Write-Host 'Offsite backup sync task registered every 15 minutes.' -ForegroundColor Green
} else {
  Write-Host 'No offsite destination given. Re-run with -DestinationDir or -GcsBucket to enable uploads.'
}
