# =============================================================================
# SensAi Desktop - Revertir Animaciones de Windows
# Restaura las animaciones al estado anterior
# =============================================================================
param(
    [Parameter(Mandatory = $true)]
    [string]$PreviousState
)

try {
    $estado = $PreviousState | ConvertFrom-Json
    $restaurados = 0

    foreach ($propiedad in $estado.PSObject.Properties) {
        $entrada = $propiedad.Value

        if (-not $entrada.existia) {
            Remove-ItemProperty -Path $entrada.ruta -Name $entrada.nombre -ErrorAction SilentlyContinue
            $restaurados++
            continue
        }

        if ($null -eq $entrada.valor) {
            continue
        }

        if (-not (Test-Path $entrada.ruta)) {
            New-Item -Path $entrada.ruta -Force | Out-Null
        }

        if ($entrada.tipo -eq "Binary" -and $entrada.nombre -eq "UserPreferencesMask") {
            $bytes = [Convert]::FromBase64String($entrada.valor)
            Set-ItemProperty -Path $entrada.ruta -Name $entrada.nombre -Value ([byte[]]$bytes) -Type Binary -Force
        } elseif ($entrada.tipo -eq "DWord") {
            Set-ItemProperty -Path $entrada.ruta -Name $entrada.nombre -Value $entrada.valor -Type DWord -Force
        } else {
            Set-ItemProperty -Path $entrada.ruta -Name $entrada.nombre -Value $entrada.valor -Force
        }

        $restaurados++
    }

    # Notificar al sistema del cambio
    $signature = @"
[DllImport("user32.dll", SetLastError = true)]
public static extern int SystemParametersInfo(int uAction, int uParam, int lpvParam, int fuWinIni);
"@
    $systemParamInfo = Add-Type -MemberDefinition $signature -Name "WinAPI" -Namespace "SystemParamRevert" -PassThru -ErrorAction SilentlyContinue
    $systemParamInfo::SystemParametersInfo(0x0013, 0, $null, 0x01 -bor 0x02) | Out-Null

    @{
        success = $true
        action  = "revert_animations"
        message = "Animaciones de Windows restauradas correctamente. Configuraciones restauradas: $restaurados"
    } | ConvertTo-Json -Depth 5 -Compress

} catch {
    @{
        success = $false
        action  = "revert_animations"
        message = "Error al revertir animaciones"
        error   = $_.Exception.Message
    } | ConvertTo-Json -Depth 5 -Compress
}
