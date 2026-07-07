# =============================================================================
# SensAi Desktop - Deshabilitar Animaciones de Windows
# Desactiva animaciones visuales para mejorar rendimiento
# =============================================================================

try {
    # Capturar estado anterior de las preferencias visuales
    $regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects"
    $advPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced"
    $deskPath = "HKCU:\Control Panel\Desktop"
    $dwmPath = "HKCU:\Software\Microsoft\Windows\DWM"

    $estadoAnterior = @{}

    # UserPreferencesMask - controla todas las animaciones
    $prefMask = (Get-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name "UserPreferencesMask" -ErrorAction SilentlyContinue).UserPreferencesMask
    $estadoAnterior["UserPreferencesMask"] = @{
        ruta    = "HKCU:\Control Panel\Desktop"
        nombre  = "UserPreferencesMask"
        valor   = if ($prefMask) { [Convert]::ToBase64String($prefMask) } else { $null }
        tipo    = "Binary"
        existia = ($null -ne $prefMask)
    }

    # VisualFXSetting
    $visualFx = (Get-ItemProperty -Path $regPath -Name "VisualFXSetting" -ErrorAction SilentlyContinue).VisualFXSetting
    $estadoAnterior["VisualFXSetting"] = @{
        ruta    = $regPath
        nombre  = "VisualFXSetting"
        valor   = $visualFx
        tipo    = "DWord"
        existia = ($null -ne $visualFx)
    }

    # Configuraciones individuales
    $configIndividuales = @(
        @{ ruta = $advPath;  nombre = "TaskbarAnimations";  desc = "Animaciones de barra de tareas" },
        @{ ruta = $deskPath; nombre = "DragFullWindows";     desc = "Arrastrar ventanas completas" },
        @{ ruta = $dwmPath;  nombre = "EnableAeroPeek";     desc = "Aero Peek" },
        @{ ruta = $dwmPath;  nombre = "AlwaysHibernateThumbnails"; desc = "Thumbnails de hibernacion" }
    )

    foreach ($cfg in $configIndividuales) {
        $val = (Get-ItemProperty -Path $cfg.ruta -Name $cfg.nombre -ErrorAction SilentlyContinue).$($cfg.nombre)
        $estadoAnterior[$cfg.nombre] = @{
            ruta    = $cfg.ruta
            nombre  = $cfg.nombre
            valor   = $val
            tipo    = "DWord"
            existia = ($null -ne $val)
        }
    }

    # Aplicar: configurar rendimiento maximo (VisualFXSetting = 2 = Mejor rendimiento)
    if (-not (Test-Path $regPath)) {
        New-Item -Path $regPath -Force | Out-Null
    }
    Set-ItemProperty -Path $regPath -Name "VisualFXSetting" -Value 2 -Type DWord -Force

    # Deshabilitar animaciones individuales
    Set-ItemProperty -Path $advPath -Name "TaskbarAnimations" -Value 0 -Type DWord -Force
    Set-ItemProperty -Path $deskPath -Name "DragFullWindows" -Value 0 -Type String -Force

    if (-not (Test-Path $dwmPath)) {
        New-Item -Path $dwmPath -Force | Out-Null
    }
    Set-ItemProperty -Path $dwmPath -Name "EnableAeroPeek" -Value 0 -Type DWord -Force
    Set-ItemProperty -Path $dwmPath -Name "AlwaysHibernateThumbnails" -Value 0 -Type DWord -Force

    # Establecer UserPreferencesMask para deshabilitar animaciones
    # Valores optimizados: sin animaciones, sin sombras suaves, sin fade
    $mascara = @(0x90, 0x12, 0x01, 0x80, 0x10, 0x00, 0x00, 0x00)
    Set-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name "UserPreferencesMask" -Value ([byte[]]$mascara) -Type Binary -Force

    # Deshabilitar MinAnimate
    Set-ItemProperty -Path "HKCU:\Control Panel\Desktop\WindowMetrics" -Name "MinAnimate" -Value "0" -Type String -Force

    # Notificar al sistema del cambio
    $signature = @"
[DllImport("user32.dll", SetLastError = true)]
public static extern int SystemParametersInfo(int uAction, int uParam, int lpvParam, int fuWinIni);
"@
    $systemParamInfo = Add-Type -MemberDefinition $signature -Name "WinAPI" -Namespace "SystemParamInfo" -PassThru -ErrorAction SilentlyContinue
    $systemParamInfo::SystemParametersInfo(0x0013, 0, $null, 0x01 -bor 0x02) | Out-Null

    @{
        success       = $true
        action        = "disable_animations"
        message       = "Animaciones de Windows deshabilitadas correctamente para maximo rendimiento"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_animations"
        message = "Error al deshabilitar animaciones"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
