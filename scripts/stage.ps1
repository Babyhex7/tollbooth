# Stage the project under a real namespace for deployment (gnodev / testnet).
# usage: .\scripts\stage.ps1 -NS g1youraddress
param([Parameter(Mandatory)][string]$NS)
$root = Split-Path $PSScriptRoot -Parent
$ex = "$root\_gno_src\examples\gno.land"
foreach ($d in 'p','r') {
  $dst = "$ex\$d\$NS"
  if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
  New-Item -ItemType Directory $dst | Out-Null
  Get-ChildItem "$root\$d" -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring("$root\$d".Length)
    $out = "$dst$rel"
    New-Item -ItemType Directory (Split-Path $out) -Force | Out-Null
    $t = [IO.File]::ReadAllText($_.FullName)
    $t = $t.Replace('gno.land/p/tollbooth/', "gno.land/p/$NS/").Replace('gno.land/r/tollbooth/', "gno.land/r/$NS/")
    [IO.File]::WriteAllText($out, $t)
  }
}
"staged under $NS"
