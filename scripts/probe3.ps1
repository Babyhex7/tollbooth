$env:GNOROOT="$PWD\_gno_src"; $b="$PWD\_gno_src\examples\gno.land\r\tbtmp"
$tb = (Get-Content r\tollbooth\tollbooth.gno -Raw) -replace 'package tollbooth','package tbtmp'
$rd = (Get-Content r\tollbooth\render.gno -Raw) -replace 'package tollbooth','package tbtmp'
function Lint($r){ Remove-Item $b -Recurse -Force -ErrorAction SilentlyContinue; New-Item -ItemType Directory $b | Out-Null; "module = `"gno.land/r/tbtmp`"`ngno = `"0.9`"" | Set-Content $b\gnomod.toml; $tb | Set-Content $b\x.gno; $r | Set-Content $b\r.gno; Push-Location _gno_src\examples; $o = (..\..\bin\gno.exe lint ./gno.land/r/tbtmp 2>&1 | Select-Object -First 3 | ForEach-Object {"$_"}) -join ' '; Pop-Location; $o }
"full: " + (Lint $rd)
$names = [regex]::Matches($rd,'(?m)^func (\w+)') | ForEach-Object { $_.Groups[1].Value }
foreach($n in $names){ if($n -in 'itoa'){continue}; $c=[regex]::Replace($rd,"(?ms)^func $n\(.*?^}\r?\n",""); "without $n : " + (Lint $c) }
Remove-Item $b -Recurse -Force
