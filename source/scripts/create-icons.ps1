Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
foreach ($iconSize in @(192,512)) {
    $bitmap = [System.Drawing.Bitmap]::new($iconSize,$iconSize)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#244d42'))
    $iconScale = $iconSize / 192.0
    $graphics.ScaleTransform($iconScale,$iconScale)
    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml('#faf7f0'),8)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.DrawLine($pen,48,93,144,93)
    $graphics.DrawLine($pen,56,95,56,112)
    $graphics.DrawLine($pen,136,95,136,112)
    $graphics.DrawArc($pen,56,74,80,74,0,180)
    $graphics.DrawLine($pen,43,107,55,107)
    $graphics.DrawLine($pen,137,107,149,107)
    $graphics.DrawBezier($pen,86,73,69,57,102,58,87,42)
    $graphics.DrawBezier($pen,110,73,93,57,126,58,111,42)
    $brush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#e6a16c'))
    $graphics.FillEllipse($brush,137,43,17,17)
    $bitmap.Save((Join-Path $projectRoot "public\icon-$iconSize.png"),[System.Drawing.Imaging.ImageFormat]::Png)
    $brush.Dispose(); $pen.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}
