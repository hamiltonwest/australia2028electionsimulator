import re
s=open('prep.py').read()
s=s.replace("src=src[:src.index('# ---- lower legs')]","src=src[:src.index('# clean rim')]").replace("A=np.clip((body-.35)/.3,0,1);u=","u=")
s=s.replace("A,5)[...,0]","A,5)[...,0] if 0 else full")
s=s.replace("bg=.74;","bg=.74;g=full;").replace("v=np.where(yy>604,bg,v);","").replace("in.png","in2.png")
open('prep2_run.py','w').write(s)
