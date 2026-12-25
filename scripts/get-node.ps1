# Used by Install-Casemove.bat. Puts a private copy of Node.js 22 into .tools\node.
# The archive comes from nodejs.org and is checked against the published SHA-256.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$base = 'https://nodejs.org/dist/latest-v22.x'
$tools = Join-Path (Split-Path $PSScriptRoot -Parent) '.tools'
$archive = Join-Path $tools 'node.zip'
$unpacked = Join-Path $tools 'u'
$target = Join-Path $tools 'node'

try {
  New-Item -ItemType Directory -Force -Path $tools | Out-Null
  foreach ($old in @($archive, $unpacked, $target)) {
    if (Test-Path -LiteralPath $old) { Remove-Item -LiteralPath $old -Recurse -Force }
  }

  $list = Join-Path $tools 'SHASUMS256.txt'
  Invoke-WebRequest -UseBasicParsing -Uri "$base/SHASUMS256.txt" -OutFile $list
  $match = Select-String -LiteralPath $list -Pattern '^([0-9a-f]{64})\s+(node-v22\.[0-9.]+-win-x64\.zip)$' | Select-Object -First 1
  if (-not $match) { throw 'The Node.js version list could not be read.' }
  $expected = $match.Matches[0].Groups[1].Value
  $name = $match.Matches[0].Groups[2].Value

  Invoke-WebRequest -UseBasicParsing -Uri "$base/$name" -OutFile $archive
  $actual = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash
  if ($actual -ne $expected) { throw 'The downloaded Node.js file is damaged.' }

  Write-Host 'Unpacking Node.js...'
  Expand-Archive -LiteralPath $archive -DestinationPath $unpacked
  Move-Item -LiteralPath (Join-Path $unpacked ($name -replace '\.zip$', '')) -Destination $target
  Remove-Item -LiteralPath $archive, $unpacked, $list -Recurse -Force
  exit 0
}
catch {
  Write-Host "[ERROR] $($_.Exception.Message)"
  exit 1
}
