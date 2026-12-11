#!/usr/bin/env bash
# tizimchibek.uz saytini serverga yuklash (Git Bash'dan: bash tizimchibek/deploy/deploy.sh)
set -euo pipefail
HOST=root@77.216.149.62
DIR="$(cd "$(dirname "$0")/.." && pwd)"
ssh "$HOST" 'mkdir -p /var/www/tizimchibek'
scp -r "$DIR/index.html" "$DIR/img" "$DIR/tannarx" "$HOST:/var/www/tizimchibek/"
# nginx konfiguratsiyasi faqat birinchi marta qo'yiladi (certbot keyin uni SSL bilan to'ldiradi)
ssh "$HOST" 'test -f /etc/nginx/sites-available/tizimchibek' || {
  scp "$DIR/deploy/tizimchibek.nginx" "$HOST:/etc/nginx/sites-available/tizimchibek"
  ssh "$HOST" 'ln -sf /etc/nginx/sites-available/tizimchibek /etc/nginx/sites-enabled/tizimchibek'
}
ssh "$HOST" 'nginx -t && systemctl reload nginx'
echo "Tayyor: http://tizimchibek.uz (DNS serverga qaragan bo'lsa)"
