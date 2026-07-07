# =============================================================================
# SensAi Desktop - Revertir Optimizaciones de Pantalla Completa
# Restaura la configuracion de fullscreen al estado anterior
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
            action  = "revert_fullscreen_opt"
            message = "Se requieren permisos de administrador"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $restaurados = 0

    foreach ($propiedad in $estado.PSObject.Properties) {
        $entrada = $propiedad.Value

        if ($entrada.ruta -eq "ENV") {
            # Restaurar variable de entorno
            if ($entrada.existia -and $null -ne $entrada.valor) {
                [Environment]::SetEnvironmentVariable($entrada.nombre, $entrada.valor, "User")
            } else {
                [Environment]::SetEnvironmentVariable($entrada.nombre, $null, "User")
            }
            $restaurados++
        } else {
            # Restaurar clave de registro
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
    }

    @{
        success = $true
        action  = "revert_fullscreen_opt"
        message = "Optimizaciones de pantalla completa restauradas. Se restauraron $restaurados configuraciones."
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_fullscreen_opt"
        message = "Error al revertir optimizaciones de pantalla completa"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
