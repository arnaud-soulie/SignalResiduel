# Réduit des images JPEG à une taille donnée (recadrage au centre), avec les outils de Windows.
# Sert à préparer les souvenirs du jeu : ils s'affichent en 480 × 320, inutile d'embarquer plus grand.
#
# Usage (PowerShell, depuis la racine du dépôt) :
#   powershell -File outils/reduire-images.ps1 -Source maquettes/commun/images-sf -Cible src/images/souvenirs
#   (options : -Largeur 480 -Hauteur 320 -Qualite 82)
param(
  [Parameter(Mandatory = $true)][string]$Source,
  [Parameter(Mandatory = $true)][string]$Cible,
  [int]$Largeur = 480,
  [int]$Hauteur = 320,
  [int]$Qualite = 82
)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $Cible | Out-Null
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$Qualite)

Get-ChildItem $Source -Filter *.jpg | ForEach-Object {
  $img = [System.Drawing.Image]::FromFile($_.FullName)
  # Recadrage au centre pour garder les proportions demandées
  $echelle = [Math]::Max($Largeur / $img.Width, $Hauteur / $img.Height)
  $l = [int]($Largeur / $echelle); $h = [int]($Hauteur / $echelle)
  $x = [int](($img.Width - $l) / 2); $y = [int](($img.Height - $h) / 2)
  $bmp = New-Object System.Drawing.Bitmap $Largeur, $Hauteur
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $Largeur, $Hauteur), $x, $y, $l, $h, [System.Drawing.GraphicsUnit]::Pixel)
  $sortie = Join-Path (Resolve-Path $Cible) $_.Name
  $bmp.Save($sortie, $codec, $params)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  Write-Output ("{0} ({1} Ko)" -f $_.Name, [int]((Get-Item $sortie).Length / 1024))
}
