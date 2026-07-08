# =============================================================================
# SensAi Desktop - Desactivar Aceleracion del Mouse
# Desactiva "mejorar precision del puntero" para un movimiento 1:1 del mouse
# =============================================================================

try {
    $ruta = "HKCU:\Control Panel\Mouse"

    $valores = @("MouseSpeed", "MouseThreshold1", "MouseThreshold2")
    $estadoAnterior = @{}

    foreach ($nombre in $valores) {
        $valorActual = (Get-ItemProperty -Path $ruta -Name $nombre -ErrorAction SilentlyContinue).$nombre
        $estadoAnterior[$nombre] = $valorActual
    }

    Set-ItemProperty -Path $ruta -Name "MouseSpeed" -Value "0" -Type String -Force
    Set-ItemProperty -Path $ruta -Name "MouseThreshold1" -Value "0" -Type String -Force
    Set-ItemProperty -Path $ruta -Name "MouseThreshold2" -Value "0" -Type String -Force

    @{
        success       = $true
        action        = "disable_mouse_accel"
        message       = "Aceleracion del mouse desactivada correctamente"
        previousState = $estadoAnterior
    } | ConvertTo-Json -Depth 10 -Compress

} catch {
    @{
        success = $false
        action  = "disable_mouse_accel"
        message = "Error al desactivar la aceleracion del mouse"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
