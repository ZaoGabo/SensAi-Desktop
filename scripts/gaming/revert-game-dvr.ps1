# =============================================================================
# SensAi Desktop - Revertir Game DVR
# Restaura la configuracion de Game DVR al estado anterior
# =============================================================================
param(
    [Parameter(Mandatory = $true)]
    [string]$PreviousState
)

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "revert_game_dvr"
            message = "Se requieren permisos de administrador"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $restaurados = 0

    foreach ($propiedad in $estado.PSObject.Properties) {
        $entrada = $propiedad.Value

        if ($entrada.existia -and $null -ne $entrada.valor) {
            if (-not (Test-Path $entrada.ruta)) {
                New-Item -Path $entrada.ruta -Force | Out-Null
            }
            Set-ItemProperty -Path $entrada.ruta -Name $entrada.nombre -Value $entrada.valor -Type DWord -Force
            $restaurados++
        } elseif (-not $entrada.existia) {
            Remove-ItemProperty -Path $entrada.ruta -Name $entrada.nombre -ErrorAction SilentlyContinue
            $restaurados++
        }
    }

    @{
        success = $true
        action  = "revert_game_dvr"
        message = "Game DVR restaurado correctamente. Se restauraron $restaurados claves."
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_game_dvr"
        message = "Error al revertir Game DVR"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
