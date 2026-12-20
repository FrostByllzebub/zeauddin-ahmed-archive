param([Parameter(Mandatory=$true)][string]$Fixture)
if (-not (Test-Path -LiteralPath $Fixture)) { exit 0 }
$resolvedFixture = (Resolve-Path -LiteralPath $Fixture -ErrorAction Stop).Path
$resolvedTemp = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath()).TrimEnd([char]'\')
if ((Split-Path -Parent $resolvedFixture) -ne $resolvedTemp -or -not (Split-Path -Leaf $resolvedFixture).StartsWith('zea-browser-e2e-')) { throw 'Refusing a non-fixture target' }
Remove-Item -LiteralPath $resolvedFixture -Recurse -Force -ErrorAction Stop
