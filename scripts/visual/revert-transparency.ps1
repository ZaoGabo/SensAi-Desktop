# =============================================================================
# SensAi Desktop - Revertir Transparencia
# Restaura los efectos de transparencia al estado anterior
# =============================================================================
param(
    [Parameter(Mandatory = $true)]
    [string]$PreviousState
)

try {
    $estado = $PreviousState | ConvertFrom-Json
    $regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"

    $valorRestaurar = if ($null -ne $estado.enableTransparency) { $estado.enableTransparency } else { 1 }

    if (-not (Test-Path $regPath)) {
        New-Item -Path $regPath -Force | Out-Null
    }

    Set-ItemProperty -Path $regPath -Name "EnableTransparency" -Value $valorRestaurar -Type DWord -Force

    @{
        success = $true
        action  = "revert_transparency"
        message = "Efectos de transparencia restaurados correctamente (valor: $valorRestaurar)"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_transparency"
        message = "Error al revertir transparencia"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
