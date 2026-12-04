// Упаковка FULL-архива: node tools/pack.js  -> /mnt/user-data/outputs/ig-calendar_vX.Y_FULL.zip (worker.js в корне)
const fs=require('fs'),p=require('path'),{spawnSync}=require('child_process'),root=p.join(__dirname,'..');
const V=fs.readFileSync(p.join(root,'js/00-version.js'),'utf8').match(/VERSION='(\d+\.\d+)/)[1],out=process.argv[2]||'/mnt/user-data/outputs';
fs.mkdirSync(out,{recursive:true});const z=p.join(out,`ig-calendar_v${V}_FULL.zip`);if(fs.existsSync(z))fs.unlinkSync(z);
const py=`import zipfile,os,sys\nr,z=sys.argv[1],sys.argv[2]\nf=zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED)\nfor d,ds,fs in os.walk(r):\n  ds[:]=[x for x in ds if not x.startswith('.') and x!='node_modules']\n  for n in fs:\n    if n.endswith('.zip') or n.startswith('.'):continue\n    a=os.path.join(d,n);f.write(a,os.path.relpath(a,r))\nf.close()`;
const r=spawnSync('python3',['-c',py,root,z],{encoding:'utf8'});if(r.status){console.log(r.stderr);process.exit(1)}console.log('Архив:',z);
