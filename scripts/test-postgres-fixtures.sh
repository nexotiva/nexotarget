#!/usr/bin/env bash
# CI-only disposable local clusters. No externally configured database is used.
set -euo pipefail
umask 077
if [[ "$(id -u)" == 0 ]]; then echo "Fixture must run as an unprivileged user" >&2; exit 1; fi
bindir="$(pg_config --bindir)"
for tool in initdb pg_ctl psql; do
  if [[ ! -x "$bindir/$tool" ]]; then echo "PostgreSQL server tools unavailable" >&2; exit 1; fi
done
root="$(mktemp -d)"
cleanup() {
  for d in "$root/stage" "$root/other"; do
    if [[ -f "$d/postmaster.pid" ]]; then "$bindir/pg_ctl" -D "$d" -m immediate -w stop >/dev/null 2>&1 || true; fi
  done
  rm -rf -- "$root"
}
trap cleanup EXIT
# Completely independent clusters, roles, and trust roots; loopback only.
for name in stage other; do
  d="$root/$name"
  if [[ "$name" == stage ]]; then port=55431; else port=55432; fi
  password="$(openssl rand -hex 24)"
  writer_password="$(openssl rand -hex 24)"
  printf '%s\n' "$(openssl rand -hex 24)" > "$root/$name.admin"
  "$bindir/initdb" -D "$d" --username=fixture_admin --pwfile="$root/$name.admin" --auth-local=trust --auth-host=scram-sha-256 --no-locale --encoding=UTF8 >/dev/null
  openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=nexotarget-$name" -addext "subjectAltName=IP:127.0.0.1" -addext "basicConstraints=critical,CA:TRUE" -keyout "$d/server.key" -out "$d/server.crt" >/dev/null 2>&1
  chmod 600 "$d/server.key"
  cat >> "$d/postgresql.conf" <<CONF
listen_addresses = '127.0.0.1'
port = $port
unix_socket_directories = '$d'
ssl = on
ssl_cert_file = 'server.crt'
ssl_key_file = 'server.key'
password_encryption = 'scram-sha-256'
CONF
  # A TLS server that offers trust (no SCRAM) must not be accepted by the driver.
  { printf '%s\n' 'hostssl fixture_app nexotarget_nobind 127.0.0.1/32 trust'; cat "$d/pg_hba.conf"; } > "$d/pg_hba.fixture"
  mv "$d/pg_hba.fixture" "$d/pg_hba.conf"
  "$bindir/pg_ctl" -D "$d" -l "$d/server.log" -w start >/dev/null
  # Only provisioning of disposable fixtures, never production or application data.
  psql_admin=("$bindir/psql" -X -w -v ON_ERROR_STOP=1 -h "$d" -p "$port" -U fixture_admin -d postgres)
  "${psql_admin[@]}" -q -c "CREATE ROLE nexotarget_probe LOGIN PASSWORD '$password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;" >/dev/null
  "${psql_admin[@]}" -q -c "CREATE DATABASE fixture_app;" >/dev/null
  "${psql_admin[@]}" -d fixture_app -q -c "GRANT CONNECT ON DATABASE fixture_app TO nexotarget_probe; GRANT EXECUTE ON FUNCTION pg_catalog.pg_control_system() TO nexotarget_probe; CREATE TABLE public.fixture_guard(id integer); INSERT INTO public.fixture_guard VALUES (1); REVOKE ALL ON TABLE public.fixture_guard FROM PUBLIC, nexotarget_probe;" >/dev/null
  "${psql_admin[@]}" -q -c "CREATE ROLE nexotarget_nobind LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;" >/dev/null
  "${psql_admin[@]}" -d fixture_app -q -c "GRANT CONNECT ON DATABASE fixture_app TO nexotarget_nobind; GRANT EXECUTE ON FUNCTION pg_catalog.pg_control_system() TO nexotarget_nobind;" >/dev/null
  # The unbound role has sufficient metadata access; denial must be authentication, not SQL privileges.
  PGSSLMODE=verify-full PGSSLROOTCERT="$d/server.crt" PGCHANNELBINDING=disable "$bindir/psql" -X -w -Atq -h 127.0.0.1 -p "$port" -U nexotarget_nobind -d fixture_app -c "SELECT system_identifier::text FROM pg_catalog.pg_control_system()" >/dev/null
  "${psql_admin[@]}" -q -c "CREATE ROLE nexotarget_executor LOGIN PASSWORD '$writer_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;" >/dev/null
  "${psql_admin[@]}" -d fixture_app -q -c "CREATE SCHEMA nexotarget_sandbox; CREATE SCHEMA nexotarget_guard; CREATE TABLE nexotarget_guard.applied_approvals(approval_id uuid PRIMARY KEY, artifact_digest text NOT NULL); REVOKE ALL ON SCHEMA nexotarget_guard FROM PUBLIC; REVOKE ALL ON TABLE nexotarget_guard.applied_approvals FROM PUBLIC; GRANT CONNECT ON DATABASE fixture_app TO nexotarget_executor; GRANT EXECUTE ON FUNCTION pg_catalog.pg_control_system() TO nexotarget_executor; GRANT USAGE,CREATE ON SCHEMA nexotarget_sandbox TO nexotarget_executor; GRANT USAGE ON SCHEMA nexotarget_guard TO nexotarget_executor; GRANT SELECT,INSERT ON TABLE nexotarget_guard.applied_approvals TO nexotarget_executor;" >/dev/null
  systemid="$("${psql_admin[@]}" -Atq -c 'SELECT system_identifier::text FROM pg_catalog.pg_control_system()')"
  oid="$("${psql_admin[@]}" -Atq -c "SELECT oid::text FROM pg_catalog.pg_database WHERE datname='fixture_app'")"
  digest="$(sha256sum "$d/server.crt" | cut -d' ' -f1)"
  if [[ "$name" == stage ]]; then prefix=NX_STAGE; else prefix=NX_OTHER; fi
  export "${prefix}_WRITER_PASSWORD=$writer_password" "${prefix}_PASSWORD=$password" "${prefix}_SYSTEM=$systemid" "${prefix}_OID=$oid" "${prefix}_CA=$d/server.crt" "${prefix}_DIGEST=$digest"
done
export NX_GIT="$(command -v git)"
node tests/postgres-live.mjs
# Independently assert no mutation of the sentinel on either disposable database.
for name in stage other; do
  if [[ "$name" == stage ]]; then port=55431; else port=55432; fi
  count="$("$bindir/psql" -X -w -Atq -h "$root/$name" -p "$port" -U fixture_admin -d fixture_app -c 'SELECT count(*) FROM public.fixture_guard')"
  [[ "$count" == 1 ]]
  admin=("$bindir/psql" -X -w -Atq -h "$root/$name" -p "$port" -U fixture_admin -d fixture_app)
  applied="$("${admin[@]}" -c "SELECT count(*) FROM nexotarget_guard.applied_approvals")"
  tables="$("${admin[@]}" -c "SELECT count(*) FROM pg_catalog.pg_tables WHERE schemaname='nexotarget_sandbox'")"
  if [[ "$name" == stage ]]; then
    [[ "$applied" == 1 && "$tables" == 1 ]]
    [[ "$("${admin[@]}" -c "SELECT to_regclass('nexotarget_sandbox.nx_approved') IS NOT NULL")" == t ]]
    [[ "$("${admin[@]}" -c "SELECT count(*) FROM nexotarget_sandbox.nx_approved")" == 0 ]]
  else
    [[ "$applied" == 0 && "$tables" == 0 ]]
  fi
done
echo "Protected executor durable ledger and exactly one approved staging table independently confirmed; wrong target unchanged"
echo "Disposable PostgreSQL identity and no-write fixtures passed"
