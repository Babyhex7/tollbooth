# End-to-end test against a local gnodev chain (start gnodev first, see README).
# Uses a throwaway keybase in ./devnode/keys and the public gnodev test1 key.
param([string]$NS = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5")
$root = Split-Path $PSScriptRoot -Parent
$gk = "$root\bin\gnokey.exe"
$kh = "$root\devnode\keys"
$remote = "127.0.0.1:26657"
$pw = "password123"
$pkg = "gno.land/r/$NS/tollbooth"
$script:fails = 0
$inFile = "$root\devnode\stdin.txt"

# Run gnokey feeding LF-only stdin (PowerShell pipes add CRLF which breaks passphrases).
function Gk([string]$stdin, [string[]]$a) {
  [IO.File]::WriteAllText($inFile, $stdin)
  $cmd = "type `"$inFile`" | `"$gk`" " + (($a | ForEach-Object { if ($_ -match '[\s"]') { '"' + $_.Replace('"','\"') + '"' } else { $_ } }) -join ' ') + " 2>&1"
  (cmd /c $cmd) -join "`n"
}
function Addr($name) {
  $o = Gk "" @('list','-home',$kh)
  $m = [regex]::Match($o, "(?m)\d+\. $name \(local\) - addr: (g1\w+)")
  if ($m.Success) { $m.Groups[1].Value } else { $null }
}
New-Item -ItemType Directory $kh -Force | Out-Null
if (-not (Addr 'test1')) {
  # public gnodev dev mnemonic (test1): safe on local chains only, never on real networks
  $m = "source bonus chronic canvas draft south burst lottery vacant surface solve popular case indicate oppose farm nothing bullet exhibit title speed wink action roast"
  Gk "$m`n$pw`n$pw`n" @('add','-recover','test1','-home',$kh,'-insecure-password-stdin') | Out-Null
}
foreach ($n in 'provider','agent') { if (-not (Addr $n)) { Gk "$pw`n$pw`n" @('add',$n,'-home',$kh,'-insecure-password-stdin') | Out-Null } }
$owner = Addr 'test1'; $prov = Addr 'provider'; $agent = Addr 'agent'
"owner=$owner`nprovider=$prov`nagent=$agent"
if (-not ($owner -and $prov -and $agent)) { "key setup failed"; exit 2 }

function Tx($signer, $verb, [string[]]$extra) {
  $a = @('maketx', $verb) + $extra + @('-gas-fee','1000000ugnot','-gas-wanted','50000000','-broadcast','-chainid','dev','-remote',$remote,'-home',$kh,'-insecure-password-stdin',$signer)
  Gk "$pw`n" $a
}
function Call($signer, $func, $fargs, $send) {
  $e = @('-pkgpath',$pkg,'-func',$func)
  foreach ($x in $fargs) { $e += @('-args', "$x") }
  if ($send) { $e += @('-send', $send) }
  Tx $signer 'call' $e
}
# ok => tx must succeed. rejected => contract must abort it (not a tooling error).
function Expect($name, $out, $want) {
  $tooling = $out -match 'USAGE|not found|invalid address|connectex'
  $ok = $out -match 'OK!'
  if ($want -eq 'ok' -and $ok) { "PASS  $name" }
  elseif ($want -eq 'rejected' -and -not $ok -and -not $tooling) { "PASS  $name (rejected by contract)" }
  else { $script:fails++; "FAIL  $name`n" + $out.Substring(0, [Math]::Min(500, $out.Length)) }
}
function Eval($expr) { Gk "" @('query','vm/qeval','-data',"$pkg.$expr",'-remote',$remote) }
function Bal($addr) { $o = Gk "" @('query',"bank/balances/$addr",'-remote',$remote); [regex]::Match($o,'(\d+)ugnot').Groups[1].Value }

Expect "fund provider" (Tx 'test1' 'send' @('-send','20000000ugnot','-to',$prov)) 'ok'
Expect "fund agent"    (Tx 'test1' 'send' @('-send','20000000ugnot','-to',$agent)) 'ok'

Expect "register provider"        (Call 'provider' 'RegisterProvider' @('market','10000') $null) 'ok'
Expect "dup provider rejected"    (Call 'provider' 'RegisterProvider' @('market','10000') $null) 'rejected'
Expect "deposit 5 GNOT"           (Call 'test1' 'Deposit' @() '5000000ugnot') 'ok'
"owner prepaid balance: " + (Eval "BalanceOf(`"$owner`")")
Expect "unauthorized agent rejected" (Call 'agent' 'Charge' @($owner,'market','1','e2e-x') $null) 'rejected'
Expect "authorize agent (30k/call, 50k/day)" (Call 'test1' 'Authorize' @($agent,'30000','50000') $null) 'ok'
Expect "agent charge 2 units"     (Call 'agent' 'Charge' @($owner,'market','2','e2e-1') $null) 'ok'
Expect "per-call cap rejected"    (Call 'agent' 'Charge' @($owner,'market','4','e2e-2') $null) 'rejected'
Expect "replay rejected"          (Call 'agent' 'Charge' @($owner,'market','1','e2e-1') $null) 'rejected'
Expect "charge 3 units (total 50k)" (Call 'agent' 'Charge' @($owner,'market','3','e2e-3') $null) 'ok'
Expect "daily cap rejected"       (Call 'agent' 'Charge' @($owner,'market','1','e2e-4') $null) 'rejected'
$paid = Eval "IsPaid(`"market`",`"e2e-1`",20000)"
if ($paid -match 'true') { "PASS  IsPaid verifies payment on-chain" } else { $script:fails++; "FAIL  IsPaid: $paid" }
$unpaid = Eval "IsPaid(`"market`",`"e2e-4`",1)"
if ($unpaid -match 'false') { "PASS  IsPaid false for unpaid/rejected callID" } else { $script:fails++; "FAIL  IsPaid unpaid: $unpaid" }
Expect "revoke agent"             (Call 'test1' 'Revoke' @($agent) $null) 'ok'
Expect "revoked agent rejected"   (Call 'agent' 'Charge' @($owner,'market','1','e2e-5') $null) 'rejected'
$before = [int64](Bal $prov)
Expect "provider claims earnings" (Call 'provider' 'ClaimEarnings' @() $null) 'ok'
$after = [int64](Bal $prov)
"provider balance: $before -> $after ugnot (earnings 49500 net of 1% fee, minus gas)"
Expect "owner withdraws 1 GNOT"   (Call 'test1' 'Withdraw' @('1000000') $null) 'ok'
Expect "over-withdraw rejected"   (Call 'test1' 'Withdraw' @('999999999999') $null) 'rejected'
"owner prepaid balance left: " + (Eval "BalanceOf(`"$owner`")")
$page = Gk "" @('query','vm/qrender','-data',"${pkg}:u/$owner",'-remote',$remote)
if ($page -match 'data:image/svg\+xml;base64,') { "PASS  user dashboard renders SVG on-chain" } else { $script:fails++; "FAIL  render" }
"`nFAILURES: $($script:fails)"
exit $script:fails
