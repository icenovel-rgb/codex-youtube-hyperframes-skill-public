param(
  [string]$ProjectRoot = (Get-Location).Path,
  [string]$PythonPath = (Join-Path $env:LOCALAPPDATA "Programs\Python\Python311\python.exe")
)

$ErrorActionPreference = "Stop"
$project = Resolve-Path $ProjectRoot
$venv = Join-Path $project ".venv-supertonic"
if (!(Test-Path $PythonPath)) {
  throw "Python not found at $PythonPath. Install Python 3.11 first or pass -PythonPath."
}
if (!(Test-Path (Join-Path $venv "Scripts\python.exe"))) {
  & $PythonPath -m venv $venv
}
$venvPython = Join-Path $venv "Scripts\python.exe"
& $venvPython -m pip install --upgrade pip setuptools wheel
& $venvPython -m pip install supertonic
& $venvPython -c "from supertonic import TTS; tts=TTS(auto_download=True); print('supertonic-ready')"