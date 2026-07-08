# =============================================================================
# SensAi Desktop - Desactivar Network Throttling
# Desactiva el limite de ancho de banda para trafico multimedia de Windows
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_network_throttle"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $ruta = "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile"
    $nombre = "NetworkThrottlingIndex"

    if (-not (Test-Path $ruta)) {
        New-Item -Path $ruta -Force | Out-Null
    }

    $valorActual = (Get-ItemProperty -Path $ruta -Name $nombre -ErrorAction SilentlyContinue).$nombre
    $existia = ($null -ne $valorActual)

    Set-ItemProperty -Path $ruta -Name $nombre -Value 0xffffffff -Type DWord -Force

    @{
        success       = $true
        action        = "disable_network_throttle"
        message       = "Network Throttling Index desactivado correctamente"
        previousState = @{
            ruta    = $ruta
            nombre  = $nombre
            valor   = $valorActual
            existia = $existia
        }
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_network_throttle"
        message = "Error al desactivar el network throttling"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
