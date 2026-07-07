# =============================================================================
# SensAi Desktop - Deshabilitar Game DVR
# Desactiva la grabacion de Game DVR para liberar recursos
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "disable_game_dvr"
            message = "Se requieren permisos de administrador"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $regEntradas = @(
        @{ ruta = "HKCU:\System\GameConfigStore";           nombre = "GameDVR_Enabled";                       valorNuevo = 0 },
        @{ ruta = "HKCU:\System\GameConfigStore";           nombre = "GameDVR_FSEBehaviorMode";               valorNuevo = 2 },
        @{ ruta = "HKCU:\System\GameConfigStore";           nombre = "GameDVR_HonorUserFSEBehaviorMode";      valorNuevo = 1 },
        @{ ruta = "HKCU:\System\GameConfigStore";           nombre = "GameDVR_DXGIHonorFSEWindowsCompatible"; valorNuevo = 1 },
        @{ ruta = "HKCU:\System\GameConfigStore";           nombre = "GameDVR_EFSEFeatureFlags";              valorNuevo = 0 },
        @{ ruta = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\GameDVR"; nombre = "AllowGameDVR";               valorNuevo = 0 },
        @{ ruta = "HKCU:\Software\Microsoft\Windows\CurrentVersion\GameDVR"; nombre = "AppCaptureEnabled";    valorNuevo = 0 }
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

        Set-ItemProperty -Path $reg.ruta -Name $reg.nombre -Value $reg.valorNuevo -Type DWord -Force
    }

    # Verificar que se aplico
    $dvrEnabled = (Get-ItemProperty -Path "HKCU:\System\GameConfigStore" -Name "GameDVR_Enabled" -ErrorAction SilentlyContinue).GameDVR_Enabled
    if ($dvrEnabled -ne 0) {
        throw "La verificacion fallo: GameDVR_Enabled no se establecio correctamente"
    }

    @{
        success       = $true
        action        = "disable_game_dvr"
        message       = "Game DVR deshabilitado correctamente. Se modificaron $($regEntradas.Count) claves de registro."
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_game_dvr"
        message = "Error al deshabilitar Game DVR"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
