@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo 사용하지 않는 예전 문제 파일을 지웁니다...
if exist "data\img\12지구01-01-3.json" del /q "data\img\12지구01-01-3.json"
if exist "data\img\12지구01-01-4.json" del /q "data\img\12지구01-01-4.json"
if exist "data\img\12지구01-03-3.json" del /q "data\img\12지구01-03-3.json"
if exist "data\img\12지구01-03-4.json" del /q "data\img\12지구01-03-4.json"
if exist "data\img\12지구01-04-3.json" del /q "data\img\12지구01-04-3.json"
if exist "data\img\12지구01-05-2.json" del /q "data\img\12지구01-05-2.json"
if exist "data\img\12지구02-01-3.json" del /q "data\img\12지구02-01-3.json"
if exist "data\img\12지구02-03-2.json" del /q "data\img\12지구02-03-2.json"
if exist "data\img\12지구02-04-1.json" del /q "data\img\12지구02-04-1.json"
if exist "data\img\12지구02-05-1.json" del /q "data\img\12지구02-05-1.json"
if exist "data\img\12지구02-05-2.json" del /q "data\img\12지구02-05-2.json"
if exist "data\img\12지구03-02-2.json" del /q "data\img\12지구03-02-2.json"
if exist "data\img\12지시01-03-4.json" del /q "data\img\12지시01-03-4.json"
if exist "data\img\12지시01-03-5.json" del /q "data\img\12지시01-03-5.json"
if exist "data\img\12지시01-04-0.json" del /q "data\img\12지시01-04-0.json"
if exist "data\q\12지시01-04.json" del /q "data\q\12지시01-04.json"
echo 정리를 마쳤어요. 아무 키나 누르면 창이 닫히고 정리 파일도 지워집니다.
pause
(goto) 2>nul & del "%~f0"
