param(
    [int]$Port = 8080,
    [string]$RuleName = 'DentalPro LAN (TCP 8080)'
)

$ErrorActionPreference = 'Stop'

# Already allowed?
if (Get-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue) {
    Write-Output 'exists'
    exit 0
}

$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = New-Object Security.Principal.WindowsPrincipal($identity)
$isAdmin = $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    # Ask Windows for elevation once, then run this same script as administrator.
    try {
        $self = $MyInvocation.MyCommand.Path
        $proc = Start-Process -FilePath 'powershell.exe' `
            -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ('"' + $self + '"'), '-Port', "$Port", '-RuleName', ('"' + $RuleName + '"') `
            -Verb RunAs -Wait -PassThru -WindowStyle Hidden
        if ($proc.ExitCode -eq 0) {
            Write-Output 'added'
            exit 0
        }
        Write-Output 'failed'
        exit 1
    } catch {
        Write-Output 'denied'
        exit 1
    }
}

try {
    New-NetFirewallRule -DisplayName $RuleName -Direction Inbound -Action Allow `
        -Protocol TCP -LocalPort $Port -Profile Private, Domain | Out-Null
    Write-Output 'added'
    exit 0
} catch {
    Write-Output 'failed'
    exit 1
}
