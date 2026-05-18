param(
  [string]$ProjectRoot = (Get-Location).Path,
  [string]$ToolRoot = "",
  [string]$PythonPath = (Join-Path $env:LOCALAPPDATA "Programs\Python\Python311\python.exe")
)

$ErrorActionPreference = "Stop"
$project = Resolve-Path $ProjectRoot
$skillRoot = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
if (!$ToolRoot) {
  $ToolRoot = Join-Path $skillRoot ".tool-env\supertonic"
}
$toolRootResolved = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($ToolRoot)
$venv = Join-Path $toolRootResolved ".venv"

$projectPrefix = [System.IO.Path]::GetFullPath($project.Path).TrimEnd('\') + '\'
$toolPrefix = [System.IO.Path]::GetFullPath($toolRootResolved).TrimEnd('\') + '\'
if ($toolPrefix.StartsWith($projectPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Refusing to install Supertonic under the video project. Use a shared ToolRoot outside ProjectRoot."
}
if (!(Test-Path $PythonPath)) {
  throw "Python not found at $PythonPath. Install Python 3.11 first or pass -PythonPath."
}
New-Item -ItemType Directory -Force -Path $toolRootResolved | Out-Null
if (!(Test-Path (Join-Path $venv "Scripts\python.exe"))) {
  & $PythonPath -m venv $venv
}
$venvPython = Join-Path $venv "Scripts\python.exe"
& $venvPython -m pip install --upgrade pip setuptools wheel
& $venvPython -m pip install supertonic
& $venvPython -c "from supertonic import TTS; tts=TTS(auto_download=True); print('supertonic-ready')"
