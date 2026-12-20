"""Bounded, regular-file-only extraction for a decrypted private backup."""
import pathlib,tarfile

def extract_archive(archive_path,output):
 with tarfile.open(archive_path,'r:') as archive:
  members=archive.getmembers()
  if len(members)>1200 or sum(m.size for m in members)>350*1024*1024: raise ValueError('Archive exceeds recovery limits')
  names=set()
  for member in members:
   name=pathlib.PurePosixPath(member.name)
   if (not member.isfile() and not member.isdir()) or name.is_absolute() or '..' in name.parts or '\\' in member.name or ':' in member.name: raise ValueError('Unsafe recovery archive')
   if not name.parts or name.parts[0] not in ('snapshot','health.json'): raise ValueError('Unexpected archive entry')
   canonical=str(name).casefold()
   if canonical in names: raise ValueError('Duplicate archive path')
   names.add(canonical)
  archive.extractall(output,members=members,filter='data')
