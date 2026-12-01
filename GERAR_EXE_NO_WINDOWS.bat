@echo off
chcp 65001 >nul
 title Dragon Warriors Zenkaishin - Gerar EXE
 echo ================================================
 echo  Dragon Warriors Zenkaishin - Gerador Windows
 echo ================================================
 where node >nul 2>nul
 if errorlevel 1 (
   echo ERRO: Instale o Node.js LTS em https://nodejs.org/ e abra este arquivo novamente.
   pause
   exit /b 1
 )
 echo.
 echo Instalando dependencias necessarias...
 call npm install
 if errorlevel 1 goto erro
 echo.
 echo Gerando executavel Windows e instalador...
 call npm run dist:win
 if errorlevel 1 goto erro
 echo.
 echo CONCLUIDO! Confira a pasta dist.
 echo O arquivo portable .exe pode ser executado sem instalacao.
 pause
 exit /b 0
:erro
 echo.
 echo O processo falhou. Confira a mensagem acima e tente novamente.
 pause
 exit /b 1
