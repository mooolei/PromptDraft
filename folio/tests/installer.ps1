# Exercise only fresh, disposable installations on a GitHub-hosted Windows runner.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_ENVIRONMENT -ne 'github-hosted') {
    throw 'This installer test requires a disposable GitHub-hosted runner.'
}
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$version = (Get-Content "$root\.github\folio-version.txt" -Raw).Trim()
$base = "$root\dist\Folio-v$version-windows-x64"
$work = Join-Path $env:RUNNER_TEMP ([Guid]::NewGuid().ToString('N'))
$app = Join-Path $work 'Folio 5'
$portable = Join-Path $work 'portable'
Expand-Archive -LiteralPath "$base.zip" -DestinationPath $portable
function Invoke-FolioInstaller([string]$file, [string[]]$options) {
    $flags = @('/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART') + $options
    $result = Start-Process -FilePath $file -ArgumentList $flags -WindowStyle Hidden -Wait -PassThru
    if ($result.ExitCode -ne 0) { throw "Installer exit code $($result.ExitCode)" }
}
$setupArgs = @('/SP-', "/DIR=""$app""")
Invoke-FolioInstaller "$base-setup.exe" $setupArgs
if (Test-Path -LiteralPath "$app\data") { throw 'User data was distributed' }
foreach ($file in Get-ChildItem -LiteralPath $portable -File) {
    $installed = Get-FileHash -LiteralPath (Join-Path $app $file.Name)
    if ($installed.Hash -ne (Get-FileHash -LiteralPath $file.FullName).Hash) {
        throw "Installer differs from ZIP: $($file.Name)"
    }
}
Write-Host 'All installed files match the portable package.'
New-Item -ItemType Directory -Path "$app\data" | Out-Null
$marker = Join-Path $app 'data\drafts.json'
Set-Content -LiteralPath $marker -Value '{"Version":1,"Drafts":[],"Categories":["test"]}'
$before = (Get-FileHash -LiteralPath $marker).Hash
Invoke-FolioInstaller "$base-setup.exe" $setupArgs
if ($before -ne (Get-FileHash -LiteralPath $marker).Hash) { throw 'Reinstall changed data' }
Invoke-FolioInstaller "$app\unins000.exe" @()
if ((Test-Path "$app\Folio5.exe") -or $before -ne (Get-FileHash -LiteralPath $marker).Hash) {
    throw 'Uninstall did not remove the application cleanly or changed data'
}
Write-Host 'User data survived reinstall and uninstall.'
