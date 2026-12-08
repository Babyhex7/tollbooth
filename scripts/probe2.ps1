$env:GNOROOT="$PWD\_gno_src"; $b="$PWD\_gno_src\examples\gno.land\r\tbtmp"
$src = Get-Content r\tollbooth\tollbooth.gno -Raw
$names = [regex]::Matches($src,'(?m)^func (\w+)') | ForEach-Object { $_.Groups[1].Value }
function Lint($code){ Remove-Item $b -Recurse -Force -ErrorAction SilentlyContinue; New-Item -ItemType Directory $b | Out-Null; "module = `"gno.land/r/tbtmp`"`ngno = `"0.9`"" | Set-Content $b\gnomod.toml; ($code -replace 'package tollbooth','package tbtmp') + "`nfunc itoa(n int64) string { return `"`" }`n" | Set-Content $b\x.gno; Push-Location _gno_src\examples; $o = (..\..\bin\gno.exe lint ./gno.land/r/tbtmp 2>&1 | Select-Object -First 2 | ForEach-Object {"$_"}) -join ' '; Pop-Location; $o }
"full: " + (Lint $src)
foreach($n in $names){ $c = [regex]::Replace($src,"(?ms)^func $n\(.*?^}\r?\n",""); "without $n : " + (Lint $c) }
Remove-Item $b -Recurse -Force
