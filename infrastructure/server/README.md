# One public server

Runs every part of the platform on one machine, for example an Amazon EC2 machine with 8 GB of memory. Only Caddy is open to the internet. It gets the HTTPS certificate by itself.

| File | What it does |
|---|---|
| `setup.sh` | Asks for the domain and the email settings, makes the secrets, writes `.env`. Run once |
| `docker-compose.yml` | All parts, in production mode |
| `update.sh` | Saves the databases in `backups/`, gets the newest code of the branch, builds and starts it |
| `Caddyfile` | HTTPS and security headers |
| `passwords.sql` | Replaces the development passwords of the databases with the one in `.env` |
| `message-bridge/` | Sends sign-in codes and invites by email. SMS is refused until an SMS company is connected |

## Needs

- Ubuntu with Docker and its Compose plugin, 8 GB of memory, 40 GB of disk.
- Ports 80 and 443 open, and a domain whose A record points to the server.
- An SMTP account for email, for example Amazon SES, on port 587.

## First start

```bash
git clone -b aws-hosting https://github.com/yatindradhurwe/ai-gurukul.git
cd ai-gurukul/infrastructure/server
./setup.sh
docker compose up -d --build
docker compose run --rm core python -m app.seed --admin "Your Name" --email you@example.com
```

Then open `https://your-domain/forgot-password`, set a password with the code from the email, and sign in on the Email tab. A second code comes by email.

Give the first admin and all staff an email and **no phone number** until SMS works: core-service sends the code to the phone when there is one.

## Look after it

```bash
docker compose ps                    # what is running
docker compose logs --tail 50 core   # messages of one part
./update.sh                          # newest code
```

Restore a copy into an empty database (this replaces the data). "current user cannot be dropped" is normal:

```bash
docker compose down && docker volume rm ai-gurukul_db
docker compose up -d --wait db
zcat backups/FILE.sql.gz | docker compose exec -T db psql -q -U postgres
docker compose up -d
```

Copies in `backups/` are on the same disk. Also turn on daily backups of the whole machine, such as AWS Backup. `.env` is needed to read them: keep a copy of it in a safe place.
