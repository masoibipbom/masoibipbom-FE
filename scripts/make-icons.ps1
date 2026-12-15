# Tạo logo màn chính, icon tab trình duyệt và icon màn hình chính iPhone từ scripts/logo/logo3.png.
# Chạy trên Windows PowerShell 5.1: powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1
# Không sửa file trong scripts/logo/; kết quả ghi vào public/.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $PSScriptRoot 'logo\logo3.png'
$public = Join-Path $root 'public'
New-Item -ItemType Directory -Force $public | Out-Null

# Vùng cắt tròn, tính theo tỉ lệ cạnh ảnh gốc: tâm X, tâm Y, bán kính.
$medallion = @{ X = 0.5; Y = 0.5; R = 0.417 }
$face = @{ X = 0.548; Y = 0.445; R = 0.2 }

function New-Canvas([int]$size) {
    New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
}

function Save-Icon([string]$target, [int]$size, [hashtable]$area, [double]$fill = 1, [string]$background = '') {
    $image = [System.Drawing.Image]::FromFile($source)
    $side = [int](2 * $area.R * $image.Width)
    $crop = New-Canvas $side
    $scaled = New-Canvas $size
    $icon = New-Canvas $size
    try {
        $left = [int](($area.X - $area.R) * $image.Width)
        $top = [int](($area.Y - $area.R) * $image.Height)
        $graphics = [System.Drawing.Graphics]::FromImage($crop)
        $whole = New-Object System.Drawing.Rectangle 0, 0, $side, $side
        $graphics.DrawImage($image, $whole, $left, $top, $side, $side, [System.Drawing.GraphicsUnit]::Pixel)
        $graphics.Dispose()

        $diameter = [single]($size * $fill)
        $offset = [single](($size - $diameter) / 2)
        $graphics = [System.Drawing.Graphics]::FromImage($scaled)
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $graphics.DrawImage($crop, $offset, $offset, $diameter, $diameter)
        $graphics.Dispose()

        $graphics = [System.Drawing.Graphics]::FromImage($icon)
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        if ($background) {
            $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml($background))
        }
        $brush = New-Object System.Drawing.TextureBrush $scaled
        $graphics.FillEllipse($brush, $offset, $offset, $diameter, $diameter)
        $brush.Dispose()
        $graphics.Dispose()
        $icon.Save((Join-Path $public $target), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $icon.Dispose()
        $scaled.Dispose()
        $crop.Dispose()
        $image.Dispose()
    }
    Write-Output "Đã tạo public/$target ($size x $size)"
}

Save-Icon 'logo.png' 288 $medallion
Save-Icon 'favicon-32.png' 32 $face
Save-Icon 'favicon-192.png' 192 $face
Save-Icon 'apple-touch-icon.png' 180 $medallion 0.92 '#0D1324'
