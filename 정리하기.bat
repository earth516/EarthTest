@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo 사이트에서 더 이상 쓰지 않는 문제 파일을 지웁니다...
if exist "data\img\12지구02-02-0.json" del /q "data\img\12지구02-02-0.json"
if exist "data\img\12지구02-02-1.json" del /q "data\img\12지구02-02-1.json"
if exist "data\img\12지구02-02-2.json" del /q "data\img\12지구02-02-2.json"
if exist "data\img\12지구02-02-3.json" del /q "data\img\12지구02-02-3.json"
if exist "data\img\12지구02-05-1.json" del /q "data\img\12지구02-05-1.json"
if exist "data\q\12지구02-02.json" del /q "data\q\12지구02-02.json"
if exist "data\q\12지구02-04b.json" del /q "data\q\12지구02-04b.json"
if exist "data\q\12지구02-04a.json" del /q "data\q\12지구02-04a.json"
if exist "data\img\12지구02-04b-0.json" del /q "data\img\12지구02-04b-0.json"
if exist "data\img\12지구02-04a-0.json" del /q "data\img\12지구02-04a-0.json"
echo 끝났습니다.
pause
