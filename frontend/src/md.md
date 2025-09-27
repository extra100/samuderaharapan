git log --oneline --after="2025-03-18 00:00:00" --before="2025-03-18 23:59:59"
git checkout 2c507d7
git switch -c new-branch-name
git add .
git commit -m "Updated for deployment from March 18, 2025 commit"
git push origin new-branch-name
npm run build
sudo cp -r frontend/dist/* /var/www/wakanda90.online/
sudo systemctl reload nginx









