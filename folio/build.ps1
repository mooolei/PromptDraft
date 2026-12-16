param([switch]$Offline)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
& (Join-Path $root 'scripts\restore.ps1') -Offline:$Offline

# The classic app and Folio share Markdig, but only Folio needs the WebView2 SDK.
$version = '1.0.2903.40'
$digest = 'ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74'
$archive = Join-Path $root ".cache\webview2-$version.nupkg"
if (!(Test-Path -LiteralPath $archive) -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $digest) {
    if ($Offline) { throw "Missing or invalid WebView2 SDK cache: $archive" }
    $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $url -OutFile "$archive.pending" -UseBasicParsing
    if ((Get-FileHash -LiteralPath "$archive.pending" -Algorithm SHA256).Hash -ne $digest) {
        throw 'WebView2 SDK package checksum mismatch.'
    }
    Move-Item -LiteralPath "$archive.pending" -Destination $archive -Force
}

$output = Join-Path $root '.build\folio'
New-Item -ItemType Directory -Path $output -Force | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
$package = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    foreach ($path in @(
        'lib/net462/Microsoft.Web.WebView2.Core.dll'
        'lib/net462/Microsoft.Web.WebView2.WinForms.dll'
        'runtimes/win-x64/native/WebView2Loader.dll'
    )) {
        $entry = $package.GetEntry($path)
        if (!$entry) { throw "SDK entry missing: $path" }
        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Join-Path $output $entry.Name), $true)
    }
} finally { $package.Dispose() }

$dependencies = Get-Content -Raw -LiteralPath "$root\dependencies.lock.json" | ConvertFrom-Json
foreach ($item in $dependencies) {
    Copy-Item -LiteralPath (Join-Path "$root\vendor" $item.file) -Destination $output -Force
}
foreach ($file in @('LICENSE','THIRD_PARTY_NOTICES.txt')) {
    Copy-Item -LiteralPath (Join-Path $root $file) -Destination $output -Force
}
foreach ($file in @('index.html','excerpts.js','studio.css','studio.js','WebView2-LICENSE.txt','WebView2-NOTICE.txt','README.md')) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $output -Force
}
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$compilerArgs = @(
    '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001',
    "/out:$output\Folio5.exe", "/win32icon:$PSScriptRoot\Folio.ico",
    '/reference:System.Windows.Forms.dll', '/reference:System.Drawing.dll',
    '/reference:System.Web.Extensions.dll', "/reference:$output\Markdig.dll",
    "/reference:$output\Microsoft.Web.WebView2.Core.dll",
    "/reference:$output\Microsoft.Web.WebView2.WinForms.dll"
)
& $compiler @compilerArgs "$PSScriptRoot\PromptDraft.cs" "$PSScriptRoot\Studio.cs"
if ($LASTEXITCODE -ne 0) { throw 'Folio build failed.' }
Write-Host "Built $output\Folio5.exe"
