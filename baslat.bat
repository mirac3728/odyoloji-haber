@echo off
echo ===================================================
echo   Odyoloji Haber Portali Baslatiliyor...
echo ===================================================
echo.
echo Siteniz ozel proxy sunucusuyla birlikte aciliyor...
echo Bu siyah pencereyi kapatmayin! Kapattiginizda site veri cekemez.
echo.
start http://localhost:8000
python server.py
pause
