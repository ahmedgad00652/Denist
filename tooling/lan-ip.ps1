$ErrorActionPreference = 'SilentlyContinue'

$ip = Get-NetIPConfiguration |
    Where-Object { $_.IPv4DefaultGateway -ne $null -and $_.NetAdapter.Status -eq 'Up' } |
    Sort-Object { $_.NetAdapter.InterfaceMetric } |
    ForEach-Object { $_.IPv4Address.IPAddress } |
    Where-Object { $_ -notlike '169.254.*' -and $_ -notlike '127.*' } |
    Select-Object -First 1

if (-not $ip) {
    $ip = Get-NetIPAddress -AddressFamily IPv4 |
        Where-Object {
            $_.IPAddress -notlike '127.*' -and
            $_.IPAddress -notlike '169.254.*' -and
            $_.AddressState -eq 'Preferred'
        } |
        Select-Object -First 1 -ExpandProperty IPAddress
}

if ($ip) { Write-Output $ip }
