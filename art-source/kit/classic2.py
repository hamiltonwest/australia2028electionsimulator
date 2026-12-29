exec(open('classic.py').read().split("if __name__=='__main__':
 K=('me','mc');h='<!doctype html><meta charset=utf-8>'+CSS+SVG
 open('era.html','w').write(h+'<div class="sheet" id="s" style="grid-template-columns:400px 400px;width:900px">'+''.join(front(k) for k in K)+''.join(back(k) for k in K)+'</div>')
 for k,n in (('cu','curtin'),('ch','chifley'),('me','menzies'),('mc','mcewen')):
  f,b=(a1,a2) if k in ('cu','ch') else (front,back)
  open(f'pg-{n}.html','w').write(h+'<style>body{background:none!important;width:900px}.c{box-shadow:none!important}</style>'+f'<div class="w" id="front">{f(k)}</div><div class="w" id="back">{b(k)}</div><style>.w{{width:400px;height:560px}}</style>')
