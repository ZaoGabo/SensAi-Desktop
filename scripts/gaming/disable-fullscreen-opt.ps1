# =============================================================================
# SensAi Desktop - Deshabilitar Optimizaciones de Pantalla Completa
# Desactiva las optimizaciones de fullscreen a nivel global del sistema
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_fullscreen_opt"
            message = "Se requieren permisos de administrador"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $regEntradas = @(
        @{
            ruta   = "HKCU:\System\GameConfigStore"
            nombre = "GameDVR_FSEBehaviorMode"
            valor  = 2
        },
        @{
            ruta   = "HKCU:\System\GameConfigStore"
            nombre = "GameDVR_HonorUserFSEBehaviorMode"
            valor  = 1
        },
        @{
            ruta   = "HKCU:\System\GameConfigStore"
            nombre = "GameDVR_FSEBehavior"
            valor  = 2
        },
        @{
            ruta   = "HKLM:\SYSTEM\CurrentControlSet\Control\GraphicsDrivers"
            nombre = "HwSchMode"
            valor  = 2
        }
    )

    $estadoAnterior = @{}

    foreach ($reg in $regEntradas) {
        if (-not (Test-Path $reg.ruta)) {
            New-Item -Path $reg.ruta -Force | Out-Null
        }

        $valorActual = (Get-ItemProperty -Path $reg.ruta -Name $reg.nombre -ErrorAction SilentlyContinue).$($reg.nombre)
        $clave = "$($reg.ruta)|$($reg.nombre)"
        $estadoAnterior[$clave] = @{
            ruta    = $reg.ruta
            nombre  = $reg.nombre
            valor   = $valorActual
            existia = ($null -ne $valorActual)
        }

        Set-ItemProperty -Path $reg.ruta -Name $reg.nombre -Value $reg.valor -Type DWord -Force
    }

    # Tambien configurar la variable de entorno para deshabilitar FSO globalmente
    $fsoAnterior = [Environment]::GetEnvironmentVariable("__COMPAT_LAYER", "User")
    $estadoAnterior["ENV|__COMPAT_LAYER"] = @{
        ruta    = "ENV"
        nombre  = "__COMPAT_LAYER"
        valor   = $fsoAnterior
        existia = ($null -ne $fsoAnterior)
    }
    [Environment]::SetEnvironmentVariable("__COMPAT_LAYER", "~ DISABLEDXMAXIMIZEDWINDOWEDMODE", "User")

    @{
        success       = $true
        action        = "disable_fullscreen_opt"
        message       = "Optimizaciones de pantalla completa deshabilitadas correctamente"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_fullscreen_opt"
        message = "Error al deshabilitar optimizaciones de pantalla completa"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
