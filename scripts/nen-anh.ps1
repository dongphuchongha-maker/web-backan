# Nén ảnh bằng thư viện có sẵn của Windows (không cần cài thêm gì).
# Được scripts/them-anh.js gọi; không cần chạy trực tiếp.
# Đầu vào: file JSON gồm các { "vao": "...", "ra": "..." }.
# Mỗi ảnh: xoay đúng chiều theo EXIF, thu về cạnh dài tối đa $CanhDai px,
# lưu JPEG chất lượng $ChatLuong và bỏ toàn bộ thông tin EXIF (vị trí GPS, máy chụp...).
param(
  [Parameter(Mandatory = $true)][string]$DanhSach,
  [int]$CanhDai = 1600,
  [int]$ChatLuong = 78
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$jobs = Get-Content -Raw -Encoding UTF8 $DanhSach | ConvertFrom-Json
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]$ChatLuong)

$xoay = @{
  2 = [System.Drawing.RotateFlipType]::RotateNoneFlipX
  3 = [System.Drawing.RotateFlipType]::Rotate180FlipNone
  4 = [System.Drawing.RotateFlipType]::Rotate180FlipX
  5 = [System.Drawing.RotateFlipType]::Rotate90FlipX
  6 = [System.Drawing.RotateFlipType]::Rotate90FlipNone
  7 = [System.Drawing.RotateFlipType]::Rotate270FlipX
  8 = [System.Drawing.RotateFlipType]::Rotate270FlipNone
}

$ok = 0
foreach ($j in @($jobs)) {
  $src = $null; $dst = $null; $g = $null; $ms = $null
  try {
    # Tiền tố \\?\ để đọc được cả đường dẫn dài hơn 260 ký tự.
    $p = $j.vao; if ($p.Length -ge 240 -and -not $p.StartsWith('\\?\')) { $p = '\\?\' + $p }
    $ms = New-Object System.IO.MemoryStream (, [System.IO.File]::ReadAllBytes($p))
    $src = [System.Drawing.Image]::FromStream($ms)
    if ($src.PropertyIdList -contains 0x0112) {
      $o = [int]$src.GetPropertyItem(0x0112).Value[0]
      if ($xoay.ContainsKey($o)) { $src.RotateFlip($xoay[$o]) }
    }
    $tile = [Math]::Min(1.0, $CanhDai / [Math]::Max($src.Width, $src.Height))
    $w = [int][Math]::Round($src.Width * $tile); $h = [int][Math]::Round($src.Height * $tile)
    $dst = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($dst)
    $g.Clear([System.Drawing.Color]::White)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($src, 0, 0, $w, $h)
    [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($j.ra)) | Out-Null
    $dst.Save($j.ra, $codec, $params)
    Write-Output ("OK`t{0}`t{1}`t{2}" -f $j.ra, $w, $h)
    $ok++
  } catch {
    Write-Output ("LOI`t{0}`t{1}" -f $j.vao, $_.Exception.Message)
  } finally {
    if ($g) { $g.Dispose() }; if ($dst) { $dst.Dispose() }; if ($src) { $src.Dispose() }; if ($ms) { $ms.Dispose() }
  }
}
