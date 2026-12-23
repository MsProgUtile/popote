Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
$encodedPath = Join-Path $projectRoot 'private\food-grid.b64'
$sheetPath = Join-Path $projectRoot 'private\food-grid.png'
if (Test-Path -LiteralPath $encodedPath) {
    [System.IO.File]::WriteAllBytes($sheetPath, [Convert]::FromBase64String([System.IO.File]::ReadAllText($encodedPath)))
}
$sheet = [System.Drawing.Bitmap]::new($sheetPath)
$names = @('cocotte-mer','dahl-coco','lasagnes-poulet','mousse-chocolat','oeufs-mimosa','rillettes-thon','saumon-poireaux','soupe-coco-crevettes','boeuf-bourguignon')
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$parameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
$parameters.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality,[long]90)
try {
    for ($cell=0; $cell -lt $names.Count; $cell++) {
        $column=$cell % 3; $row=[Math]::Floor($cell / 3)
        $left=[int][Math]::Round($column * $sheet.Width / 3.0)
        $top=[int][Math]::Round($row * $sheet.Height / 3.0)
        $right=[int][Math]::Round(($column+1) * $sheet.Width / 3.0)
        $bottom=[int][Math]::Round(($row+1) * $sheet.Height / 3.0)
        $tile=$sheet.Clone([System.Drawing.Rectangle]::new($left,$top,$right-$left,$bottom-$top),$sheet.PixelFormat)
        try { $tile.Save((Join-Path $projectRoot ('public\dish-'+$names[$cell]+'.jpg')),$encoder,$parameters) }
        finally { $tile.Dispose() }
    }
} finally { $parameters.Dispose();$sheet.Dispose() }
Write-Output '9 illustrations extraites de la planche générée, sans retouche du contenu.'
