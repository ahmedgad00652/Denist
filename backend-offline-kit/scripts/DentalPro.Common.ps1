# Shared helpers for DentalPro server scripts. Dot-source this file.
Set-StrictMode -Version Latest

function New-HexSecret {
  param([int]$Bytes = 32)
  $buffer = New-Object byte[] $Bytes
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($buffer)
  $rng.Dispose()
  return (($buffer | ForEach-Object { $_.ToString('x2') }) -join '')
}

function ConvertFrom-Hex {
  param([string]$Hex)
  $Hex = $Hex.Trim()
  if ($Hex.Length -eq 0 -or ($Hex.Length % 2) -ne 0) { throw 'Invalid hex string.' }
  $bytes = New-Object byte[] ($Hex.Length / 2)
  for ($i = 0; $i -lt $bytes.Length; $i++) {
    $bytes[$i] = [Convert]::ToByte($Hex.Substring($i * 2, 2), 16)
  }
  return ,$bytes
}

function Get-EnvMap {
  param([string]$Path)
  $map = @{}
  if (Test-Path $Path) {
    foreach ($line in Get-Content -Path $Path) {
      if ($line -match '^\s*([^#=]+)=(.*)$') { $map[$matches[1].Trim()] = $matches[2].Trim() }
    }
  }
  return $map
}

function Read-BackupKey {
  param([string]$SecretsDir)
  $keyFile = Join-Path $SecretsDir 'backup.key'
  if (-not (Test-Path $keyFile)) { throw "Backup key missing: $keyFile. Run Generate-Backup-Keys.ps1 first." }
  $bytes = ConvertFrom-Hex (Get-Content $keyFile -Raw)
  if ($bytes.Length -ne 32) { throw 'Backup key must be 32 bytes (64 hex characters).' }
  return ,$bytes
}

# Encrypted backup container: "DPBK1" + 16-byte IV + AES-256-CBC ciphertext + HMAC-SHA256(32).
function Protect-BackupFile {
  param([string]$InPath, [string]$OutPath, [byte[]]$Key)
  $plain = [System.IO.File]::ReadAllBytes($InPath)
  $aes = [System.Security.Cryptography.Aes]::Create()
  $aes.KeySize = 256
  $aes.Mode = [System.Security.Cryptography.CipherMode]::CBC
  $aes.Padding = [System.Security.Cryptography.PaddingMode]::PKCS7
  $aes.Key = $Key
  $aes.GenerateIV()
  $iv = $aes.IV
  $encryptor = $aes.CreateEncryptor()
  $cipher = $encryptor.TransformFinalBlock($plain, 0, $plain.Length)
  $encryptor.Dispose()
  $aes.Dispose()

  $out = New-Object System.IO.MemoryStream
  $header = [System.Text.Encoding]::ASCII.GetBytes('DPBK1')
  $out.Write($header, 0, $header.Length)
  $out.Write($iv, 0, $iv.Length)
  $out.Write($cipher, 0, $cipher.Length)
  $hmac = New-Object System.Security.Cryptography.HMACSHA256 (,$Key)
  $mac = $hmac.ComputeHash($out.ToArray())
  $hmac.Dispose()
  $out.Write($mac, 0, $mac.Length)
  [System.IO.File]::WriteAllBytes($OutPath, $out.ToArray())
  $out.Dispose()
}

function Unprotect-BackupFile {
  param([string]$InPath, [string]$OutPath, [byte[]]$Key)
  $all = [System.IO.File]::ReadAllBytes($InPath)
  if ($all.Length -lt (5 + 16 + 32 + 16)) { throw 'Backup file is too short or damaged.' }
  $bodyLen = $all.Length - 32
  $body = New-Object byte[] $bodyLen
  [Array]::Copy($all, 0, $body, 0, $bodyLen)
  $mac = New-Object byte[] 32
  [Array]::Copy($all, $bodyLen, $mac, 0, 32)
  $hmac = New-Object System.Security.Cryptography.HMACSHA256 (,$Key)
  $expected = $hmac.ComputeHash($body)
  $hmac.Dispose()
  $diff = 0
  for ($i = 0; $i -lt 32; $i++) { $diff = $diff -bor ($expected[$i] -bxor $mac[$i]) }
  if ($diff -ne 0) { throw 'Backup checksum (HMAC) failed. The file is damaged or the key is wrong.' }
  $magic = [System.Text.Encoding]::ASCII.GetString($body, 0, 5)
  if ($magic -ne 'DPBK1') { throw 'Unknown backup format.' }
  $iv = New-Object byte[] 16
  [Array]::Copy($body, 5, $iv, 0, 16)
  $aes = [System.Security.Cryptography.Aes]::Create()
  $aes.KeySize = 256
  $aes.Mode = [System.Security.Cryptography.CipherMode]::CBC
  $aes.Padding = [System.Security.Cryptography.PaddingMode]::PKCS7
  $aes.Key = $Key
  $aes.IV = $iv
  $decryptor = $aes.CreateDecryptor()
  $plain = $decryptor.TransformFinalBlock($body, 21, $body.Length - 21)
  $decryptor.Dispose()
  $aes.Dispose()
  [System.IO.File]::WriteAllBytes($OutPath, $plain)
}

function Get-BytesSha256 {
  param([byte[]]$Bytes)
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try {
    return (($sha.ComputeHash($Bytes) | ForEach-Object { $_.ToString('x2') }) -join '')
  } finally {
    $sha.Dispose()
  }
}

function Assert-SafeArchivePath {
  param([string]$EntryPath)
  if ([string]::IsNullOrWhiteSpace($EntryPath)) { throw 'Empty archive entry path.' }
  if ($EntryPath.StartsWith('/') -or $EntryPath.Contains('\') -or $EntryPath.Contains(':') -or $EntryPath.Contains("`0")) {
    throw "Unsafe archive path: $EntryPath"
  }
  foreach ($part in $EntryPath.Split('/')) {
    if ($part -eq '' -or $part -eq '.' -or $part -eq '..') {
      throw "Disallowed path component in archive: $EntryPath"
    }
  }
}

function Write-Dpar1Entry {
  param([System.IO.Stream]$Stream, [string]$Name, [byte[]]$Data)
  Assert-SafeArchivePath -EntryPath $Name
  $nameBytes = [System.Text.Encoding]::UTF8.GetBytes($Name)
  $nameLenBytes = [BitConverter]::GetBytes([uint32]$nameBytes.Length)
  $dataLenBytes = [BitConverter]::GetBytes([uint64]$Data.Length)
  $Stream.Write($nameLenBytes, 0, 4)
  $Stream.Write($nameBytes, 0, $nameBytes.Length)
  $Stream.Write($dataLenBytes, 0, 8)
  if ($Data.Length -gt 0) { $Stream.Write($Data, 0, $Data.Length) }
}

# Deterministic DPAR1 bundle: "DPAR1\n" + manifest.json + database.dump + files/<relpath> + 0u32 terminator.
function New-Dpar1Bundle {
  param([string]$DumpPath, [string]$StorageDir, [string]$OutPath)
  $dumpBytes = [System.IO.File]::ReadAllBytes($DumpPath)
  $entries = New-Object System.Collections.Generic.List[object]
  $fileMeta = New-Object System.Collections.Generic.List[object]
  [uint64]$filesTotal = 0

  if ($StorageDir -and (Test-Path $StorageDir)) {
    $rootFull = (Resolve-Path $StorageDir).Path.TrimEnd('\', '/')
    $allFiles = Get-ChildItem -Path $rootFull -Recurse -File | Sort-Object FullName
    foreach ($f in $allFiles) {
      if ($f.Attributes -band [System.IO.FileAttributes]::ReparsePoint) { continue }
      $rel = $f.FullName.Substring($rootFull.Length).TrimStart('\', '/').Replace('\', '/')
      Assert-SafeArchivePath -EntryPath $rel
      $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
      $filesTotal += [uint64]$bytes.Length
      $fileMeta.Add([ordered]@{
        path = $rel
        size_bytes = [uint64]$bytes.Length
        sha256 = (Get-BytesSha256 -Bytes $bytes)
      })
      $entries.Add(@{ Name = "files/$rel"; Data = $bytes })
    }
  }

  $manifest = [ordered]@{
    format = 'DPAR1'
    encryption = 'DPBK1 (AES-256-CBC + HMAC-SHA256)'
    created_at_utc = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ')
    database_file = 'database.dump'
    database_sha256 = (Get-BytesSha256 -Bytes $dumpBytes)
    database_bytes = [uint64]$dumpBytes.Length
    includes_files = $true
    file_count = [uint64]$fileMeta.Count
    files_total_bytes = $filesTotal
    files = $fileMeta
  }
  $manifestBytes = [System.Text.Encoding]::UTF8.GetBytes(($manifest | ConvertTo-Json -Depth 6))

  $fs = [System.IO.File]::Create($OutPath)
  try {
    $magic = [System.Text.Encoding]::ASCII.GetBytes("DPAR1`n")
    $fs.Write($magic, 0, $magic.Length)
    Write-Dpar1Entry -Stream $fs -Name 'manifest.json' -Data $manifestBytes
    Write-Dpar1Entry -Stream $fs -Name 'database.dump' -Data $dumpBytes
    foreach ($entry in $entries) {
      Write-Dpar1Entry -Stream $fs -Name $entry.Name -Data $entry.Data
    }
    $zero = [BitConverter]::GetBytes([uint32]0)
    $fs.Write($zero, 0, 4)
  } finally {
    $fs.Dispose()
  }
  return $manifest
}

function Test-IsDpar1File {
  param([string]$Path)
  $fs = [System.IO.File]::OpenRead($Path)
  try {
    if ($fs.Length -lt 6) { return $false }
    $head = New-Object byte[] 6
    $null = $fs.Read($head, 0, 6)
    return ([System.Text.Encoding]::ASCII.GetString($head) -eq "DPAR1`n")
  } finally {
    $fs.Dispose()
  }
}

function Expand-Dpar1Bundle {
  param([string]$ArchivePath, [string]$OutDumpPath, [string]$OutFilesDir = '')
  $all = [System.IO.File]::ReadAllBytes($ArchivePath)
  if ($all.Length -lt 10 -or [System.Text.Encoding]::ASCII.GetString($all, 0, 6) -ne "DPAR1`n") {
    throw 'Not a valid DPAR1 archive.'
  }
  $cursor = 6
  $manifestBytes = $null
  $dumpBytes = $null
  $fileMap = @{}

  while ($true) {
    if ($cursor + 4 -gt $all.Length) { throw 'Truncated DPAR1 entry length.' }
    $nameLen = [BitConverter]::ToUInt32($all, $cursor)
    $cursor += 4
    if ($nameLen -eq 0) { break }
    if ($cursor + $nameLen + 8 -gt $all.Length) { throw 'Truncated DPAR1 entry header.' }
    $name = [System.Text.Encoding]::UTF8.GetString($all, $cursor, [int]$nameLen)
    $cursor += [int]$nameLen
    Assert-SafeArchivePath -EntryPath $name
    $dataLen = [BitConverter]::ToUInt64($all, $cursor)
    $cursor += 8
    if ($cursor + [int64]$dataLen -gt $all.Length) { throw "Truncated DPAR1 entry body: $name" }
    $data = New-Object byte[] ([int]$dataLen)
    if ($dataLen -gt 0) { [Array]::Copy($all, $cursor, $data, 0, [int]$dataLen) }
    $cursor += [int]$dataLen

    if ($name -eq 'manifest.json') { $manifestBytes = $data }
    elseif ($name -eq 'database.dump') { $dumpBytes = $data }
    elseif ($name.StartsWith('files/')) {
      $rel = $name.Substring(6)
      Assert-SafeArchivePath -EntryPath $rel
      $fileMap[$rel] = $data
    } else {
      throw "Unexpected DPAR1 entry: $name"
    }
  }

  if ($null -eq $manifestBytes -or $null -eq $dumpBytes) { throw 'DPAR1 archive missing manifest.json or database.dump.' }
  $manifest = ([System.Text.Encoding]::UTF8.GetString($manifestBytes)) | ConvertFrom-Json
  if ([uint64]$dumpBytes.Length -ne [uint64]$manifest.database_bytes -or (Get-BytesSha256 -Bytes $dumpBytes) -ne $manifest.database_sha256) {
    throw 'Database dump checksum mismatch inside DPAR1 archive.'
  }
  if ([uint64]$fileMap.Count -ne [uint64]$manifest.file_count) {
    throw "Archived file count mismatch: found $($fileMap.Count), manifest says $($manifest.file_count)."
  }

  foreach ($entry in $manifest.files) {
    Assert-SafeArchivePath -EntryPath $entry.path
    if (-not $fileMap.ContainsKey($entry.path)) { throw "Missing archived file: $($entry.path)" }
    $fbytes = $fileMap[$entry.path]
    if ([uint64]$fbytes.Length -ne [uint64]$entry.size_bytes -or (Get-BytesSha256 -Bytes $fbytes) -ne $entry.sha256) {
      throw "Checksum mismatch for archived file: $($entry.path)"
    }
  }

  [System.IO.File]::WriteAllBytes($OutDumpPath, $dumpBytes)
  $restoredFiles = 0
  if ($OutFilesDir) {
    New-Item -ItemType Directory -Path $OutFilesDir -Force | Out-Null
    $rootFull = (Resolve-Path $OutFilesDir).Path.TrimEnd('\', '/')
    foreach ($entry in $manifest.files) {
      $target = [System.IO.Path]::GetFullPath((Join-Path $rootFull $entry.path.Replace('/', '\')))
      if (-not $target.StartsWith($rootFull + '\')) { throw "Refused path outside restore directory: $($entry.path)" }
      $parent = Split-Path $target -Parent
      New-Item -ItemType Directory -Path $parent -Force | Out-Null
      [System.IO.File]::WriteAllBytes($target, $fileMap[$entry.path])
      $restoredFiles++
    }
  }
  return [ordered]@{ Manifest = $manifest; RestoredFiles = $restoredFiles }
}

function Get-CsrfToken {
  param($Session, [string]$BaseUrl)
  $cookie = $Session.Cookies.GetCookies([Uri]$BaseUrl)['XSRF-TOKEN']
  if (-not $cookie) { return $null }
  return [System.Uri]::UnescapeDataString($cookie.Value)
}

function Invoke-DentalProRequest {
  param(
    [string]$BaseUrl,
    [string]$Method = 'GET',
    [string]$Path,
    $Body = $null,
    $Session = $null,
    [string]$CsrfToken = ''
  )
  $headers = @{ 'Accept' = 'application/json'; 'X-Requested-With' = 'XMLHttpRequest' }
  if ($CsrfToken) { $headers['X-XSRF-TOKEN'] = $CsrfToken }
  $params = @{
    Uri = ($BaseUrl.TrimEnd('/') + $Path)
    Method = $Method
    Headers = $headers
    UseBasicParsing = $true
    TimeoutSec = 25
  }
  if ($Session) { $params['WebSession'] = $Session }
  if ($null -ne $Body) {
    $params['ContentType'] = 'application/json'
    $params['Body'] = ($Body | ConvertTo-Json -Depth 6 -Compress)
  }
  return Invoke-WebRequest @params
}

function Get-HttpStatus {
  param([scriptblock]$Call)
  try {
    $response = & $Call
    return [int]$response.StatusCode
  } catch {
    $response = $_.Exception.Response
    if ($response) { return [int]$response.StatusCode }
    return 0
  }
}

# Signs in and returns @{ Session; Csrf; User }. Throws with a clear message on failure.
function Connect-DentalProApi {
  param([string]$BaseUrl, [string]$Email, [string]$Password)
  $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $null = Invoke-DentalProRequest -BaseUrl $BaseUrl -Path '/api/v1/setup/status' -Session $session
  $csrf = Get-CsrfToken -Session $session -BaseUrl $BaseUrl
  $response = Invoke-DentalProRequest -BaseUrl $BaseUrl -Method 'POST' -Path '/api/v1/login' -Body @{ email = $Email; password = $Password } -Session $session -CsrfToken $csrf
  $user = ($response.Content | ConvertFrom-Json).user
  $csrf = Get-CsrfToken -Session $session -BaseUrl $BaseUrl
  return @{ Session = $session; Csrf = $csrf; User = $user }
}
