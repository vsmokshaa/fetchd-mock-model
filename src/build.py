import os, re, sys
# Build the single-file prototype: index_tpl.html + base.css + NN-*.css + NN-*.js (sorted). Optional arg: output path.
D=os.path.dirname(os.path.abspath(__file__))
tpl=open(D+'/index_tpl.html').read()
files=sorted(os.listdir(D))
css=open(D+'/base.css').read()+''.join('\n'+open(D+'/'+f).read() for f in files if re.match(r'^\d\d-.*\.css$',f))
js=''.join(open(D+'/'+f).read()+'\n' for f in files if re.match(r'^\d\d-.*\.js$',f))
out=tpl.replace('/*%%CSS%%*/',css).replace('/*%%JS%%*/',js)
dest=sys.argv[1] if len(sys.argv)>1 else D+'/dist/fetchd-prototype.html'
os.makedirs(os.path.dirname(dest),exist_ok=True)
open(dest,'w').write(out)
print('built',len(out),dest)
