import sqlite3
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import settlement as s


class SettlementTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = tmp.name + '/orders.db'
        self.db = sqlite3.connect(self.path)
        self.addCleanup(self.db.close)
        s.seed(self.db)

    def rows(self, table):
        return self.db.execute('SELECT * FROM ' + table).fetchall()

    def test_snapshot(self):
        self.assertEqual(s.total(self.db, 'y'), 100)
        self.assertEqual(s.total(self.db, 'z'), 60)
        self.assertEqual(s.total(self.db, 'w'), 120)
        with self.assertRaises(ValueError):
            s.total(self.db, 'missing')

    def test_not_eligible(self):
        for tip in ['z', 'w']:
            with self.db:
                self.db.execute('UPDATE head SET tip=?', (tip,))
            with self.assertRaisesRegex(ValueError, 'amount mismatch'):
                s.post(self.db, tip)
        self.assertEqual(self.rows('journal'), [])

    def test_unconfirmed_match(self):
        with self.db:
            self.db.execute('UPDATE head SET confirmed=0')
        with self.assertRaises(ValueError):
            s.post(self.db, 'y')

    def test_stale_snapshot(self):
        with self.db:
            self.db.execute("UPDATE head SET tip='z'")
        with self.assertRaises(ValueError):
            s.post(self.db, 'y')

    def test_atomic_failure(self):
        self.db.execute("CREATE TRIGGER fail BEFORE INSERT ON outbox BEGIN SELECT RAISE(ABORT,'offline'); END")
        with self.assertRaises(sqlite3.IntegrityError):
            s.post(self.db, 'y')
        self.assertEqual(self.rows('settled'), [])
        self.assertEqual(self.rows('journal'), [])
        self.db.execute('DROP TRIGGER fail')
        self.assertTrue(s.post(self.db, 'y'))

    def test_concurrent_duplicate(self):
        start = Barrier(2)
        def worker(_):
            db = sqlite3.connect(self.path)
            try:
                start.wait(timeout=5)
                return s.post(db, 'y')
            finally:
                db.close()
        with ThreadPoolExecutor(2) as pool:
            self.assertCountEqual(pool.map(worker, range(2)), [True, False])
        self.assertCountEqual(self.rows('journal'), [('A','asset',100),('A','payable',-98),('A','fee',-2)])
        self.assertEqual(self.rows('outbox'), [('settle:A',98)])

    def test_replay_and_payload_conflict(self):
        s.post(self.db, 'y')
        event = self.rows('outbox')[0]
        self.assertTrue(s.receive(self.db, *event))
        self.assertFalse(s.receive(self.db, *event))
        with self.assertRaises(ValueError):
            s.receive(self.db, event[0], 99)
        self.assertEqual(self.rows('inbox'), [('settle:A',98)])

    def test_reorg_after_post(self):
        s.post(self.db, 'y')
        with self.db:
            self.db.execute("UPDATE head SET tip='z'")
        self.assertEqual(s.gap(self.db), -40)
        self.assertEqual(len(self.rows('journal')), 3)

    def test_wrong_allocation_balances(self):
        s.post(self.db, 'y')
        with self.db:
            self.db.execute("UPDATE journal SET amount=CASE account WHEN 'fee' THEN -3 ELSE -97 END WHERE account!='asset'")
        self.assertEqual(sum(r[2] for r in self.rows('journal')), 0)
        self.assertEqual(s.audit(self.db), [('fee',-2,-3),('payable',-98,-97)])


if __name__ == '__main__':
    unittest.main()
