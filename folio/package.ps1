param([switch]$Offline, [string]$Iscc)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
& (Join-Path $PSScriptRoot 'build.ps1') -Offline:$Offline
$app = Join-Path $root '.build\folio'
$version = (Get-Content -LiteralPath "$root\.github\folio-version.txt" -Raw).Trim()
if ($version -notmatch '^\d+\.\d+\.\d+$' -or
    (Get-Item -LiteralPath "$app\Folio5.exe").VersionInfo.FileVersion -ne "$version.0") {
    throw 'Folio executable and release versions do not match.'
}

# An existing build may have been used for writing. Only copy named runtime files.
$files = @(
    'Folio5.exe', 'index.html', 'studio.js', 'studio.css', 'excerpts.js',
    'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll',
    'WebView2Loader.dll', 'LICENSE', 'THIRD_PARTY_NOTICES.txt',
    'WebView2-LICENSE.txt', 'WebView2-NOTICE.txt', 'README.md'
)
$deps = Get-Content -Raw -LiteralPath "$root\dependencies.lock.json" | ConvertFrom-Json
$files += @($deps | ForEach-Object file)
$stage = Join-Path $root ('.build\folio-package-' + [Guid]::NewGuid().ToString('N'))
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Path $stage, $dist -Force | Out-Null
foreach ($name in $files) {
    if ($name -ne [IO.Path]::GetFileName($name)) { throw "Invalid file name: $name" }
    Copy-Item -LiteralPath (Join-Path $app $name) -Destination $stage
}
$base = "Folio-v$version-windows-x64"
$archive = Join-Path $dist "$base.zip"
Compress-Archive -LiteralPath @($files | ForEach-Object { Join-Path $stage $_ }) -DestinationPath $archive -Force
$archiveInfo = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    if ((Compare-Object $files $archiveInfo.Entries.FullName) -or ($archiveInfo.Entries | Where-Object Length -eq 0)) {
        throw 'Portable archive is incomplete or contains unexpected files.'
    }
} finally { $archiveInfo.Dispose() }

$artifacts = @($archive)
if ($Iscc) {
    $setup = Join-Path $dist "$base-setup.exe"
    & $Iscc /Qp "/DAppVersion=$version" "/DPayload=$stage" "/O$dist" "/F$base-setup" "$PSScriptRoot\setup.iss"
    if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $setup)) { throw 'Folio setup compilation failed.' }
    $artifacts += $setup
}
foreach ($path in $artifacts) {
    $hash = (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant()
    $line = "$hash  $([IO.Path]::GetFileName($path))"
    Set-Content -LiteralPath "$path.sha256" -Value $line -Encoding ascii
    Write-Host $line
}
