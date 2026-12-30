# écrit fichiers.json : liste des fichiers lourds avec taille et empreinte, pour le téléchargement complet
import hashlib,json,os
r=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');L=[]
for d in('cars','img','maps','snd','musique'):
    for p,_,fs in os.walk(os.path.join(r,d)):
        for f in sorted(fs):
            q=os.path.join(p,f);b=open(q,'rb').read();L.append([os.path.relpath(q,r).replace(os.sep,'/'),len(b),hashlib.sha1(b).hexdigest()[:10]])
# deuxième dépôt (../horizon-libre-2) : mêmes règles, chemins relatifs au jeu
R2=os.path.join(r,'..','horizon-libre-2')
for d in('cars','img','musique'):
    for p,_,fs in os.walk(os.path.join(R2,d)):
        for f in sorted(fs):
            q=os.path.join(p,f);b=open(q,'rb').read();L.append(['../horizon-libre-2/'+os.path.relpath(q,R2).replace(os.sep,'/'),len(b),hashlib.sha1(b).hexdigest()[:10]])
# troisième dépôt : ciels et voitures en haute définition ; les films restent en ligne
R3=os.path.join(r,'..','horizon-libre-3')
for d in('cars','img'):
    for p,_,fs in os.walk(os.path.join(R3,d)):
        for f in sorted(fs):
            q=os.path.join(p,f);b=open(q,'rb').read();L.append(['../horizon-libre-3/'+os.path.relpath(q,R3).replace(os.sep,'/'),len(b),hashlib.sha1(b).hexdigest()[:10]])
# quatrième dépôt, seulement une fois envoyé
R4=os.path.join(r,'..','horizon-libre-4')
if os.path.exists(os.path.join(R4,'.git','refs','remotes','origin','main')):
    for f in sorted(os.listdir(os.path.join(R4,'cars'))):
        b=open(os.path.join(R4,'cars',f),'rb').read();L.append(['../horizon-libre-4/cars/'+f,len(b),hashlib.sha1(b).hexdigest()[:10]])
json.dump(sorted(L),open(os.path.join(r,'fichiers.json'),'w'),separators=(',',':'));print(len(L),sum(x[1]for x in L)/1e6)
import re
I=os.path.join(r,'index.html');h=re.sub(r'(<meta name="version" content=")[^"]*','\\1',open(I).read());open(I,'w').write(h)
v=hashlib.sha1()
for p in['index.html','sw.js','fichiers.json']+sorted(os.path.relpath(os.path.join(p,f),r)for p,_,fs in os.walk(os.path.join(r,'js'))for f in fs):v.update(open(os.path.join(r,p),'rb').read())
V=v.hexdigest()[:12];open(I,'w').write(h.replace('<meta name="version" content="','<meta name="version" content="'+V,1));json.dump({'v':V,'f':['js/'+f for f in sorted(os.listdir(os.path.join(r,'js'))) if f.endswith('.js')]},open(os.path.join(r,'version.json'),'w'));print('version',v.hexdigest()[:12])
