#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
lan_ip=${1:-$(ipconfig getifaddr en0)}
node -e 'if(require("net").isIP(process.argv[1])!==4) process.exit(1)' "$lan_ip"
mkdir -p .certs
umask 077
if [ ! -f .certs/ca.key ]; then
  openssl req -x509 -newkey rsa:2048 -nodes -days 180 -sha256 -keyout .certs/ca.key -out .certs/ca.crt -subj '/CN=Organic Compounds Lab Local CA' -config <(printf '[req]\ndistinguished_name=dn\nx509_extensions=ext\n[dn]\n[ext]\nbasicConstraints=critical,CA:TRUE,pathlen:0\nkeyUsage=critical,keyCertSign,cRLSign\n')
fi
openssl req -new -newkey rsa:2048 -nodes -keyout .certs/server.key -out .certs/server.csr -subj "/CN=$lan_ip"
printf 'subjectAltName=IP:%s,IP:127.0.0.1,DNS:localhost\nbasicConstraints=CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n' "$lan_ip" > .certs/extensions
openssl x509 -req -in .certs/server.csr -CA .certs/ca.crt -CAkey .certs/ca.key -CAcreateserial -out .certs/server.crt -days 90 -sha256 -extfile .certs/extensions
