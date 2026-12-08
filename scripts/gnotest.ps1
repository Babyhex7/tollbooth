# Sync project p/ and r/ into the local Gno workspace and run tests.
# usage: .\scripts\gnotest.ps1 [pkg ...]   (default: meter + tollbooth + premiumprompts)
$root = Split-Path $PSScriptRoot -Parent
$ex = "$root\_gno_src\examples\gno.land"
foreach ($d in 'p','r') {
  robocopy "$root\$d" "$ex\$d\tollbooth" /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
}
$env:GNOROOT = "$root\_gno_src"
Push-Location "$root\_gno_src\examples"
$pk = @(if ($args) { $args } else { './gno.land/p/tollbooth/meter','./gno.land/r/tollbooth/tollbooth' })
& "$root\bin\gno.exe" test -v @pk 2>&1 | ForEach-Object { "$_" }
$code = $LASTEXITCODE
Pop-Location
exit $code
