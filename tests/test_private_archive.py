import io,pathlib,sys,tarfile,tempfile,unittest
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'scripts'))
from private_archive import extract_archive

class PrivateArchiveTests(unittest.TestCase):
 def test_valid_regular_files(self):
  with tempfile.TemporaryDirectory(prefix='zea-archive-test-') as folder:
   root=pathlib.Path(folder);archive=root/'valid.tar'
   with tarfile.open(archive,'w') as file:
    item=tarfile.TarInfo('snapshot/example.json');item.size=2;file.addfile(item,io.BytesIO(b'{}'))
   output=root/'output';output.mkdir();extract_archive(archive,output)
   self.assertEqual((output/'snapshot/example.json').read_bytes(),b'{}')
 def test_traversal_links_duplicates_and_unexpected_roots(self):
  with tempfile.TemporaryDirectory(prefix='zea-archive-test-') as folder:
   root=pathlib.Path(folder)
   for index,names in enumerate([['../outside'],['/outside'],['snapshot/../outside'],['snapshot/secret:stream'],['unexpected'],['snapshot/a','snapshot/A'],['snapshot/link']]):
    archive=root/(str(index)+'.tar')
    with tarfile.open(archive,'w') as file:
     for name in names:
      item=tarfile.TarInfo(name)
      if name.endswith('/link'): item.type=tarfile.SYMTYPE;item.linkname='../outside'
      file.addfile(item)
    output=root/('output'+str(index));output.mkdir()
    with self.assertRaises(ValueError):extract_archive(archive,output)
   self.assertFalse((root/'outside').exists())

if __name__=='__main__': unittest.main()
