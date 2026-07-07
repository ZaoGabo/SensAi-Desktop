# =============================================================================
# SensAi Desktop - Deshabilitar Xbox Game Bar
# Desactiva la Game Bar de Xbox via registro para reducir overhead
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_game_bar"
            message = "Se requieren permisos de administrador para modificar el registro"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $regPaths = @(
        @{
            ruta   = "HKCU:\Software\Microsoft\GameBar"
            nombre = "AllowAutoGameMode"
        },
        @{
            ruta   = "HKCU:\Software\Microsoft\GameBar"
            nombre = "AutoGameModeEnabled"
        },
        @{
            ruta   = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\GameDVR"
            nombre = "AllowGameDVR"
        },
        @{
            ruta   = "HKCU:\System\GameConfigStore"
            nombre = "GameDVR_Enabled"
        },
        @{
            ruta   = "HKCU:\Software\Microsoft\Windows\CurrentVersion\GameDVR"
            nombre = "AppCaptureEnabled"
        }
    )

    $estadoAnterior = @{}

    foreach ($reg in $regPaths) {
        # Crear clave de registro si no existe
        if (-not (Test-Path $reg.ruta)) {
            New-Item -Path $reg.ruta -Force | Out-Null
        }

        # Capturar valor anterior
        $valorActual = (Get-ItemProperty -Path $reg.ruta -Name $reg.nombre -ErrorAction SilentlyContinue).$($reg.nombre)
        $claveEstado = "$($reg.ruta)|$($reg.nombre)"
        $estadoAnterior[$claveEstado] = @{
            ruta      = $reg.ruta
            nombre    = $reg.nombre
            valor     = $valorActual
            existia   = ($null -ne $valorActual)
        }

        # Establecer valor a 0 (deshabilitado)
        Set-ItemProperty -Path $reg.ruta -Name $reg.nombre -Value 0 -Type DWord -Force
    }

    @{
        success       = $true
        action        = "disable_game_bar"
        message       = "Xbox Game Bar deshabilitada correctamente. Se modificaron $($regPaths.Count) claves de registro."
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_game_bar"
        message = "Error al deshabilitar Xbox Game Bar"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
