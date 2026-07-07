# =============================================================================
# SensAi Desktop - Deshabilitar Transparencia
# Desactiva efectos de transparencia de Windows para mejorar rendimiento
# =============================================================================

try {
    $regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"

    # Capturar estado anterior
    $valorAnterior = (Get-ItemProperty -Path $regPath -Name "EnableTransparency" -ErrorAction SilentlyContinue).EnableTransparency

    # Verificar si ya esta deshabilitado
    if ($valorAnterior -eq 0) {
        @{
            success       = $true
            action        = "disable_transparency"
            message       = "La transparencia ya esta deshabilitada. No se requieren cambios."
            previousState = @{
                enableTransparency = $valorAnterior
            }
        } | ConvertTo-Json -Depth 5 -Compress
        exit 0
    }

    # Aplicar: deshabilitar transparencia
    if (-not (Test-Path $regPath)) {
        New-Item -Path $regPath -Force | Out-Null
    }
    Set-ItemProperty -Path $regPath -Name "EnableTransparency" -Value 0 -Type DWord -Force

    # Verificar
    $valorVerificado = (Get-ItemProperty -Path $regPath -Name "EnableTransparency" -ErrorAction SilentlyContinue).EnableTransparency
    if ($valorVerificado -ne 0) {
        throw "La verificacion fallo: EnableTransparency no se establecio correctamente"
    }

    @{
        success       = $true
        action        = "disable_transparency"
        message       = "Efectos de transparencia deshabilitados correctamente"
        previousState = @{
            enableTransparency = if ($null -ne $valorAnterior) { $valorAnterior } else { 1 }
        }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "disable_transparency"
        message = "Error al deshabilitar transparencia"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
