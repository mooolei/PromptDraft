$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing

$sizes=16,20,24,32,40,48,64,96,128,256
$out=[IO.BinaryWriter]::new([IO.File]::Create((Join-Path $PSScriptRoot 'Folio.ico')))
$out.Write([uint16]0);$out.Write([uint16]1);$out.Write([uint16]$sizes.Length)
$offset=6+16*$sizes.Length
$chunks=[Collections.Generic.List[byte[]]]::new()
foreach($z in $sizes){
    $b=[Drawing.Bitmap]::new($z,$z)
    $g=[Drawing.Graphics]::FromImage($b);$g.SmoothingMode='AntiAlias';$g.PixelOffsetMode='HighQuality'
    $g.ScaleTransform($z/128.0,$z/128.0)
    $path=[Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddArc(2,2,56,56,180,90);$path.AddArc(70,2,56,56,270,90);$path.AddArc(70,70,56,56,0,90);$path.AddArc(2,70,56,56,90,90);$path.CloseFigure()
    $brush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#242522'))
    $g.FillPath($brush,$path)
    $letter=[Drawing.Drawing2D.GraphicsPath]::new()
    $face=[Drawing.FontFamily]::new("Georgia")
    $letter.AddString("F",$face,3,102,[Drawing.PointF]::new(0,0),[Drawing.StringFormat]::GenericTypographic)
    $bounds=$letter.GetBounds()
    $scale=74.0/$bounds.Height
    $mat=[Drawing.Drawing2D.Matrix]::new([single]$scale,0,0,[single]$scale,[single](18-$bounds.X*$scale),[single](27-$bounds.Y*$scale))
    $letter.Transform($mat)
    $brush.Color=[Drawing.ColorTranslator]::FromHtml('#fffef8')
    $g.FillPath($brush,$letter)
    $brush.Color=[Drawing.ColorTranslator]::FromHtml('#d99177')
    $g.FillEllipse($brush,80,82,19,19)
    $mat.Dispose();$letter.Dispose();$face.Dispose()
    $stream=[IO.MemoryStream]::new();$b.Save($stream,[Drawing.Imaging.ImageFormat]::Png);$data=$stream.ToArray()
    $chunks.Add($data);$out.Write([byte]($z%256));$out.Write([byte]($z%256));$out.Write([uint16]0);$out.Write([uint16]1);$out.Write([uint16]32);$out.Write([int]$data.Length);$out.Write([int]$offset);$offset+=$data.Length
    $stream.Dispose();$brush.Dispose();$path.Dispose();$g.Dispose();$b.Dispose()
}
foreach($chunk in $chunks){$out.Write($chunk)}
$out.Dispose()