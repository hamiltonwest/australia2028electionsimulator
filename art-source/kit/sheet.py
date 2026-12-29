from PIL import Image
O='/home/claude/drafts/spills/';W=Image.new('RGB',(2520,2360),(43,39,33))
for i,n in enumerate(('hawke','rudd','abbott')):
  for j,s in enumerate(('front','back')):
    a=Image.open(f'{O}{n}-{s}.webp').convert('RGBA').resize((800,1120),1);W.paste(a,(30+i*830,40+j*1160),a)
W.save('/tmp/dual/z1.png')
