$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = "D:\앱테크\products\api-kshield-guardrail"
$assetsDir = Join-Path $root "store-assets"
$distDir = Join-Path $root "dist"
New-Item -ItemType Directory -Force $assetsDir, $distDir | Out-Null

function Draw-RoundedRect($g, $brush, $x, $y, $w, $h, $r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  $g.FillPath($brush, $path)
  $path.Dispose()
}

# 1. Logo 512x512
$bmpLogo = New-Object System.Drawing.Bitmap(512, 512)
$g = [System.Drawing.Graphics]::FromImage($bmpLogo)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Point(0, 0)),
  (New-Object System.Drawing.Point(512, 512)),
  [System.Drawing.Color]::FromArgb(15, 23, 42),
  [System.Drawing.Color]::FromArgb(30, 27, 75)
)
$g.FillRectangle($bgBrush, 0, 0, 512, 512)

$shieldBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Point(96, 60)),
  (New-Object System.Drawing.Point(416, 440)),
  [System.Drawing.Color]::FromArgb(14, 165, 233),
  [System.Drawing.Color]::FromArgb(99, 102, 241)
)
$shieldPts = @(
  (New-Object System.Drawing.Point(256, 66)),
  (New-Object System.Drawing.Point(412, 126)),
  (New-Object System.Drawing.Point(392, 312)),
  (New-Object System.Drawing.Point(256, 442)),
  (New-Object System.Drawing.Point(120, 312)),
  (New-Object System.Drawing.Point(100, 126))
)
$g.FillPolygon($shieldBrush, $shieldPts)

$innerBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(225, 11, 17, 32))
$innerPts = @(
  (New-Object System.Drawing.Point(256, 98)),
  (New-Object System.Drawing.Point(382, 146)),
  (New-Object System.Drawing.Point(366, 298)),
  (New-Object System.Drawing.Point(256, 404)),
  (New-Object System.Drawing.Point(146, 298)),
  (New-Object System.Drawing.Point(130, 146))
)
$g.FillPolygon($innerBrush, $innerPts)

$sf = New-Object System.Drawing.StringFormat
$sf.Alignment = [System.Drawing.StringAlignment]::Center
$sf.LineAlignment = [System.Drawing.StringAlignment]::Center
$fontBig = New-Object System.Drawing.Font("Segoe UI", 118, [System.Drawing.FontStyle]::Bold)
$fontSub = New-Object System.Drawing.Font("Segoe UI", 28, [System.Drawing.FontStyle]::Bold)
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$cyanBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(56, 189, 248))
$g.DrawString("K", $fontBig, $whiteBrush, (New-Object System.Drawing.RectangleF(0, 115, 512, 190)), $sf)
$g.DrawString("SHIELD API", $fontSub, $cyanBrush, (New-Object System.Drawing.RectangleF(0, 295, 512, 60)), $sf)
$bmpLogo.Save((Join-Path $assetsDir "logo-512x512.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmpLogo.Dispose()

# 2. Banner 1200x630
$bmpBanner = New-Object System.Drawing.Bitmap(1200, 630)
$g2 = [System.Drawing.Graphics]::FromImage($bmpBanner)
$g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g2.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
$bg2 = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Point(0, 0)),
  (New-Object System.Drawing.Point(1200, 630)),
  [System.Drawing.Color]::FromArgb(11, 17, 32),
  [System.Drawing.Color]::FromArgb(30, 27, 75)
)
$g2.FillRectangle($bg2, 0, 0, 1200, 630)

$cardBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(200, 17, 24, 39))
Draw-RoundedRect $g2 $cardBrush 56 56 1088 518 24

$fTitle = New-Object System.Drawing.Font("Segoe UI", 48, [System.Drawing.FontStyle]::Bold)
$fDesc = New-Object System.Drawing.Font("Segoe UI", 22, [System.Drawing.FontStyle]::Regular)
$fTag = New-Object System.Drawing.Font("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(148, 163, 184))
$greenBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(34, 197, 94))
$indigoBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(129, 140, 248))

$g2.DrawString("K-Shield AI Guardrail & APAC PII API", $fTitle, $whiteBrush, 96, 110)
$g2.DrawString("Sub-5ms Zero-Retention Security for KR PIPA, JP APPI, SG PDPA & MCP Agents", $fDesc, $mutedBrush, 98, 198)

$pillBrush1 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(40, 34, 197, 94))
$pillBrush2 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(40, 56, 189, 248))
$pillBrush3 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(40, 129, 140, 248))
Draw-RoundedRect $g2 $pillBrush1 98 280 280 54 14
Draw-RoundedRect $g2 $pillBrush2 400 280 320 54 14
Draw-RoundedRect $g2 $pillBrush3 742 280 350 54 14

$g2.DrawString("Real Checksum PII", $fTag, $greenBrush, 132, 293)
$g2.DrawString("KR/EN Prompt Firewall", $fTag, $cyanBrush, 428, 293)
$g2.DrawString("MCP Poisoning Auditor", $fTag, $indigoBrush, 774, 293)

$g2.DrawString("RapidAPI Hub: Free / $19.99 Pro / $99.99 Ultra / $299 Mega", $fDesc, $whiteBrush, 98, 405)
$g2.DrawString("x402 Protocol: $0.002 USDC/call on Base (0% Fee)  |  Cloudflare Workers Edge", $fDesc, $cyanBrush, 98, 460)

$bmpBanner.Save((Join-Path $assetsDir "rapidapi-banner-1200x630.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g2.Dispose(); $bmpBanner.Dispose()

# 3. Build clean v1.0.0 release zip
$zipPath = Join-Path $distDir "kshield-api-v1.0.0.zip"
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
$stageDir = Join-Path $distDir "_stage"
if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
New-Item -ItemType Directory -Force $stageDir | Out-Null

$copyItems = @(
  "package.json",
  "wrangler.toml",
  "README.md",
  "RAPIDAPI_LISTING.md",
  "PRIVACY_POLICY.md",
  "LIVE_VERIFICATION_REPORT.md",
  "src",
  "openapi",
  "public",
  "test",
  "scripts",
  "store-assets"
)
foreach ($item in $copyItems) {
  $srcPath = Join-Path $root $item
  if (Test-Path $srcPath) {
    Copy-Item -Path $srcPath -Destination (Join-Path $stageDir $item) -Recurse -Force
  }
}
Compress-Archive -Path (Join-Path $stageDir "*") -DestinationPath $zipPath -CompressionLevel Optimal
Remove-Item $stageDir -Recurse -Force

$zipInfo = Get-Item $zipPath
Write-Output ("BUILT_ZIP=" + $zipInfo.FullName + " (" + [math]::Round($zipInfo.Length / 1KB, 1) + " KB)")
Get-ChildItem $assetsDir | Select-Object Name, Length
