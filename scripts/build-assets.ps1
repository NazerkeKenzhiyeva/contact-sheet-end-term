param(
  [Parameter(Mandatory = $true)] [string] $AfterHours,
  [Parameter(Mandatory = $true)] [string] $FirstLight,
  [Parameter(Mandatory = $true)] [string] $StudioObjects,
  [Parameter(Mandatory = $true)] [string] $BlueHour
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$photos = Join-Path $root 'public/photos'
$icons = Join-Path $root 'public/icons'
New-Item -ItemType Directory -Path $photos, $icons -Force | Out-Null

$files = @($AfterHours, $FirstLight, $StudioObjects, $BlueHour)
$keys = @('after-hours', 'first-light', 'studio-objects', 'blue-hour')
$metadata = node --input-type=module -e "import {photos} from './domain/photos.js'; console.log(JSON.stringify(photos.map(p=>p.orientation)))" | ConvertFrom-Json
for ($group = 0; $group -lt 4; $group++) {
  $sheet = [System.Drawing.Bitmap]::new((Resolve-Path -LiteralPath $files[$group]).Path)
  for ($index = 0; $index -lt 25; $index++) {
    $col = $index % 5
    $row = [math]::Floor($index / 5)
    $x = [math]::Floor($col * $sheet.Width / 5) + 2
    $y = [math]::Floor($row * $sheet.Height / 5) + 2
    $w = [math]::Floor(($col + 1) * $sheet.Width / 5) - $x - 2
    $h = [math]::Floor(($row + 1) * $sheet.Height / 5) - $y - 2
    switch ($metadata[$group * 25 + $index]) {
      'Portrait' { $adjusted = [math]::Round($h * .8); $x += [math]::Floor(($w - $adjusted) / 2); $w = $adjusted }
      'Landscape' { $adjusted = [math]::Round($w * .76); $y += [math]::Floor(($h - $adjusted) / 2); $h = $adjusted }
    }
    $crop = [System.Drawing.Rectangle]::new($x, $y, $w, $h)
    $photo = $sheet.Clone($crop, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $name = '{0}-{1:00}.jpg' -f $keys[$group], ($index + 1)
    $photo.Save((Join-Path $photos $name), [System.Drawing.Imaging.ImageFormat]::Jpeg)
    $photo.Dispose()
  }
  $sheet.Dispose()
}

foreach ($size in 192, 512) {
  $bitmap = [System.Drawing.Bitmap]::new($size, $size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.ScaleTransform($size / 192.0, $size / 192.0)
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#9f3229'))
  $pen = [System.Drawing.Pen]::new([System.Drawing.Color]::White, 7)
  $graphics.DrawRectangle($pen, 43, 67, 106, 70)
  $graphics.DrawLine($pen, 65, 66, 75, 52)
  $graphics.DrawLine($pen, 75, 52, 115, 52)
  $graphics.DrawLine($pen, 115, 52, 126, 66)
  $graphics.DrawEllipse($pen, 80, 86, 31, 31)
  $bitmap.Save((Join-Path $icons "contact-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $pen.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}
