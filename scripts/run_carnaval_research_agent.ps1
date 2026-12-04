<#
.SYNOPSIS
    Executa a rodada semanal do agente Carnaval Research Radar (Bloco Bicharada) via agy.exe CLI.
.DESCRIPTION
    Runner versionado acionado pelo Agendador de Tarefas do Windows toda quinta-feira às 13h00
    (ou manualmente sob demanda). Lê `.agents/skills/carnaval-research-radar/weekly_prompt.md`,
    executa `agy.exe --print` com acesso ao repositório `carnaval-crm-app` e ao vault Obsidian
    `Bicharada`, grava logs em `logs/carnaval-radar/` (fora do Git) e valida a entrega dos
    relatórios em 2 camadas no repositório e no Obsidian.
#>
[CmdletBinding()]
param(
    [string]$AgyPath = "C:\Users\titoc\AppData\Local\agy\bin\agy.exe",
    [string]$ObsidianVault = "C:\Users\titoc\OneDrive\Documentos\obsidian\Bicharada",
    [string]$Timeout = "15m",
    [ValidateSet("low", "medium", "high", "xhigh", "max")]
    [string]$Effort = "medium",
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

# Resolve caminhos absolutos a partir da raiz do repositório carnaval-crm-app
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$PromptFile = Join-Path $RepoRoot ".agents\skills\carnaval-research-radar\weekly_prompt.md"
$LogDir = Join-Path $RepoRoot "logs\carnaval-radar"

$Today = Get-Date -Format "yyyy-MM-dd"
$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"

if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

$RunLogFile = Join-Path $LogDir "$Timestamp-runner.log"
$AgyLogFile = Join-Path $LogDir "$Timestamp-agy.log"

function Write-RunnerLog {
    <#
    .SYNOPSIS
        Registra uma mensagem com timestamp no console e no arquivo de log local da execução.
    #>
    param([string]$Message)
    $Line = "[{0}] {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $Message
    Write-Output $Line
    Add-Content -Path $RunLogFile -Value $Line -Encoding UTF8
}

function Test-TwoLayerReport {
    <#
    .SYNOPSIS
        Valida que o relatório de 2 camadas foi gravado e contém Camada 1 e Camada 2.
    #>
    param([string]$ReportPath)
    if (-not (Test-Path $ReportPath)) {
        Write-RunnerLog "ERRO: Relatório esperado não encontrado em $ReportPath"
        return $false
    }
    $Content = Get-Content -Path $ReportPath -Raw -Encoding UTF8
    if (($Content -notmatch "Camada 1") -or ($Content -notmatch "Camada 2")) {
        Write-RunnerLog "ERRO: Relatório $ReportPath não contém as seções obrigatórias Camada 1 e Camada 2."
        return $false
    }
    return $true
}

Write-RunnerLog "Iniciando rodada Carnaval Research Radar (data=$Today, timeout=$Timeout, effort=$Effort)."

if (-not (Test-Path $AgyPath)) {
    Write-RunnerLog "ERRO: Executável agy.exe não encontrado em $AgyPath"
    exit 2
}

if (-not (Test-Path $PromptFile)) {
    Write-RunnerLog "ERRO: Prompt semanal não encontrado em $PromptFile"
    exit 3
}

$PromptBody = Get-Content -Path $PromptFile -Raw -Encoding UTF8
$FullPrompt = "Data de referência desta execução: $Today.`n`n$PromptBody"

if ($DryRun) {
    Write-RunnerLog "DRY-RUN habilitado. Comando que seria executado:"
    Write-RunnerLog "$AgyPath --print <weekly_prompt.md> --add-dir `"$ObsidianVault`" --mode auto --effort $Effort --print-timeout $Timeout --log-file `"$AgyLogFile`""
    exit 0
}

Set-Location $RepoRoot
Write-RunnerLog "Executando agy.exe em modo --print no workspace $RepoRoot..."

& $AgyPath `
    --print $FullPrompt `
    --add-dir $ObsidianVault `
    --mode auto `
    --effort $Effort `
    --print-timeout $Timeout `
    --log-file $AgyLogFile 2>&1 | Tee-Object -FilePath $RunLogFile -Append

$AgyExitCode = $LASTEXITCODE
Write-RunnerLog "agy.exe finalizado com código de saída: $AgyExitCode"

if ($AgyExitCode -ne 0) {
    Write-RunnerLog "ERRO: Execução do agy.exe falhou (exit=$AgyExitCode). Verifique $AgyLogFile e $RunLogFile."
    exit $AgyExitCode
}

$RepoReport = Join-Path $RepoRoot "docs\research\carnaval-radar\$Today-carnaval-radar.md"
$ObsidianReport = Join-Path $ObsidianVault "02-Pesquisas\$Today-carnaval-radar.md"

Write-RunnerLog "Validando entrega dos relatórios de 2 camadas para $Today (repo + Obsidian)..."
$RepoOk = Test-TwoLayerReport -ReportPath $RepoReport
$ObsidianOk = Test-TwoLayerReport -ReportPath $ObsidianReport

if (-not ($RepoOk -and $ObsidianOk)) {
    Write-RunnerLog "ERRO: Validação pós-execução falhou."
    exit 4
}

Write-RunnerLog "Rodada Carnaval Research Radar concluída e validada com sucesso."
exit 0
