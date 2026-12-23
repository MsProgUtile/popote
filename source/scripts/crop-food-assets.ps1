Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
$sheet = [System.Drawing.Bitmap]::new((Join-Path $projectRoot 'private\food-sheet.png'))
# Extraction technique des 19 vignettes de la planche générée, sans retouche du contenu.
$names = @('blanquette','filet-mignon','fraisier','mafe','pot-au-feu','poulet-curry','rougail','saucisses-chou','tacos','chakchouka','tiramisu','tiramisu-verrines','tarte-normande','riz-au-lait','pains-chocolat','couscous','veloute','gratin','wok')
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$parameters = [System.Drawing.Imaging.EncoderParameters]::new(1)
$parameters.Param[0] = [System.Drawing.Imaging.EncoderParameter]::new([System.Drawing.Imaging.Encoder]::Quality,[long]90)
for ($cell=0; $cell -lt $names.Count; $cell++) {
    $column=$cell % 5; $row=[Math]::Floor($cell / 5)
    $left=[int][Math]::Round($column * $sheet.Width / 5.0)
    $top=[int][Math]::Round($row * $sheet.Height / 4.0)
    $right=[int][Math]::Round(($column+1) * $sheet.Width / 5.0)
    $bottom=[int][Math]::Round(($row+1) * $sheet.Height / 4.0)
    $crop=$sheet.Clone([System.Drawing.Rectangle]::new($left,$top,$right-$left,$bottom-$top),$sheet.PixelFormat)
    $crop.Save((Join-Path $projectRoot ('public\dish-'+$names[$cell]+'.jpg')),$encoder,$parameters)
    $crop.Dispose()
}
$parameters.Dispose();$sheet.Dispose()
