$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = Split-Path -Parent $PSScriptRoot
$pluginDir = Join-Path $root 'plugins'
New-Item -ItemType Directory -Force -Path $pluginDir | Out-Null
$items = @(
  @{ name='ViaVersion-5.12.3.jar'; source='modrinth'; id='MBRBVfoZ'; url='https://cdn.modrinth.com/data/P1OZGk5p/versions/MBRBVfoZ/ViaVersion-5.12.3.jar' },
  @{ name='ViaBackwards-5.12.3.jar'; source='modrinth'; id='Z5xofDU6'; url='https://cdn.modrinth.com/data/NpvuJQoq/versions/Z5xofDU6/ViaBackwards-5.12.3.jar' },
  @{ name='ViaRewind-4.2.0.jar'; source='modrinth'; id='EPLCoxMK'; url='https://cdn.modrinth.com/data/TbHIxhx5/versions/EPLCoxMK/ViaRewind-4.2.0.jar' },
  @{ name='Chunky-Paper-1.5.66.jar'; source='modrinth'; id='RBuKjN4k'; url='https://cdn.modrinth.com/data/fALzjamp/versions/RBuKjN4k/Chunky-Paper-1.5.66.jar' },
  @{ name='Geyser-Spigot.jar'; source='geyser'; id='geyser/versions/2.12.1/builds/1317'; url='https://download.geysermc.org/v2/projects/geyser/versions/2.12.1/builds/1317/downloads/spigot' },
  @{ name='floodgate-spigot.jar'; source='geyser'; id='floodgate/versions/2.2.5/builds/141'; url='https://download.geysermc.org/v2/projects/floodgate/versions/2.2.5/builds/141/downloads/spigot' },
  @{ name='GrimAC-2.3.75.jar'; source='modrinth'; id='ffdTOsfX'; url='https://cdn.modrinth.com/data/LJNGWSvH/versions/ffdTOsfX/grimac-bukkit-2.3.75-f319e16.jar' },
  @{ name='SkinsRestorer-15.12.6.jar'; source='modrinth'; id='ziIzW16f'; url='https://cdn.modrinth.com/data/TsLS8Py5/versions/ziIzW16f/SkinsRestorer.jar' }
)

foreach ($item in $items) {
  $target = Join-Path $pluginDir $item.name
  $partial = "$target.part"
  Remove-Item $partial -Force -ErrorAction SilentlyContinue
  Write-Host "Downloading $($item.name)"
  try {
    if ($item.source -eq 'modrinth') {
      $metadata = Invoke-RestMethod -Uri "https://api.modrinth.com/v2/version/$($item.id)" -TimeoutSec 60
      $matchedFiles = @($metadata.files | Where-Object { $_.filename -eq $item.name -and $_.url -eq $item.url })
      if ($matchedFiles.Count -ne 1 -or $matchedFiles[0].hashes.sha512 -notmatch '^[0-9a-fA-F]{128}$') { throw 'Modrinth metadata did not match the pinned file or had no SHA-512.' }
      $expectedHash = $matchedFiles[0].hashes.sha512
      $algorithm = 'SHA512'
      $expectedSize = $matchedFiles[0].size
    } else {
      $metadata = Invoke-RestMethod -Uri "https://download.geysermc.org/v2/projects/$($item.id)" -TimeoutSec 60
      $downloadInfo = $metadata.downloads.spigot
      if (-not $downloadInfo -or $downloadInfo.sha256 -notmatch '^[0-9a-fA-F]{64}$') { throw 'GeyserMC metadata had no SHA-256 for the Spigot download.' }
      $expectedHash = $downloadInfo.sha256
      $algorithm = 'SHA256'
      $expectedSize = $downloadInfo.size
    }

    Invoke-WebRequest -Uri $item.url -OutFile $partial -TimeoutSec 300
    $actual = Get-FileHash -Path $partial -Algorithm $algorithm
    if ($actual.Hash -ne $expectedHash) { throw "Publisher $algorithm check failed." }
    if ($expectedSize -and (Get-Item $partial).Length -ne [long]$expectedSize) { throw 'Publisher file size check failed.' }
    $archive = [System.IO.Compression.ZipFile]::OpenRead($partial)
    try {
      $hasDescriptor = @($archive.Entries | Where-Object { $_.FullName -match '(^|/)(plugin|paper-plugin)\.yml$' }).Count -gt 0
      if (-not $hasDescriptor) { throw 'Plugin descriptor is missing from the archive.' }
      foreach ($entry in $archive.Entries) {
        $stream = $entry.Open()
        try { $stream.CopyTo([System.IO.Stream]::Null) } finally { $stream.Dispose() }
      }
    } finally { $archive.Dispose() }
    Move-Item -Force $partial $target
  } catch {
    Remove-Item $partial -Force -ErrorAction SilentlyContinue
    Write-Host "Download rejected for $($item.name): $_" -ForegroundColor Red
    exit 1
  }
}
