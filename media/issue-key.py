"""Generate an owner-scoped bearer and a matching D1 enrollment statement locally."""
import argparse
import hashlib
import os
import re
import secrets
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument('project')
p.add_argument('owner')
p.add_argument('role', choices=['read','write'])
p.add_argument('prefix', help='new local filename prefix')
args = p.parse_args()
if not all(re.fullmatch(r'[a-z0-9][a-z0-9-]{0,63}', s) for s in (args.project, args.owner, args.prefix)):
    p.error('Use lowercase alphanumeric names and hyphens')
os.umask(0o077)
token = secrets.token_urlsafe(32)
digest = hashlib.sha256(token.encode()).hexdigest()
for suffix,value in [('key',token),('sql',f"INSERT INTO access_keys VALUES('{digest}','{args.project}','{args.owner}','{args.role}');")]:
    with Path(f'{args.prefix}.local.{suffix}').open('x') as f:
        f.write(value+'\n')
