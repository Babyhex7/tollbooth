$env:GNOROOT="$PWD\_gno_src"; $b="$PWD\_gno_src\examples\gno.land\r\tbtmp"
function Probe($name,$code){ Remove-Item $b -Recurse -Force -ErrorAction SilentlyContinue; New-Item -ItemType Directory $b | Out-Null; "module = `"gno.land/r/tbtmp`"`ngno = `"0.9`"" | Set-Content $b\gnomod.toml; $code | Set-Content $b\x.gno; Push-Location _gno_src\examples; $o = (..\..\bin\gno.exe lint ./gno.land/r/tbtmp 2>&1 | Select-Object -First 3 | ForEach-Object {"$_"}) -join ' '; Pop-Location; "$name => [$o]" }
Probe 'imports-only' "package tbtmp`nimport (`n`"chain`"`n`"chain/banker`"`n`"chain/runtime/unsafe`"`n`"time`"`n`"gno.land/p/nt/avl/v0`"`n`"gno.land/p/tollbooth/meter`"`n)`nvar _ = chain.NewCoins`nvar _ = banker.NewBanker`nvar _ = unsafe.OriginSend`nvar _ = time.Now`nvar _ = avl.NewTree`nvar _ = meter.New`n"
Probe 'addr-var' "package tbtmp`nvar admin address = `"g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5`"`nfunc F(cur realm) bool { return cur.Previous().Address() != admin }`n"
Probe 'isvalid' "package tbtmp`nfunc F(a address) bool { return a.IsValid() }`n"
Probe 'const-meter' "package tbtmp`nimport `"gno.land/p/tollbooth/meter`"`nconst d = meter.SecondsPerDay`nfunc F(t int64) int64 { return t / d }`n"
Remove-Item $b -Recurse -Force
