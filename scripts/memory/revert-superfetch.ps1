# =============================================================================
# SensAi Desktop - Revertir Superfetch (SysMain)
# Restaura el servicio SysMain a su estado anterior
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
            action  = "revert_sysmain"
            message = "Se requieren permisos de administrador para modificar servicios"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    $estado = $PreviousState | ConvertFrom-Json
    $nombreServicio = "SysMain"

    $servicio = Get-Service -Name $nombreServicio -ErrorAction SilentlyContinue
    if ($null -eq $servicio) {
        throw "El servicio SysMain no fue encontrado en este sistema"
    }

    if ($estado.tipoInicio -ne "Disabled") {
        $tipoInicio = switch ($estado.tipoInicio) {
            "Auto"     { "Automatic" }
            "Manual"   { "Manual" }
            "Disabled" { "Disabled" }
            default    { "Manual" }
        }

        Set-Service -Name $nombreServicio -StartupType $tipoInicio -ErrorAction Stop

        if ($estado.estado -eq "Running") {
            Start-Service -Name $nombreServicio -ErrorAction SilentlyContinue
        }
    }

    @{
        success = $true
        action  = "revert_sysmain"
        message = "Servicio SysMain restaurado correctamente a su estado anterior"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_sysmain"
        message = "Error al revertir el servicio SysMain"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
    exit 1
}
