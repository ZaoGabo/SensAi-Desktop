# =============================================================================
# SensAi Desktop - Plan de Energia: Rendimiento Maximo
# Activa el plan Ultimate Performance o High Performance
# =============================================================================

try {
    $esAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
        [Security.Principal.WindowsBuiltInRole]::Administrator
    )

    if (-not $esAdmin) {
        @{
            success = $false
            action  = "set_high_performance"
            message = "Se requieren permisos de administrador para cambiar el plan de energia"
            error   = "El script debe ejecutarse con privilegios elevados"
        } | ConvertTo-Json -Depth 5 -Compress
        exit 1
    }

    # Capturar plan actual (estado anterior)
    $planActivoRaw = powercfg /getactivescheme 2>$null
    $guidAnterior = ""
    $nombreAnterior = ""
    if ($planActivoRaw -match ":\s*([a-f0-9\-]+)\s*\((.+)\)") {
        $guidAnterior = $Matches[1].Trim()
        $nombreAnterior = $Matches[2].Trim()
    }

    # GUID conocidos
    $guidUltimate = "e9a42b02-d5df-448d-aa00-03f14749eb61"
    $guidAlto = "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c"

    # Intentar activar Ultimate Performance primero
    $planObjetivo = $null
    $guidObjetivo = $null

    # Verificar si Ultimate Performance existe
    $planesDisponibles = powercfg /list 2>$null
    if ($planesDisponibles -match $guidUltimate) {
        $guidObjetivo = $guidUltimate
        $planObjetivo = "Rendimiento Maximo (Ultimate Performance)"
    } else {
        # Intentar crear el plan Ultimate Performance
        $crearPlan = powercfg /duplicatescheme $guidUltimate 2>$null
        if ($LASTEXITCODE -eq 0 -and $crearPlan -match $guidUltimate) {
            $guidObjetivo = $guidUltimate
            $planObjetivo = "Rendimiento Maximo (Ultimate Performance)"
        } else {
            # Usar High Performance como alternativa
            $guidObjetivo = $guidAlto
            $planObjetivo = "Alto Rendimiento (High Performance)"
        }
    }

    # Verificar si ya esta activo
    if ($guidAnterior -eq $guidObjetivo) {
        @{
            success       = $true
            action        = "set_high_performance"
            message       = "El plan '$planObjetivo' ya esta activo. No se requieren cambios."
            previousState = @{
                guid   = $guidAnterior
                nombre = $nombreAnterior
            }
        } | ConvertTo-Json -Depth 5 -Compress
        exit 0
    }

    # Activar el plan
    powercfg /setactive $guidObjetivo 2>$null

    if ($LASTEXITCODE -ne 0) {
        throw "Error al ejecutar powercfg /setactive. Codigo de salida: $LASTEXITCODE"
    }

    # Verificar que se aplico correctamente
    $planVerificacion = powercfg /getactivescheme 2>$null
    $guidVerificado = ""
    if ($planVerificacion -match ":\s*([a-f0-9\-]+)") {
        $guidVerificado = $Matches[1].Trim()
    }

    if ($guidVerificado -ne $guidObjetivo) {
        throw "El plan no se activo correctamente. GUID esperado: $guidObjetivo, obtenido: $guidVerificado"
    }

    @{
        success       = $true
        action        = "set_high_performance"
        message       = "Plan de energia cambiado a '$planObjetivo' exitosamente"
        previousState = @{
            guid   = $guidAnterior
            nombre = $nombreAnterior
        }
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "set_high_performance"
        message = "Error al configurar el plan de energia"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
