@echo off
rem Lower Thirds ENT - para e remove o Servico do Windows
setlocal EnableExtensions

net session >nul 2>&1
if errorlevel 1 (
  echo.
  echo  Solicitando permissao de Administrador para remover o servico...
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

set "SERVICE_NAME=LowerThirdsENT"
title Remover Servico - Lower Thirds ENT

sc query "%SERVICE_NAME%" >nul 2>&1
if errorlevel 1 (
  echo.
  echo  O servico "%SERVICE_NAME%" nao esta instalado.
  echo.
  pause
  exit /b 0
)

set "NSSM_EXE="
if exist "%ProgramFiles%\NSSM\nssm.exe" set "NSSM_EXE=%ProgramFiles%\NSSM\nssm.exe"
if not defined NSSM_EXE (
  for /f "delims=" %%I in ('where nssm 2^>nul') do (
    if not defined NSSM_EXE set "NSSM_EXE=%%I"
  )
)

echo.
echo  Parando e removendo o servico "%SERVICE_NAME%"...
if defined NSSM_EXE (
  "%NSSM_EXE%" stop "%SERVICE_NAME%" >nul 2>&1
  timeout /t 2 /nobreak >nul
  "%NSSM_EXE%" remove "%SERVICE_NAME%" confirm
) else (
  sc stop "%SERVICE_NAME%" >nul 2>&1
  timeout /t 2 /nobreak >nul
  sc delete "%SERVICE_NAME%"
)

if errorlevel 1 (
  echo.
  echo  [ERRO] Nao foi possivel remover o servico completamente.
  pause
  exit /b 1
)

echo.
echo  Servico "%SERVICE_NAME%" removido com sucesso.
echo.
pause
