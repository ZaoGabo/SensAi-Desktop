# =============================================================================
# SensAi Desktop - Resolucion de Temporizador Global
# Habilita la resolucion de temporizador global de Windows para mayor precision
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "timer_resolution"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $ruta = "HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\kernel"
    $nombre = "GlobalTimerResolutionRequests"

    # Crear clave de registro si no existe
    if (-not (Test-Path $ruta)) {
        New-Item -Path $ruta -Force | Out-Null
    }

    # Capturar valor anterior
    $valorActual = (Get-ItemProperty -Path $ruta -Name $nombre -ErrorAction SilentlyContinue).$nombre
    $existia = ($null -ne $valorActual)

    # Habilitar la resolucion de temporizador global
    Set-ItemProperty -Path $ruta -Name $nombre -Value 1 -Type DWord -Force

    @{
        success       = $true
        action        = "timer_resolution"
        message       = "Resolucion de temporizador global habilitada correctamente"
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
        action  = "timer_resolution"
        message = "Error al habilitar la resolucion de temporizador global"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
