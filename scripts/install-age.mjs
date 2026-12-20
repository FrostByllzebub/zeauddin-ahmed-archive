import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const directory=process.argv[2];
if(!directory||fs.existsSync(directory))throw Error('Choose a new age installation directory');
const releases={
 'linux-x64':{file:'age-v1.3.1-linux-amd64.tar.gz',sha256:'bdc69c09cbdd6cf8b1f333d372a1f58247b3a33146406333e30c0f26e8f51377'},
 'win32-x64':{file:'age-v1.3.1-windows-amd64.zip',sha256:'c56e8ce22f7e80cb85ad946cc82d198767b056366201d3e1a2b93d865be38154'},
};
const release=releases[process.platform+'-'+process.arch];if(!release)throw Error('Unsupported age platform');
const response=await fetch('https://github.com/FiloSottile/age/releases/download/v1.3.1/'+release.file,{signal:AbortSignal.timeout(60000)});
if(!response.ok)throw Error('Official age download failed');const data=Buffer.from(await response.arrayBuffer());
if(createHash('sha256').update(data).digest('hex')!==release.sha256)throw Error('Official age archive digest mismatch');
fs.mkdirSync(directory,{mode:0o700});const archive=path.join(directory,release.file);fs.writeFileSync(archive,data,{flag:'wx',mode:0o600});
const extracted=spawnSync('tar',['-xf',archive,'-C',directory],{encoding:'utf8'});if(extracted.status!==0)throw Error('Verified age extraction failed');
const binary=path.resolve(directory,'age','age'+(process.platform==='win32'?'.exe':''));
const version=spawnSync(binary,['--version'],{encoding:'utf8'});if(version.status!==0||!version.stdout.includes('1.3.1'))throw Error('Unexpected age executable version');
console.log('Verified official age '+version.stdout.trim());
if(process.env.GITHUB_PATH)fs.appendFileSync(process.env.GITHUB_PATH,path.dirname(binary)+'\n');
