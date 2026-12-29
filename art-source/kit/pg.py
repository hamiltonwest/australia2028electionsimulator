from PIL import Image
for x,n in(('p','with pictures'),('n','without pictures')):
 a=Image.open(f'/tmp/try/ck{x}.png').convert('RGB');a.save(f'/home/claude/drafts/Checklist {n}.png')
