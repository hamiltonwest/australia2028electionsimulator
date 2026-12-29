import re
N={
'robert_menzies':"[['The Forgotten People','radio',s(1,{r:14})],['Communist Party Ban','union',r(-6)]]",
'john_howard':"[['Howard’s Battlers','callin',r(16)],['WorkChoices','union',r(-7)]]",
'john_mcewen':"[['Black Jack’s Tariff Wall','held',r(6)],['Three Weeks as PM','late',r(-3)]]",
'malcolm_fraser':"[['Life Wasn’t Meant to Be Easy','dear',r(8)],['Kerr’s Cur','hostile',r(-6)]]",
'joh_bjelke_petersen':"[['Feeding the Chooks','press',s(1,{r:11})],['Fitzgerald Inquiry','hearing',r(-5)]]",
'harold_holt':"[['All the Way with LBJ','change',r(5)],['Vietnam Backlash','mediaCrew',r(-4)]]",
'john_gorton':"[['I Did It My Way','offIssue',r(8)],['Casting Vote','swing',r(-6)]]",
'doug_anthony':"[['PM from the Caravan','road',s(1,{r:13})],['One Shared Phone','phones',r(-6)]]",
'tim_fischer':"[['Akubra Diplomacy','hearingM',s(1,{r:15})],['Gun Law Backlash','farL',r(-5)]]",
'bob_brown':"[['Franklin River Blockade','hostile',s(1,{r:13})],['Heckling George Bush','tv',r(-6)]]",
'bob_katter':"[['Let a Thousand Blossoms Bloom','far',s(1,{r:7})],['Crocodile Tangent','mediaDiary',r(-3)]]",
'bob_hawke':"[['The Accord','union',s(2,{r:9})],['No Child in Poverty','policy',r(-6)]]",
'john_curtin':"[['Look to America','late',r(8)],['Conscription Fight','union',r(-6)]]",
'paul_keating':"[['The Big Picture','bigDiary',r(10)],['The Recession We Had to Have','market',r(-6)]]",
'ben_chifley':"[['Light on the Hill','rally',s(2,{r:8})],['Bank Nationalisation','mediaCrew',r(-3)]]",
'gough_whitlam':"[['It’s Time','middle',r(8)],['The Loans Affair','press',r(-7)]]",
'natasha_stott_despoja':"[['Youngest Woman in the Senate','mediaCrew',r(7)],['Rolled by Her Own Senators','split',r(-4)]]",
'don_chipp':"[['Keep the Bastards Honest','rivalL',r(9)],['Minor-Party Budget','bigCrew',r(-5)]]"}
f='/tmp/try/es/campaign-v2/leaderTraits.ts';s=open(f).read()
for k,v in N.items():
 s,n=re.subn(r"^ "+k+r":\[\[.*?\]\](,?)$",lambda m:" "+k+":"+v+m.group(1),s,flags=re.M);assert n==1,(k,n)
open(f,'w').write(s)
