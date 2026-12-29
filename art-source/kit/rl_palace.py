__name__='x'
src=open('palace.py').read()
exec(src)
numx=lambda k,n:''
import builtins
P='palace' if 'palace'=='palace' else 'steps'
builtins.open('rl_palace.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1000px;padding:0;background:#222}</style>'+''.join(f'<div class="wrap" id="p{i}">{flat("steps",i,75)}</div>' for i in range(9)))
