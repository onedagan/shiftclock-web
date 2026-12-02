# Renders the PNG icons from the Android adaptive icon geometry
# (res/drawable/ic_launcher_background.xml + ic_launcher_foreground.xml, 108x108 viewport).
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force $out | Out-Null

function C([string]$hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }

function Render([int]$size, [single]$origin, [single]$span, [string]$name) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.PixelOffsetMode = 'HighQuality'
  $g.ScaleTransform($size / $span, $size / $span)
  $g.TranslateTransform(-$origin, -$origin)

  # Background: turquoise (day) left half, night right half
  $full = New-Object System.Drawing.RectangleF(0, -1, 108, 110)
  $day = New-Object System.Drawing.Drawing2D.LinearGradientBrush($full, (C '#5EEAD4'), (C '#14B8A6'), 90)
  $night = New-Object System.Drawing.Drawing2D.LinearGradientBrush($full, (C '#1E293B'), (C '#0F172A'), 90)
  $g.FillRectangle($day, 0, 0, 54, 108)
  $g.FillRectangle($night, 54, 0, 54, 108)

  $white = New-Object System.Drawing.SolidBrush((C '#FFFFFF'))
  $moon = New-Object System.Drawing.SolidBrush((C '#E0E7FF'))
  $dark = New-Object System.Drawing.SolidBrush((C '#0F172A'))

  # Clock ring and ticks
  $ring = New-Object System.Drawing.Pen((C '#FFFFFF'), 4)
  $g.DrawEllipse($ring, 26, 26, 56, 56)
  $tick = New-Object System.Drawing.Pen((C '#FFFFFF'), 2.6)
  $tick.StartCap = 'Round'; $tick.EndCap = 'Round'
  $g.DrawLine($tick, 54, 29.4, 54, 32.8); $g.DrawLine($tick, 54, 75.2, 54, 78.6)
  $g.DrawLine($tick, 29.4, 54, 32.8, 54); $g.DrawLine($tick, 75.2, 54, 78.6, 54)

  # Sun (left half) and moon (right half)
  $g.FillPie($white, 40.4, 40.4, 27.2, 27.2, 90, 180)
  $g.FillPie($moon, 40.4, 40.4, 27.2, 27.2, 270, 180)
  # Bite, clipped to the right half
  $state = $g.Save()
  $g.SetClip((New-Object System.Drawing.RectangleF(54, 0, 54, 108)), 'Intersect')
  $g.FillEllipse($dark, 49.6, 38.7, 22.4, 22.4)
  $g.Restore($state)

  # Stars
  $g.FillEllipse($white, 76.5, 30.5, 3, 3)
  $g.FillEllipse($white, 81.8, 74.8, 2.4, 2.4)
  $g.FillEllipse($white, 85, 51, 2, 2)

  $g.Dispose()
  $bmp.Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}

# iOS / "any" icons show the same area an Android launcher does (centre 72 of 108); maskable keeps more margin.
Render 180 18 72 'apple-touch-icon.png'
Render 192 18 72 'icon-192.png'
Render 512 18 72 'icon-512.png'
Render 512 9 90 'icon-maskable-512.png'
Get-ChildItem $out | Select-Object Name, Length
