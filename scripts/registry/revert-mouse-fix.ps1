# =============================================================================
# SensAi Desktop - Revertir Aceleracion del Mouse
# Restaura los valores anteriores de aceleracion del puntero
# =============================================================================
param(
    [Parameter(Mandatory = $true)]
    [string]$PreviousState
)

try {
    $ruta = "HKCU:\Control Panel\Mouse"
    $estado = $PreviousState | ConvertFrom-Json

    Set-ItemProperty -Path $ruta -Name "MouseSpeed" -Value "$($estado.MouseSpeed)" -Type String -Force
    Set-ItemProperty -Path $ruta -Name "MouseThreshold1" -Value "$($estado.MouseThreshold1)" -Type String -Force
    Set-ItemProperty -Path $ruta -Name "MouseThreshold2" -Value "$($estado.MouseThreshold2)" -Type String -Force

    @{
        success = $true
        action  = "revert_mouse_accel"
        message = "Configuracion de aceleracion del mouse restaurada correctamente"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_mouse_accel"
        message = "Error al revertir la aceleracion del mouse"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
