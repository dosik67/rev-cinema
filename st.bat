@echo off
setlocal

git config --global user.name "dosik67"
git config --global user.email "trabajzandos@gmail.com"

git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/dosik67/rev-cinema.git
git push -u origin main

echo.
echo Репозиторий успешно загружен на GitHub!
echo Теперь запустите: npm run deploy
pause
