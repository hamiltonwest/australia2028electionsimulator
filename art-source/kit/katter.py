s=open('joh.py').read();s=s[:s.rindex("if __name__")]
def R(a,b):
 global s
 assert a in s,a;s=s.replace(a,b)
R("SIG=('joh-sig.png','left:53px;top:398px;width:166px')","SIG=('katter-sig.png','left:49px;top:412px;width:152px;filter:drop-shadow(0 .5px 1px #1a0f0acc) drop-shadow(0 0 3px #1a0f0a99)')");R("joh-mix.png","katter-a.png");R("'Premier',25","'Kennedy',25");R("'Joh',17","'Bob',17");R("'Bjelke-Petersen',22.5,AR,I,'center',ar(800,96","'Katter',25,AR,I,'center',ar(800,100");R("'Nationals',25","'KAP',27")
R("'Joh Bjelke-Petersen',31","'Bob Katter',34");R("31st Premier of Queensland, Nationals","Member for Kennedy, KAP");R("'Joh Bjelke-Petersen',21","'Bob Katter',21");R("No. 1 of 2","No. 2 of 2")
i=s.index(" rows=((");j=s.index("\n",i);s=s[:i]+" rows=(('Born','22 May 1945'),('Birthplace','Cloncurry, Queensland'),('Trade','Mount Isa mine labourer'),('State MP','Flinders, 1974 to 1992'),('Federal MP','Kennedy, since March 1993'))"+s[j:]
i=s.index(" el=((");j=s.index("\n",i);s=s[:i]+" el=(('1974','Flinders','Nationals','63.8%'),('1993','Kennedy','Nationals','52.9%'),('2001','Kennedy','Independent','69.7%'),('2010','Kennedy','Independent','68.3%'),('2013','Kennedy','KAP','52.2%'),('2022','Kennedy','KAP','63.1%'),('2025','Kennedy','KAP','65.8%'))"+s[j:]
R("('Election','Won By','Seats Won','Labor Seats')","('Key Wins','Seat','Party','Final Vote')");R("rh*3,tw","rh*1,tw");R("i in(0,3)","i in(0,1)")
i=s.index("'Queensland’s longest-serving");j=s.index("',16.5",i);s=s[:i]+"'Joined Joh’s government, then won his father’s old seat. Quit the Nationals in 2001 and founded his own party in 2011. Father of the House since 2022.'"+s[j+1:]
R('<img src="joh-warm.png" style="width:84px;left:-27px;top:-20px">','<img src="katter-a.png" style="width:58px;left:-10px;top:-6px">')
exec(s)
h='<!doctype html><meta charset=utf-8>'+CSS+SVG
KF,KB=front(),back()
J={'__name__':'x'};exec(open('joh.py').read(),J)
open('katter.html','w').write(h+'<div class="sheet" id="a" style="grid-template-columns:repeat(2,400px);width:900px">'+J['front']()+KF+J['back']()+KB+'</div>')
for n,f,b in(('joh',J['front'](),J['back']()),('katter',KF,KB)):open(f'p{n}.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}</style>'+''.join(f'<div class="w" id="{i}" style="width:400px;height:560px">{x}</div>' for i,x in(('front',f),('back',b))))
