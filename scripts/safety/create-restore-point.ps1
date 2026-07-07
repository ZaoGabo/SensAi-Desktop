# =============================================================================
# SensAi Desktop - Crear Punto de Restauracion
# Crea un punto de restauracion del sistema antes de aplicar optimizaciones
# =============================================================================

try {
    # Verificar elevacion de administrador
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "create_restore_point"
            message = "Se requieren permisos de administrador para crear un punto de restauracion"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    # Habilitar la proteccion del sistema en la unidad C: si no esta activa
    $proteccion = Get-ComputerRestorePoint -ErrorAction SilentlyContinue
    try {
        Enable-ComputerRestore -Drive "C:\" -ErrorAction SilentlyContinue
    } catch {
        # Continuar si ya esta habilitado
    }

    # Verificar frecuencia: Windows limita a un punto cada 24 horas por defecto
    # Modificar registro para permitir creacion frecuente
    $regPath = "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore"
    $frecuenciaAnterior = (Get-ItemProperty -Path $regPath -Name "SystemRestorePointCreationFrequency" -ErrorAction SilentlyContinue).SystemRestorePointCreationFrequency

    Set-ItemProperty -Path $regPath -Name "SystemRestorePointCreationFrequency" -Value 0 -Type DWord -ErrorAction SilentlyContinue

    # Crear punto de restauracion
    $descripcion = "SensAi Desktop - Punto previo a optimizacion - $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
    Checkpoint-Computer -Description $descripcion -RestorePointType "MODIFY_SETTINGS" -ErrorAction Stop

    # Restaurar frecuencia original si existia
    if ($null -ne $frecuenciaAnterior) {
        Set-ItemProperty -Path $regPath -Name "SystemRestorePointCreationFrequency" -Value $frecuenciaAnterior -Type DWord -ErrorAction SilentlyContinue
    } else {
        Remove-ItemProperty -Path $regPath -Name "SystemRestorePointCreationFrequency" -ErrorAction SilentlyContinue
    }

    # Obtener el punto recien creado
    $ultimoPunto = Get-ComputerRestorePoint | Sort-Object SequenceNumber -Descending | Select-Object -First 1

    @{
        success = $true
        action  = "create_restore_point"
        message = "Punto de restauracion creado exitosamente: $descripcion"
        data    = @{
            descripcion     = $descripcion
            secuencia       = $ultimoPunto.SequenceNumber
            fechaCreacion   = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "create_restore_point"
        message = "Error al crear el punto de restauracion"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
