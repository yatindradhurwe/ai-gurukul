#!/usr/bin/env bash
# Asks for the few settings only you know, makes the secrets, and writes them to .env. Run it once: ./setup.sh
set -euo pipefail
cd "$(dirname "$0")"
if [ -e .env ]; then
  echo ".env is already here. Change it with: nano .env"
  echo "Do not delete it: the database and everyone's sign-in depend on its passwords."
  exit 1
fi
ask() { local v; read -rp "$1" v; v="${v:-${3:-}}"; [ -n "$v" ] || { echo "This one is needed."; exit 1; }; [[ "$v" != *"'"* ]] || { echo "Please leave out the ' character."; exit 1; }; printf -v "$2" %s "$v"; }

ask "Domain of the site, for example lms.example.com: " DOMAIN
DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN%/}"
ask "SMTP server [email-smtp.ap-south-1.amazonaws.com]: " SMTP_HOST email-smtp.ap-south-1.amazonaws.com
ask "SMTP user name: " SMTP_USER
ask "SMTP password: " SMTP_PASSWORD
ask "Send emails from, for example no-reply@example.com: " MAIL_FROM

umask 077
{
  echo "# Made by setup.sh. Keep a copy somewhere safe, and never put it on GitHub."
  echo "DOMAIN='$DOMAIN'"
  echo "SMTP_HOST='$SMTP_HOST'"
  echo "SMTP_PORT=587"
  echo "SMTP_USER='$SMTP_USER'"
  echo "SMTP_PASSWORD='$SMTP_PASSWORD'"
  echo "MAIL_FROM='$MAIL_FROM'"
  echo "DB_PASSWORD=$(openssl rand -hex 24)"
  echo "SERVICE_TOKEN=$(openssl rand -hex 32)"
  # One line, with \n where the key has a new line. core-service turns them back.
  echo "JWT_PRIVATE_KEY='$(openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 2>/dev/null | awk '{printf "%s\\n", $0}')'"
  echo "# Turns on Joy, the AI tutor. Read the note about where student questions go first."
  echo "ANTHROPIC_API_KEY="
} > .env
echo "Settings saved in $(pwd)/.env"
