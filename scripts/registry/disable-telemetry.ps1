# =============================================================================
# SensAi Desktop - Reducir Telemetria de Windows
# Reduce el nivel de recopilacion de datos de telemetria de Windows
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_telemetry"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $ruta = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\DataCollection"
    $nombre = "AllowTelemetry"

    if (-not (Test-Path $ruta)) {
        New-Item -Path $ruta -Force | Out-Null
    }

    $valorActual = (Get-ItemProperty -Path $ruta -Name $nombre -ErrorAction SilentlyContinue).$nombre
    $existia = ($null -ne $valorActual)

    Set-ItemProperty -Path $ruta -Name $nombre -Value 0 -Type DWord -Force

    @{
        success       = $true
        action        = "disable_telemetry"
        message       = "Nivel de telemetria de Windows reducido correctamente"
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
        action  = "disable_telemetry"
        message = "Error al reducir la telemetria de Windows"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
