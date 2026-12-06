$ErrorActionPreference = "Stop"
$project = Join-Path $PWD "finance-os-desktop"
$htmlPath = Join-Path $project "src/index.html"
$html = Get-Content $htmlPath -Raw -Encoding UTF8
$html = $html.Replace("--cyan:#39d8f2;--green:#62e6a5;--purple:#b28aff;--orange:#ffbd69;--red:#ff7185;", "--cyan:#ff7417;--green:#62e6a5;--purple:#7651d6;--orange:#ff8a24;--red:#d51d36;")
$brandCss = @'
/* FINANCE OS 1.4.1 — identidade cromática inspirada na marca */
:root{--brand-orange:#ff7417;--brand-purple:#2d1b78;--brand-red:#d51d36;--brand-orange-soft:#ff741722;--brand-purple-soft:#7651d626}
.brand-mark{background:linear-gradient(135deg,var(--brand-orange) 0 48%,var(--brand-red) 49% 68%,var(--brand-purple) 69% 100%);color:#fff;box-shadow:0 0 24px #ff741733}
.eyebrow{color:var(--brand-orange)}
.nav button:hover,.nav button.active{background:linear-gradient(100deg,var(--brand-purple-soft),var(--brand-orange-soft));color:var(--text)}
.nav button.active{box-shadow:inset 3px 0 var(--brand-orange)}
.stat-icon{background:var(--brand-purple-soft);color:var(--brand-orange)}
.btn.primary{background:linear-gradient(110deg,var(--brand-orange),#ffad45);color:#24123e;box-shadow:0 7px 22px #ff741733}
.btn:hover{border-color:var(--brand-orange)}
.month-select:focus,.field:focus,select:focus,input:focus,textarea:focus{border-color:var(--brand-orange);box-shadow:0 0 0 3px #ff74171a}
.bar{background:linear-gradient(180deg,var(--brand-orange),#d94d16);box-shadow:0 0 16px #ff741722}
.bar.exp{background:linear-gradient(180deg,#8a68e8,var(--brand-purple))}
.dot{background:var(--brand-orange)}.dot.purple{background:#8a68e8}
.pill.paid{border-color:#62e6a5}.pill.pending{border-color:var(--brand-orange)}
.accent-cyan{color:var(--brand-orange)}.accent-purple{color:#9a7af0}.accent-orange{color:#ff9b37}
'@
if (-not $html.Contains("FINANCE OS 1.4.1 — identidade cromática")) {
  $html = $html.Replace("/* FINANCE OS 1.3 — temas */", $brandCss + [Environment]::NewLine + "/* FINANCE OS 1.3 — temas */")
}
$html = $html.Replace('body[data-theme="light"] .btn.primary{background:linear-gradient(110deg,#39c5df,#75a9f4);color:#06111d}', 'body[data-theme="light"] .btn.primary{background:linear-gradient(110deg,#ff7417,#ffad45);color:#24123e}')
$html = $html.Replace('body[data-theme="light"] .nav button:hover,body[data-theme="light"] .nav button.active{background:#e8f3f8;color:#17334a}', 'body[data-theme="light"] .nav button:hover,body[data-theme="light"] .nav button.active{background:linear-gradient(100deg,#eee8ff,#fff0e5);color:#2d1b78}')
Set-Content -Path $htmlPath -Value $html -Encoding UTF8
$packagePath = Join-Path $project "package.json"
$package = Get-Content $packagePath -Raw | ConvertFrom-Json
$package.version = "1.4.1"
$package.description = "FINANCE OS - Identidade visual 1.4.1"
$package.build.publish[0].repo = "finance-os-releases"
$package.scripts.dist = "electron-builder --win nsis --publish always"
$package | ConvertTo-Json -Depth 100 | Set-Content $packagePath -Encoding UTF8
Write-Host "FINANCE OS 1.4.1 preparado."
