# Tạo icon cho tab trình duyệt và màn hình chính iPhone từ logo gốc trong scripts/logo/.
# Chạy trên Windows PowerShell 5.1: powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1
# Không sửa file trong scripts/logo/; kết quả ghi vào public/.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$logos = Join-Path $PSScriptRoot 'logo'
$public = Join-Path $root 'public'
New-Item -ItemType Directory -Force $public | Out-Null

function Save-Icon([string]$source, [string]$target, [int]$size) {
    $image = [System.Drawing.Image]::FromFile((Join-Path $logos $source))
    try {
        $bitmap = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.Clear([System.Drawing.Color]::Transparent)
        $graphics.DrawImage($image, 0, 0, $size, $size)
        $graphics.Dispose()
        $bitmap.Save((Join-Path $public $target), [System.Drawing.Imaging.ImageFormat]::Png)
        $bitmap.Dispose()
    } finally {
        $image.Dispose()
    }
    Write-Output "Đã tạo public/$target ($size x $size) từ scripts/logo/$source"
}

Save-Icon 'logo.png' 'favicon-32.png' 32
Save-Icon 'logo.png' 'favicon-192.png' 192
Save-Icon 'logo2.png' 'apple-touch-icon.png' 180
