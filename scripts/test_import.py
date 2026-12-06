import unittest,tempfile,shutil,importlib
from pathlib import Path
validate=importlib.import_module('import').validate
class ImportTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name)
        shutil.copytree(Path(__file__).resolve().parents[1]/'data',self.root/'data')
    def tearDown(self): self.tmp.cleanup()
    def test_valid(self): self.assertEqual(len(validate(self.root)['booths']),27)
    def bad(self,line):
        p=self.root/'data/booths.csv';p.write_text(p.read_text()+line+'\n')
        with self.assertRaises(ValueError): validate(self.root)
    def test_duplicate(self): self.bad('B01,demo,1,1')
    def test_hall(self): self.bad('B99,unknown,1,1')
    def test_coordinates(self): self.bad('B99,demo,,1')
    def test_pending(self):
        p=self.root/'data/exhibitors.csv';p.write_text(p.read_text()+'Pending Test,,Camping,\n')
        self.assertEqual(validate(self.root)['exhibitors'][-1]['booth_id'],'')

