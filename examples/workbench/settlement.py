"""One order, one asset, fixed fee. Synthetic snapshots, no RPC or real funds."""
import sqlite3


def seed(db):
    db.executescript('''
    CREATE TABLE blocks(hash TEXT PRIMARY KEY, parent TEXT);
    CREATE TABLE logs(hash TEXT, idx INTEGER, amount INTEGER NOT NULL,
                      PRIMARY KEY(hash,idx));
    CREATE TABLE head(singleton INTEGER PRIMARY KEY CHECK(singleton=1),
                      tip TEXT NOT NULL, confirmed INTEGER NOT NULL);
    CREATE TABLE settled(id TEXT PRIMARY KEY, tip TEXT NOT NULL, gross INTEGER NOT NULL);
    CREATE TABLE journal(id TEXT, account TEXT, amount INTEGER NOT NULL,
                         PRIMARY KEY(id,account));
    CREATE TABLE outbox(event TEXT PRIMARY KEY, net INTEGER NOT NULL);
    CREATE TABLE inbox(event TEXT PRIMARY KEY, net INTEGER NOT NULL);
    INSERT INTO blocks VALUES ('x','g'),('y','x'),('z','x'),('w','x');
    INSERT INTO logs VALUES ('x',0,60),('y',0,40),('w',0,60);
    INSERT INTO head VALUES (1,'y',1);
    ''')


def total(db, tip):
    # UNION deduplicates repeated block ids even in malformed cycles.
    value, anchored = db.execute('''
        WITH RECURSIVE path(hash) AS (
          SELECT ? UNION SELECT b.parent FROM blocks b JOIN path p ON b.hash=p.hash
        )
        SELECT coalesce(sum(l.amount),0), max(p.hash='g')
        FROM path p LEFT JOIN logs l ON p.hash=l.hash
    ''', (tip,)).fetchone()
    if not anchored:
        raise ValueError('no path to anchor')
    return value


def post(db, tip):
    with db:
        db.execute('BEGIN IMMEDIATE')
        if db.execute('SELECT tip,confirmed FROM head').fetchone() != (tip, 1):
            raise ValueError('stale or unconfirmed')
        gross = total(db, tip)
        if gross != 100:
            raise ValueError('amount mismatch')
        old = db.execute("SELECT tip,gross FROM settled WHERE id='A'").fetchone()
        if old:
            if old != (tip, gross):
                raise ValueError('changed evidence')
            return False
        db.execute("INSERT INTO settled VALUES ('A',?,?)", (tip, gross))
        db.executemany("INSERT INTO journal VALUES ('A',?,?)",
                       [('asset', gross), ('payable', 2-gross), ('fee', -2)])
        db.execute("INSERT INTO outbox VALUES ('settle:A',?)", (gross-2,))
        return True


def receive(db, event, net):
    # The inbox row itself is the simulated recipient's durable effect.
    with db:
        inserted = db.execute('INSERT INTO inbox VALUES (?,?) ON CONFLICT(event) DO NOTHING',
                              (event, net)).rowcount
        if db.execute('SELECT net FROM inbox WHERE event=?', (event,)).fetchone() != (net,):
            raise ValueError('conflicting payload')
        return bool(inserted)


def gap(db):
    db.execute('BEGIN')
    with db:
        tip, posted = db.execute("SELECT h.tip,s.gross FROM head h CROSS JOIN settled s WHERE s.id='A'").fetchone()
        return total(db, tip) - posted


def audit(db):
    # Independent expectations for this fixed fixture, including missing/extra rows.
    actual = dict(db.execute("SELECT account, amount FROM journal WHERE id='A'"))
    expected = {'asset': 100, 'payable': -98, 'fee': -2}
    return [(k, expected.get(k), actual.get(k)) for k in sorted(expected.keys() | actual.keys())
            if expected.get(k) != actual.get(k)]


if __name__ == '__main__':
    conn = sqlite3.connect(':memory:')
    seed(conn)
    print('observed', {k: total(conn, k) for k in 'yzw'})
    print('first / retry', post(conn, 'y'), post(conn, 'y'))
    print('allocation differences', audit(conn))
    with conn:
        conn.execute("UPDATE head SET tip='z', confirmed=0")
    print('observed minus posted', gap(conn))
    conn.close()
