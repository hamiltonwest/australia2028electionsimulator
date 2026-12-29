"""Build collection/careers.json: real terms, margins and ministries for every leader and candidate card.

Sources, cloned side by side into SRC (default /tmp/src), refreshed October to December 2026:
  github.com/palesl/ausPH                      Parliamentary Handbook terms and two-candidate results since 1919
  github.com/openaustralia/openaustralia-parser  ministers and shadow ministers
  github.com/RohanAlexander/australian_politicians  Cabinet lists, used to check the dates below
By-election margins since 2023 come from Wikipedia and, for Farrer, the AEC. State careers and party roles are written by hand.
Run: pip install rdata; python3 tools/careers.py; node --experimental-strip-types collection/generate.mjs
"""
import csv,os,re,json,collections,warnings,sys;warnings.filterwarnings('ignore')
import rdata
# State seats: points over 50 in the final two-candidate count, from Wikipedia's "Electoral results for the district of ..." pages, read 28 December 2026.
# None means no two-candidate count was published. UNOPPOSED lists the years nobody else stood.
STATE_MARGINS={
 'gladys_berejiklian':[(2003,50.2),(2007,64.5),(2011,78.1),(2015,74.5),(2019,71.03)],
 'mike_baird':[(2007,53.4),(2011,77.0),(2015,74.5)],
 'dominic_perrottet':[(2011,80.8),(2015,67.8),(2019,62.38),(2023,54.8)],
 'chris_minns':[(2015,56.9),(2019,51.77),(2023,68.3)],
 'kristina_keneally':[(2003,73.9),(2007,73.7),(2011,57.1)],
 'matt_kean':[(2011,62.1),(2015,68.9),(2019,66.30),(2023,58.0)],
 'john_barilaro':[(2011,52.1),(2015,52.5),(2019,61.61)],
 'dugald_saunders':[(2019,52.02),(2023,68.6)],
 'jeff_kennett':[(1976,64.6),(1979,59.1),(1982,56.6),(1985,55.6),(1988,55.59),(1992,59.3),(1996,58.6),(1999,56.8)],
 'daniel_andrews':[(2002,66.2),(2006,65.6),(2010,58.48),(2014,54.5),(2018,62.71),(2022,60.8)],
 'joh_bjelke_petersen':[(1947,None),(1950,75.2),(1953,None),(1956,None),(1957,70.4),(1960,None),(1963,72.3),(1966,74.2),(1969,78.2),(1972,73.7),(1974,83.4),(1977,78.3),(1980,81.8),(1983,78.5),(1986,77.5)],
 'annastacia_palaszczuk':[(2006,76.3),(2009,71.5),(2012,56.9),(2015,75.12),(2017,76.1),(2020,78.17)],
 'campbell_newman':[(2012,55.7)],
 'david_crisafulli':[(2012,60.19),(2017,68.0),(2020,66.57),(2024,71.32)],
 'mark_mcgowan':[(1996,57.5),(2001,65.6),(2005,62.3),(2008,60.6),(2013,63.2),(2017,73.4),(2021,87.7)],
 'roger_cook':[(2008,50.8),(2013,52.6),(2017,68.1),(2021,84.8),(2025,75.0)],
 'steven_marshall':[(2010,54.9),(2014,53.1),(2018,56.1),(2022,50.5)],
 'peter_malinauskas':[(2018,74.4),(2022,74.8),(2026,74.0)]}
UNOPPOSED={'joh_bjelke_petersen':[1953,1956]}
over=lambda v:None if v is None else round(v-50+1e-9,1)
SRC=os.environ.get('SRC','/tmp/src')
B=SRC+'/ausPH/inst/extdata/';V=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
T=rdata.read_rda(B+'tenures_raw.Rdata')['data'].to_dict('records')
rows=list(csv.DictReader(open(B+'main_elections_2cp.csv',encoding='utf-8-sig')));bye=list(csv.DictReader(open(B+'by_elections_2cp.csv',encoding='utf-8-sig')));miss=list(csv.DictReader(open(B+'missing_2cp.csv',encoding='utf-8-sig')))
cards=json.load(open(V+'collection/catalogue.json'))['cards']
key=lambda n:re.sub(r'[^a-z]+','_',n.lower().replace('ö','o').replace('à','a').replace("'",'').replace('’','')).strip('_')
people={}
for c in cards:people.setdefault(key(c['name']),c['name'])
alias={'bob_hawke':'HAWKE.*Robert','bob_katter':'KATTER.*Bob|KATTER.*Robert Carl','bob_brown':'BROWN.*Bob','bill_shorten':'SHORTEN','ben_chifley':'CHIFLEY','gough_whitlam':'WHITLAM.*Gough','don_chipp':'CHIPP','malcolm_fraser':'FRASER.*Malcolm','robert_menzies':'MENZIES','john_mcewen':'McEWEN, .*John','natasha_stott_despoja':'STOTT DESPOJA','jacinta_nampijinpa_price':'NAMPIJINPA|PRICE, .*Jacinta','penny_allman_payne':'ALLMAN','steph_hodgins_may':'HODGINS','max_chandler_mather':'CHANDLER-MATHER','david_smith':'SMITH, David Philip','sarah_hanson_young':'HANSON-YOUNG','elizabeth_watson_brown':'WATSON-BROWN','richard_di_natale':'DI NATALE','dai_le':r'^LE, ','ash_ambihaipahar':'AMBIHAIPAHAR','louise_miller_frost':'MILLER-FROST','alice_jordan_baird':'JORDAN-BAIRD','julie_ann_campbell':'CAMPBELL, .*Julie','john_anderson':'ANDERSON, .*John Duncan'}
names={}
for t in T:names.setdefault(t['PHID'],t['DisplayName'])
def find(k,n):
    if k in alias:return [p for p,d in names.items() if re.search(alias[k],d)]
    w=n.split();sur=w[-1].lower();out=[]
    for p,d in names.items():
        s,_,g=d.partition(',')
        if s.lower().replace('’',"'")==sur and re.search(r'\b'+w[0][:3],g,re.I):out.append(p)
    return out
out={};bad=[]
for k,n in people.items():
    ids=find(k,n)
    if len(ids)!=1:bad.append((k,[names[i] for i in ids][:8]));continue
    out[k]={'name':names[ids[0]],'terms':sorted([(str(t['DateStart'])[:10],str(t['DateEnd'])[:10],t['Electorate'],t['MemberOrSenator'],t['Description'][:110]) for t in T if t['PHID']==ids[0]])}
from datetime import date
out['bob_brown']={'name':'BROWN, Robert (Bob) James','terms':[]}
i=[p for p,d in names.items() if d=='BROWN, Robert (Bob) James'];assert len(i)==1
out['bob_brown']['terms']=sorted([(str(t['DateStart'])[:10],str(t['DateEnd'])[:10],t['Electorate'],t['MemberOrSenator'],t['Description'][:110]) for t in T if t['PHID']==i[0]])
def party(p):
    q=p.lower().replace('’',"'")
    for a,b in (("labor party (anti",'Labor (AC)'),('lang','Lang Labor'),('nuclear','Nuclear Dis.'),('country','Country'),('labor','Labor'),('labour','Labor'),('green','Greens'),('liberal national','LNP'),('country liberal','CLP'),('liberal','Liberal'),('national party','Nationals'),('the nationals','Nationals'),('nationals','Nationals'),('one nation','One Nation'),('independent','Independent'),('democrat','Democrats'),('katter','Katter’s'),('xenophon','NXT'),('centre alliance','Centre All.'),('united australia','UAP'),('nationalist','Nationalist'),('palmer','Palmer'),('communist','Communist')):
        if a in q:return b
    return {'lib':'Liberal','alp':'Labor','nat':'Nationals','grn':'Greens','ind':'Independent','np':'Nationals','cp':'Country','npa':'Nationals'}.get(q,p)
by=collections.defaultdict(list)
for src in (rows,miss,bye):
    for r in src:by[(r['Name'].lower(),r['Year'],src is bye)].append(r)
def build():
    res={};gaps=[]
    for k,o in out.items():
        sur=o['name'].split(',')[0].lower();log=[];sen=[]
        for a,z,seat,kind,desc in o['terms']:
            if kind!='Member':sen.append((a,z,seat));continue
            isbye='by-election' in desc.lower();yr=a[:4]
            if log and log[-1][0]==int(yr) and log[-1][1]==seat:continue
            L=[r for r in by[(seat.lower(),yr,isbye)] if r['Candidate']!='NA']
            me=[r for r in L if sur in r['Candidate'].lower() or r['Candidate'].lower().split(',')[0].strip() in sur]
            if len(me)>1:me=[r for r in me if r['Status']=='Elected'] or me[:1]
            share=float(me[0]['margin_percentage_2cp']) if me and me[0]['margin_percentage_2cp'] not in('NA','') else None
            ot=[r for r in L if me and r is not me[0]]
            if share is None or share<50 or share>=99:gaps.append((k,yr,seat,isbye,share,[(r['Candidate'],r['Party'],r['margin_percentage_2cp']) for r in L][:3]));share=None if share is None or share<50 or share>=99 else share
            log.append([int(yr),seat,round(share-50,1) if share else None,party(ot[0]['Party']) if ot and share else '',int(isbye)])
        res[k]={'log':log,'sen':sen,'terms':o['terms']}
    return res,gaps
import subprocess
# cabinet spells, curated; checked against the handbook-derived tables where those reach
E='2028-05-01';M='2022-05-23';F0='2022-06-01';L='2013-09-18';W='2007-12-03'
CAB={
'robert_menzies':['1934-10-12/1939-03-20','1939-04-26/1941-10-07','1949-12-19/1966-01-26'],
'john_howard':['1977-12-20/1983-03-11','1996-03-11/2007-12-03'],'john_mcewen':['1937-11-29/1939-04-26','1940-03-14/1941-10-07','1949-12-19/1971-02-05'],
'malcolm_fraser':['1968-02-28/1971-03-08','1971-08-20/1972-12-05','1975-11-11/1983-03-11'],'harold_holt':['1939-04-26/1940-03-14','1940-10-28/1941-10-07','1949-12-19/1967-12-19'],
'john_gorton':['1966-01-26/1971-08-13'],'doug_anthony':['1966-12-14/1972-12-05','1975-11-11/1983-03-11'],'tim_fischer':['1996-03-11/1999-07-20'],
'bob_hawke':['1983-03-11/1991-12-20'],'john_curtin':['1941-10-07/1945-07-05'],'paul_keating':['1975-10-21/1975-11-11','1983-03-11/1991-06-03','1991-12-20/1996-03-11'],
'ben_chifley':['1931-03-03/1932-01-06','1941-10-07/1949-12-19'],'gough_whitlam':['1972-12-05/1975-11-11'],'don_chipp':['1975-11-11/1975-12-22'],
'peter_costello':['1996-03-11/2007-12-03'],'john_anderson':['1996-03-11/2005-07-06'],'mark_vaile':['1997-10-09/2007-12-03'],
'warren_truss':['1999-07-20/2007-12-03',L+'/2016-02-18'],'tony_abbott':['2001-01-30/2007-12-03',L+'/2015-09-15'],'malcolm_turnbull':['2007-01-30/2007-12-03',L+'/2018-08-24'],
'julie_bishop':['2006-01-27/2007-12-03',L+'/2018-08-28'],'scott_morrison':[L+'/'+M],'barnaby_joyce':[L+'/2017-10-27','2017-12-06/2018-02-26','2021-06-22/'+M],
'christopher_pyne':[L+'/2019-05-29'],'peter_dutton':[L+'/'+M],'michaelia_cash':['2015-09-21/'+M],'josh_frydenberg':['2015-09-21/'+M],
'matt_canavan':['2016-07-19/2017-07-25','2017-10-27/2020-02-03'],'anne_ruston':['2019-05-29/'+M],'david_littleproud':['2017-12-20/'+M],'michael_mccormack':['2018-02-26/2021-06-22'],
'bridget_mckenzie':['2017-12-20/2020-02-02','2021-07-02/'+M],'darren_chester':['2016-02-18/2017-12-20','2020-02-06/2021-07-02'],'dan_tehan':['2017-12-20/'+M],
'sussan_ley':['2014-12-23/2017-01-13','2019-05-29/'+M],'angus_taylor':['2018-08-28/'+M],'melissa_price':['2018-08-28/2019-05-29','2021-03-30/'+M],
'keith_pitt':['2020-02-06/2021-07-02','2021-10-25/'+M],'alex_hawke':['2021-10-08/'+M],'andrew_gee':['2021-07-02/'+M],
'kevin_rudd':[W+'/2010-06-24','2010-09-14/2012-02-27','2013-06-27/'+L],'julia_gillard':[W+'/2013-06-27'],'wayne_swan':[W+'/2013-06-27'],'stephen_smith':[W+'/'+L],'stephen_conroy':[W+'/2013-07-01'],
'penny_wong':[W+'/'+L,M+'/'],'anthony_albanese':[W+'/'+L,M+'/'],'tony_burke':[W+'/'+L,F0+'/'],'chris_bowen':['2009-06-09/2013-03-25','2013-07-01/'+L,F0+'/'],
'bill_shorten':['2011-12-14/'+L,F0+'/2025-01-20'],'tanya_plibersek':['2011-12-14/'+L,F0+'/'],'mark_butler':['2011-12-14/'+L,F0+'/'],'jason_clare':['2013-03-25/'+L,F0+'/'],
'ed_husic':[F0+'/2025-05-13'],'mark_dreyfus':['2013-02-04/'+L,F0+'/2025-05-13'],'richard_marles':['2013-07-01/'+L,M+'/'],'jim_chalmers':[M+'/'],
'katy_gallagher':['2002-12-23/2014-12-11',M+'/'],'catherine_king':['2013-07-01/'+L,F0+'/'],'julie_collins':['2013-07-01/'+L,F0+'/'],
**{k:[F0+'/'] for k in('amanda_rishworth','clare_oneil','madeleine_king','michelle_rowland','murray_watt')},'anika_wells':['2025-01-20/'],'pat_conroy':['2024-07-29/'],'anne_aly':['2025-05-13/'],
}
import datetime as D
def d(s):
    s=s.replace('\xa0',' ').strip();
    for f in('%Y-%m-%d','%d.%m.%Y','%d %B %Y'):
        try:return D.datetime.strptime(s,f).date()
        except ValueError:pass
cat=json.load(open(V+'collection/catalogue.json'))['cards'];cand={key(c['name']):c for c in cat if c['kind']=='candidate'};lead={key(c['name']):c for c in cat if c['kind']!='candidate'}
P=SRC+'/openaustralia-parser/data/'
def clean(n):return re.sub(r"\b(Senator|the|The|Hon|Rt|Dr|Mr|Ms|Mrs|MP|OAM|AO|AM|QC|KC|SC|AC)\b|\.",'',n).split()
def roles(f):
    D=collections.defaultdict(list)
    for r in csv.reader(open(P+f,encoding='utf-8-sig')):
        if len(r)>3 and '/' in r[1]:
            a='-'.join(reversed(r[1].split('/')));b='-'.join(reversed(r[2].split('/'))) if r[2] else ''
            D[key(' '.join(clean(r[0])))].append((a,b,r[3]))
    return D
mi,sh=roles('ministers.csv'),roles('shadow-ministers.csv')
TODAY=D.date(2028,5,1)
def dd(s):return TODAY if not s or s.startswith('1900') else D.date.fromisoformat(s)
def yrs(L):
    L=sorted((dd(a),dd(b)) for a,b in L);t=0;end=None
    for a,b in L:
        if end and a<end:a=end
        if b>a:t+=(b-a).days;end=b
    return t/365.25
# Terms in state and territory parliaments, for years in Parliament
STATE={'robert_menzies':['1928-06-01/1934-09-01'],'bob_katter':['1974-12-07/1992-08-25'],'tim_fischer':['1971-02-13/1984-09-26'],'mehreen_faruqi':['2013-06-19/2018-08-14'],
'nick_mckim':['2002-07-20/2015-08-04'],'bob_brown':['1983-01-04/1993-02-13'],'mark_latham':['2019-03-23/'],'joh_bjelke_petersen':['1947-05-03/1987-12-01'],'gladys_berejiklian':['2003-03-22/2021-12-30'],
'matt_kean':['2011-03-26/2024-08-30'],'david_crisafulli':['2012-03-24/2015-01-31','2017-11-25/'],'jeff_kennett':['1976-03-20/1999-11-03'],'mike_baird':['2007-03-24/2017-01-23'],'steven_marshall':['2010-03-20/2024-02-06'],
'dominic_perrottet':['2011-03-26/2024-08-15'],'campbell_newman':['2012-03-24/2015-01-31'],'dugald_saunders':['2019-03-23/'],'john_barilaro':['2011-03-26/2021-12-31'],'chris_minns':['2015-03-28/'],
'daniel_andrews':['2002-11-30/2023-09-27'],'peter_malinauskas':['2015-12-01/'],'annastacia_palaszczuk':['2006-09-09/2023-12-31'],'roger_cook':['2008-09-06/'],'mark_mcgowan':['1996-12-14/2023-06-08'],
'marion_scrymgour':['2001-08-18/2012-08-25'],'rebecca_white':['2010-03-20/2025-03-28'],'daniel_mulino':['2014-11-29/2018-11-24'],'colin_boyce':['2017-11-25/2022-03-28'],'david_batt':['2017-11-25/2020-10-31'],'andrew_gee':['2011-03-26/2016-05-31'],'kristina_keneally':['2003-03-22/2012-06-29'],'katy_gallagher':['2001-10-20/2014-12-23'],'murray_watt':['2009-03-21/2012-03-24'],'david_shoebridge':['2010-09-07/2022-04-11']}
CAB.update({'joh_bjelke_petersen':['1963-09-26/1987-12-01'],'bob_katter':['1983-11-07/1989-09-25'],'gladys_berejiklian':['2011-04-04/2021-10-05'],'matt_kean':['2017-01-30/2023-03-28'],
'david_crisafulli':['2012-04-03/2015-02-14','2024-10-28/'],'jeff_kennett':['1981-06-05/1982-04-08','1992-10-06/1999-10-20'],'mike_baird':['2011-04-04/2017-01-23'],'steven_marshall':['2018-03-19/2022-03-21'],
'dominic_perrottet':['2014-04-23/2023-03-28'],'campbell_newman':['2012-03-26/2015-02-14'],'dugald_saunders':['2021-12-21/2023-03-28'],'john_barilaro':['2014-10-17/2021-10-06'],'chris_minns':['2023-03-28/'],
'daniel_andrews':['2006-12-01/2010-12-02','2014-12-04/2023-09-27'],'peter_malinauskas':['2016-01-18/2018-03-19','2022-03-21/'],'annastacia_palaszczuk':['2009-03-26/2012-03-26','2015-02-14/2023-12-15'],
'roger_cook':['2017-03-17/'],'mark_mcgowan':['2005-03-10/2008-09-23','2017-03-17/2023-06-08'],'kristina_keneally':['2007-04-02/2011-03-28'],'nick_mckim':['2010-04-21/2014-01-16'],'marion_scrymgour':['2003-10-15/2009-02-09']})
PREM={'joh_bjelke_petersen':'1968-08-08/1987-12-01','gladys_berejiklian':'2017-01-23/2021-10-05','david_crisafulli':'2024-10-28/','jeff_kennett':'1992-10-06/1999-10-20','mike_baird':'2014-04-17/2017-01-23','steven_marshall':'2018-03-19/2022-03-21','dominic_perrottet':'2021-10-05/2023-03-28','campbell_newman':'2012-03-26/2015-02-14','chris_minns':'2023-03-28/','daniel_andrews':'2014-12-04/2023-09-27','peter_malinauskas':'2022-03-21/','annastacia_palaszczuk':'2015-02-14/2023-12-15','roger_cook':'2023-06-08/','mark_mcgowan':'2017-03-17/2023-06-08','kristina_keneally':'2009-12-04/2011-03-28'}
# Whole careers told by hand, where the ministry records don't reach or a party role matters most
HAND={
'robert_menzies':[(1928,'Elected to Victoria’s Parliament'),(1934,'Attorney-General'),(1939,'Prime Minister'),(1944,'Founded the Liberal Party'),(1949,'Prime Minister again')],
'john_howard':[(1974,'Elected in Bennelong'),(1977,'Treasurer'),(1985,'Liberal Leader'),(1996,'Prime Minister'),(2007,'Lost Bennelong')],
'john_mcewen':[(1934,'Elected in Echuca'),(1937,'Minister for the Interior'),(1949,'Minister for Commerce'),(1958,'Country Party Leader'),(1967,'Prime Minister for 23 days')],
'malcolm_fraser':[(1955,'Elected in Wannon'),(1966,'Minister for the Army'),(1969,'Defence Minister'),(1975,'Prime Minister')],
'harold_holt':[(1935,'Elected in Fawkner'),(1949,'Minister for Immigration'),(1958,'Treasurer'),(1966,'Prime Minister')],
'john_gorton':[(1950,'Senator for Victoria'),(1958,'Minister for the Navy'),(1966,'Minister for Education'),(1968,'Prime Minister'),(1971,'Defence Minister')],
'doug_anthony':[(1957,'Elected in Richmond'),(1964,'Minister for the Interior'),(1971,'Deputy Prime Minister'),(1975,'Deputy Prime Minister again')],
'tim_fischer':[(1971,'Elected to the NSW Parliament'),(1984,'Elected in Farrer'),(1990,'Nationals Leader'),(1996,'Deputy Prime Minister')],
'bob_brown':[(1983,'Elected to Tasmania’s Parliament'),(1996,'Senator for Tasmania'),(2005,'Greens Leader')],
'bob_katter':[(1974,'Elected to the Queensland Parliament'),(1983,'Queensland Minister'),(1993,'Elected in Kennedy'),(2001,'Left the Nationals'),(2011,'Founded Katter’s Australian Party')],
'bob_hawke':[(1969,'ACTU President'),(1980,'Elected in Wills'),(1983,'Prime Minister')],
'john_curtin':[(1928,'Elected in Fremantle'),(1931,'Lost Fremantle'),(1934,'Won Fremantle back'),(1935,'Labor Leader'),(1941,'Prime Minister')],
'paul_keating':[(1969,'Elected in Blaxland'),(1983,'Treasurer'),(1990,'Deputy Prime Minister'),(1991,'Prime Minister')],
'ben_chifley':[(1928,'Elected in Macquarie'),(1931,'Defence Minister'),(1940,'Won Macquarie back'),(1941,'Treasurer'),(1945,'Prime Minister')],
'gough_whitlam':[(1952,'Elected in Werriwa'),(1967,'Labor Leader'),(1972,'Prime Minister'),(1975,'Dismissed from office')],
'natasha_stott_despoja':[(1995,'Senator for South Australia'),(2001,'Democrats Leader'),(2008,'Left the Senate')],
'don_chipp':[(1960,'Elected in Higinbotham'),(1969,'Minister for Customs'),(1977,'Founded the Democrats'),(1978,'Senator for Victoria')],
'joh_bjelke_petersen':[(1947,'Elected in Nanango, Queensland'),(1963,'Queensland Minister'),(1968,'Premier of Queensland')],
'gladys_berejiklian':[(2003,'Elected in Willoughby, NSW'),(2011,'NSW Transport Minister'),(2015,'NSW Treasurer'),(2017,'Premier of NSW')],
'matt_kean':[(2011,'Elected in Hornsby, NSW'),(2019,'NSW Energy Minister'),(2021,'NSW Treasurer'),(2024,'Climate Change Authority Chair')],
'david_crisafulli':[(2012,'Elected in Mundingburra, Queensland'),(2015,'Lost Mundingburra, Queensland'),(2017,'Elected in Broadwater, Queensland'),(2020,'Queensland Opposition Leader'),(2024,'Premier of Queensland')],
'jeff_kennett':[(1976,'Elected in Burwood, Victoria'),(1982,'Victorian Opposition Leader'),(1992,'Premier of Victoria')],
'mike_baird':[(2007,'Elected in Manly, NSW'),(2011,'NSW Treasurer'),(2014,'Premier of NSW')],
'steven_marshall':[(2010,'Elected in Norwood, South Australia'),(2013,'South Australian Opposition Leader'),(2018,'Premier of South Australia')],
'dominic_perrottet':[(2011,'Elected in Castle Hill, NSW'),(2017,'NSW Treasurer'),(2021,'Premier of NSW')],
'campbell_newman':[(2004,'Lord Mayor of Brisbane'),(2012,'Premier of Queensland'),(2015,'Lost Ashgrove, Queensland')],
'dugald_saunders':[(2019,'Elected in Dubbo, NSW'),(2021,'NSW Agriculture Minister'),(2023,'NSW Nationals Leader')],
'john_barilaro':[(2011,'Elected in Monaro, NSW'),(2014,'NSW Small Business Minister'),(2016,'Deputy Premier of NSW')],
'chris_minns':[(2015,'Elected in Kogarah, NSW'),(2021,'NSW Labor Leader'),(2023,'Premier of NSW')],
'daniel_andrews':[(2002,'Elected in Mulgrave, Victoria'),(2007,'Victorian Health Minister'),(2010,'Victorian Opposition Leader'),(2014,'Premier of Victoria')],
'peter_malinauskas':[(2015,'Entered South Australia’s Parliament'),(2017,'South Australian Health Minister'),(2018,'South Australian Labor Leader'),(2022,'Premier of South Australia')],
'annastacia_palaszczuk':[(2006,'Elected in Inala, Queensland'),(2009,'Queensland Minister'),(2012,'Queensland Labor Leader'),(2015,'Premier of Queensland')],
'roger_cook':[(2008,'Elected in Kwinana, WA'),(2017,'WA Health Minister'),(2023,'Premier of Western Australia')],
'mark_mcgowan':[(1996,'Elected in Rockingham, WA'),(2005,'WA Minister'),(2012,'WA Labor Leader'),(2017,'Premier of Western Australia')],
'kristina_keneally':[(2003,'Elected in Heffron, NSW'),(2009,'Premier of NSW'),(2018,'Senator for NSW'),(2019,'Shadow Home Affairs Minister')],
'simon_holmes_a_court':[(2019,'Founded Climate 200'),(2022,'Backed the new teal independents')],
'mark_latham':[(1994,'Elected in Werriwa'),(2003,'Labor Leader'),(2019,'Elected to the NSW Upper House')],
}
# Added to the records: party leadership and turning points
PLUS={'anthony_albanese':[(2013,'Deputy Prime Minister'),(2019,'Labor Leader'),(2022,'Prime Minister')],'richard_marles':[(2013,'Trade Minister'),(2019,'Deputy Labor Leader'),(2022,'Deputy Prime Minister, Defence')],
'pauline_hanson':[(1997,'Founded One Nation')],'andrew_hastie':[],'angus_taylor':[(2026,'Liberal Leader')],'larissa_waters':[(2025,'Greens Leader')],'peter_dutton':[(2014,'Immigration Minister'),(2017,'Home Affairs Minister'),(2022,'Liberal Leader')],
'sussan_ley':[(2022,'Deputy Liberal Leader'),(2025,'Liberal Leader')],'tony_abbott':[(2003,'Health Minister'),(2009,'Liberal Leader'),(2013,'Prime Minister')],'malcolm_turnbull':[(2007,'Environment Minister'),(2008,'Liberal Leader'),(2013,'Communications Minister'),(2015,'Prime Minister')],
'scott_morrison':[(2013,'Immigration Minister'),(2015,'Treasurer'),(2018,'Prime Minister')],'barnaby_joyce':[(2013,'Agriculture Minister'),(2016,'Deputy Prime Minister'),(2025,'Joined One Nation')],'michael_mccormack':[(2018,'Deputy Prime Minister')],
'warren_truss':[(1999,'Agriculture Minister'),(2007,'Nationals Leader'),(2013,'Deputy Prime Minister')],'mark_vaile':[(1999,'Trade Minister'),(2005,'Deputy Prime Minister')],'john_anderson':[(1996,'Primary Industries Minister'),(1999,'Deputy Prime Minister')],
'peter_costello':[(1994,'Deputy Liberal Leader'),(1996,'Treasurer')],'julie_bishop':[(2006,'Education Minister'),(2007,'Deputy Liberal Leader'),(2013,'Foreign Minister')],'josh_frydenberg':[(2015,'Resources Minister'),(2018,'Treasurer')],
'christopher_pyne':[(2013,'Education Minister'),(2018,'Defence Minister')],'david_littleproud':[(2017,'Agriculture Minister'),(2022,'Nationals Leader')],'kevin_rudd':[(2006,'Labor Leader'),(2007,'Prime Minister'),(2010,'Foreign Minister'),(2013,'Prime Minister again')],
'julia_gillard':[(2007,'Deputy Prime Minister'),(2010,'Prime Minister')],'wayne_swan':[(2007,'Treasurer'),(2010,'Deputy Prime Minister')],'stephen_smith':[(2007,'Foreign Minister'),(2010,'Defence Minister')],'stephen_conroy':[(2007,'Communications Minister')],
'penny_wong':[(2007,'Climate Change Minister'),(2010,'Finance Minister'),(2022,'Foreign Minister')],'bill_shorten':[(2011,'Employment Minister'),(2013,'Labor Leader'),(2022,'NDIS Minister')],'jim_chalmers':[(2022,'Treasurer')],
'katy_gallagher':[(2001,'Elected to the ACT Assembly'),(2011,'ACT Chief Minister'),(2022,'Finance Minister')],'richard_di_natale':[(2015,'Greens Leader')],'christine_milne':[(2012,'Greens Leader')],'adam_bandt':[(2020,'Greens Leader'),(2025,'Lost Melbourne')],
'david_shoebridge':[(2010,'Entered the NSW Parliament'),(2026,'Greens Leader')],'steph_hodgins_may':[(2026,'Deputy Greens Leader')],'mehreen_faruqi':[(2013,'Entered the NSW Parliament'),(2022,'Deputy Greens Leader')],'nick_mckim':[(2002,'Elected to Tasmania’s Parliament'),(2010,'Tasmanian Minister'),(2008,'Tasmanian Greens Leader')],
'murray_watt':[(2009,'Elected to the Queensland Parliament')],'milton_dick':[(2022,'Speaker of the House')],'andrew_wallace':[(2021,'Speaker of the House')],'sharon_claydon':[(2022,'Deputy Speaker of the House')],'andrew_gee':[(2022,'Left the Nationals')],
'cory_bernardi':[(2009,'Shadow Parliamentary Secretary'),(2017,'Founded Australian Conservatives')],'ted_obrien':[(2025,'Deputy Liberal Leader')],
'matt_canavan':[(2016,'Resources Minister'),(2026,'Nationals Leader')],'jane_hume':[(2020,'Superannuation Minister'),(2022,'Shadow Finance Minister'),(2026,'Deputy Liberal Leader')],'darren_chester':[(2016,'Infrastructure Minister'),(2018,'Veterans’ Affairs Minister'),(2026,'Deputy Nationals Leader')],
'michaelia_cash':[(2015,'Employment Minister'),(2021,'Attorney-General')],'kevin_hogan':[(2025,'Deputy Nationals Leader')],'perin_davey':[(2022,'Deputy Nationals Leader'),(2025,'Lost her Senate seat')],
'tony_burke_':[],'marion_scrymgour':[(2001,'Elected to the NT Assembly'),(2007,'NT Deputy Chief Minister')],'rebecca_white':[(2010,'Elected to Tasmania’s Parliament'),(2017,'Tasmanian Labor Leader')],
'daniel_mulino':[(2014,'Elected to Victoria’s Parliament')],'colin_boyce':[(2017,'Elected to the Queensland Parliament')],'david_batt':[(2017,'Elected to the Queensland Parliament')]}
PLUS['tony_burke']=[(2007,'Agriculture Minister'),(2010,'Environment Minister'),(2022,'Workplace Relations Minister'),(2024,'Home Affairs Minister')]
PLUS['jim_chalmers']=[(2019,'Shadow Treasurer'),(2022,'Treasurer')]
PLUS['andrew_gee']=[(2011,'Elected to the NSW Parliament'),(2021,'Veterans’ Affairs Minister'),(2022,'Left the Nationals')]
PLUS['michael_mccormack']=[(2016,'Small Business Minister'),(2017,'Veterans’ Affairs Minister'),(2018,'Deputy Prime Minister')]
PLUS['mark_butler']=[(2010,'Ageing Minister'),(2022,'Health Minister')]
PLUS['madeleine_king']=[(2019,'Shadow Trade Minister'),(2022,'Resources Minister')]
PLUS['catherine_king']=[(2013,'Regional Australia Minister'),(2017,'Shadow Health Minister'),(2022,'Infrastructure Minister')]
PLUS['clare_oneil']=[(2022,'Home Affairs Minister'),(2024,'Housing Minister')]
PLUS['sussan_ley']=[(2014,'Health Minister'),(2019,'Environment Minister'),(2022,'Deputy Liberal Leader'),(2025,'Liberal Leader')]
PLUS['bridget_mckenzie']=[(2017,'Regional Communications Minister'),(2019,'Agriculture Minister'),(2021,'Emergency Management Minister')]
PLUS['mark_dreyfus']=[(2013,'Attorney-General'),(2017,'Shadow Attorney-General'),(2022,'Attorney-General again')]
# True Believers and Broad Church, after the 22 December 2026 shadow reshuffle
PLUS.update({'jenny_mcallister':[(2011,'Labor National President'),(2024,'Emergency Management Minister'),(2025,'NDIS Minister')],'dan_repacholi':[(2025,'Special Envoy for Men’s Health')],
'anne_ruston':[(2019,'Social Services Minister'),(2022,'Shadow Health Minister')],'aaron_violi':[(2026,'Shadow Industry and AI Minister')],'james_mcgrath':[(2026,'Shadow Special Minister of State')],
'andrew_bragg':[(2025,'Shadow Housing Minister')],'claire_chandler':[(2026,'Shadow Finance Minister')],'sarah_henderson':[(2023,'Shadow Education Minister'),(2026,'Shadow Communications Minister')],'dave_sharma':[(2026,'Shadow Assistant to the Leader')]})
PLUS['tim_wilson']=[(2026,'Shadow Treasurer')]
PLUS['steve_georganas']=[(2013,'Lost Hindmarsh')]
for k in('andrew_hastie',):PLUS.pop(k)
SHORT={'Foreign Affairs':'Foreign Minister'}
# Leaders whose name was made in a state parliament. The card carries the state on both sides.
HOME={**{k:'NSW' for k in('gladys_berejiklian','matt_kean','mike_baird','dominic_perrottet','dugald_saunders','john_barilaro','chris_minns','kristina_keneally')},**{k:'QLD' for k in('joh_bjelke_petersen','david_crisafulli','campbell_newman','annastacia_palaszczuk')},
'jeff_kennett':'VIC','daniel_andrews':'VIC','steven_marshall':'SA','peter_malinauskas':'SA','roger_cook':'WA','mark_mcgowan':'WA'}
ROLE={'matt_kean':'Former NSW Treasurer','john_barilaro':'Former NSW Deputy Premier','dugald_saunders':'Former NSW Nationals Leader'}
# Senate elections won: year, place on the ticket, the ticket's first-preference share of the state, seats it won there.
# Wikipedia's state tables for each Senate election; the AEC's own page for South Australia in 2007. Cash's 2013 win was voided, so 2014 counts.
SENATE={
'bob_brown':[(1996,1,8.9,1),(2001,1,13.79,1),(2007,1,18.13,1)],'natasha_stott_despoja':[(1996,1,14.5,1),(2001,1,12.63,1)],
'stephen_conroy':[(1998,1,40.6,3),(2004,2,36.12,2),(2010,2,37.75,2),(2016,2,30.73,4)],'penny_wong':[(2001,1,33.23,2),(2007,2,35.62,2),(2013,1,22.66,1),(2016,1,27.32,3),(2022,1,32.26,2)],
'christine_milne':[(2004,1,13.29,1),(2010,1,20.27,1)],'cory_bernardi':[(2007,1,35.28,2),(2013,1,27.45,2),(2016,2,32.65,4)],
'sarah_hanson_young':[(2007,1,6.49,1),(2013,1,7.09,1),(2016,1,5.88,1),(2019,1,10.91,1),(2025,1,12.90,1)],'michaelia_cash':[(2007,3,46.22,3),(2014,2,34.06,3),(2016,2,38.50,5),(2022,2,31.67,2)],
'larissa_waters':[(2010,1,12.76,1),(2016,1,6.92,1),(2019,1,9.94,1),(2025,1,10.47,1)],'richard_di_natale':[(2010,1,14.64,1),(2016,1,10.87,2)],'bridget_mckenzie':[(2010,2,34.41,2),(2016,2,33.11,5),(2022,2,32.29,2)],
'matt_canavan':[(2013,3,41.39,3),(2016,2,35.27,5),(2022,2,35.23,2)],'katy_gallagher':[(2016,1,37.94,1),(2019,1,39.35,1),(2022,1,33.37,1),(2025,1,31.74,1)],
'pauline_hanson':[(2016,1,9.19,2),(2022,1,7.40,1)],'malcolm_roberts':[(2016,2,9.19,2),(2019,1,10.27,1),(2025,1,7.13,1)],'murray_watt':[(2016,1,26.35,4),(2022,1,24.69,2)],
'nick_mckim':[(2016,2,11.16,2),(2019,1,12.57,1),(2025,1,16.31,1)],'james_paterson':[(2016,4,33.11,5),(2019,1,35.90,3),(2025,1,31.41,2)],'jane_hume':[(2016,5,33.11,5),(2019,2,35.90,3),(2025,2,31.41,2)],
'mehreen_faruqi':[(2019,1,8.73,1),(2025,1,11.18,1)],'perin_davey':[(2019,3,38.55,3)],'david_shoebridge':[(2022,1,11.56,1)],'jacinta_nampijinpa_price':[(2022,1,31.70,1),(2025,1,32.73,1)],
'penny_allman_payne':[(2022,1,12.39,1)],'anne_ruston':[(2016,3,32.65,4),(2019,1,37.81,3),(2025,2,27.57,2)],'claire_chandler':[(2019,2,31.46,2),(2025,1,23.54,2)],
'andrew_bragg':[(2019,2,38.55,3),(2025,1,29.44,2)],'james_mcgrath':[(2013,2,41.39,3),(2016,3,35.27,5),(2022,1,35.23,2)],'jenny_mcallister':[(2016,2,31.28,4),(2022,2,30.44,2)],'steph_hodgins_may':[(2025,1,12.45,1)]}
def tidy(t):
    t=t.replace('’',"'").strip();pre=''
    m=re.match(r'(Shadow )?(Assistant |Parliamentary Secretary)?',t)
    g=re.match(r"^(Shadow )?(Assistant )?(?:Minister|Parliamentary Secretary)(?: Assisting)?(?: for| to)(?: the)? (.*)$",t)
    if not g:return re.sub(r' \((House|Senate)\)','',t.split(' and Minister')[0]).replace("'",'’')
    s,a,x=g.groups();ps='Parliamentary Secretary' in t;x=re.sub(r' \((House|Senate)\)','',x)
    if t.startswith('Assistant Minister to the') or 'Minister to the' in t:return ('Shadow ' if s else '')+('Assistant Minister to the '+x).replace('Leader of the Opposition','Leader')
    x=x.replace(' and Family Business','').replace('Small Business, Family and Skills','Small Business')
    if x=='Small':x='Small Business'
    if len(x)>24 and not x.startswith(('Early','Small','Mental')):x=re.split(r', | and ',x)[0]
    x=x.replace("'",'’')
    if x.startswith('Small and Family'):x='Small Business'
    if x.startswith('Mental Health'):x='Mental Health'
    if x.startswith('Early Child'):x='Early Childhood'
    if x=='Women' or x=='Youth':return ('Shadow ' if s else '')+('Assistant ' if a else '')+'Minister for '+x
    x={'Veterans':'Veterans’ Affairs','NDIS':'NDIS','Indigenous Australians':'Indigenous Affairs','Foreign Affairs':'Foreign' if not a else 'Foreign Affairs'}.get(x,x)
    if a and not ps:return ('Shadow Assistant, '+x) if s else 'Assistant Minister, '+x
    kind='Parliamentary Secretary' if ps else 'Assistant Minister' if a else 'Minister'
    out=('Shadow ' if s else '')+(x+' Minister' if kind=='Minister' and len(x)<=24 else kind+', '+x if kind!='Minister' else 'Minister for '+x)
    return out.replace('National Disability Insurance Scheme','NDIS')
def score(t,shadow):
    if 'Leader' in t or 'Whip' in t or 'Co-Chair' in t or 'Vice-President' in t or 'Special Minister' in t or len(t)>40:return 1
    if t in('Prime Minister','Treasurer','Deputy Prime Minister'):return 90
    if shadow:return 12 if 'Assistant' in t and True or 'Secretary' in t else 34
    if 'Assisting' in t:return 5
    return 20 if ('Assistant Minister' in t or 'Secretary' in t) and t!='Assistant Treasurer' else 55
def won(t):
    'The year a term was won, which for senators is often the year before it starts.'
    if t[3]=='Member':return int(t[0][:4])
    m=re.search(r'(?:Elected to the Senate for .*?|Re-elected )(\d{4})',t[4]);return int(m.group(1)) if m else int(t[0][:4])
def career(k,rec):
    if k in HAND:return HAND[k]
    ev=[];log=rec['log'] if rec else [];sen=rec['sen'] if rec else []
    NAMES={'New South Wales':'NSW','Australian Capital Territory':'the ACT','Northern Territory':'the NT'}
    ts=rec['terms'] if rec else []
    prev=None
    for a,z,seat,kind,desc in ts:
        w=(kind,seat)
        if prev is None or prev[0]!=w:
            gone=prev and (dd(a)-dd(prev[1])).days>200
            if kind=='Senator':ev.append((won((a,z,seat,kind,desc)),'Senator for '+NAMES.get(seat,seat),100 if prev is None else 70))
            else:ev.append((int(a[:4]),('Elected in ' if prev is None or prev[0][0]!='Member' or gone else 'Moved to ')+seat,100 if prev is None else 70))
        elif (dd(a)-dd(prev[1])).days>200:ev.append((int(a[:4]),('Won '+seat+' back') if kind=='Member' else 'Returned to the Senate',72))
        prev=(w,z)
    if ts and not ts[-1][1].startswith('1900') and 'efeated' in ts[-1][4] and ts[-1][3]=='Member' and k not in PLUS:ev.append((int(ts[-1][1][:4]),'Lost '+ts[-1][2],60))
    if k in('jason_wood',):ev.append((2010,'Lost La Trobe',60))
    if k=='wayne_swan':ev.append((1996,'Lost Lilley',60))
    plus=PLUS.get(k,[]);ev+=[(y,t,95) for y,t in plus]
    ro=[(a,tidy(t),score(tidy(t),False) if 'Assisting' not in t else 1) for a,b,t in mi.get(k,[])]+[(a,tidy(t),score(tidy(t),True) if 'Assisting' not in t else 1) for a,b,t in sh.get(k,[])]
    ro.sort(key=lambda x:x[0]);best={}
    if len(plus)<=(2 if k in('kevin_hogan','perin_davey','ted_obrien','marion_scrymgour','rebecca_white','daniel_mulino','colin_boyce') else 1):
        for a,t,s in ro:
            y=int(a[:4])
            if any(y==p[0] for p in plus):continue
            if y not in best or s>best[y][1]:best[y]=(t,s)
        L=[(y,t,s) for y,(t,s) in best.items()]
        seen=set();L2=[]
        for y,t,s in L:
            if t in seen:continue
            seen.add(t);L2.append((y,t,s+(3 if y==max(b for b in best) else 0)))
        ev+=L2
    ev=[e for e in ev if e[2]>4];ev.sort(key=lambda e:-e[2]);ev=ev[:5];return [(y,t) for y,t,_ in sorted(ev,key=lambda e:(e[0],'Elected' not in e[1],-e[2]))]
res,_=build()
FIX={('mary_doyle',2023):3.6,('simon_kennedy',2024):21.3,('jodie_belyea',2024):2.7,('cameron_caldwell',2023):13.4,('david_farley',2026):7.5}
src=open(V+'service.ts').read();ls={k:[o['since'],o['years']] for k,o in json.load(open(V+'collection/careers.json')).items() if k in lead} # service.ts reads these from careers.json now
MSr=json.loads(re.search(r'memberService:.*?=(\{.*?\})',src).group(1));MS={k:MSr[c['seat']] for k,c in cand.items() if c.get('seat')}
data={}
for k in people:
    r=res.get(k);sp=[(a,'' if z.startswith('1900') else z) for a,z,*_ in (r['terms'] if r else [])]+[tuple(x.split('/')) for x in STATE.get(k,[])]
    o={}
    if sp:o['since']=int(min(a for a,_ in sp)[:4]);o['years']=round(yrs(sp))
    else:o['since']=0;o['years']=0
    fed=int(r['terms'][0][0][:4]) if r and r['terms'] else o['since'];o['federal']=fed
    if k in ls and ls[k][0]==o['since'] and k!='wayne_swan':o['years']=ls[k][1]
    elif k in cand and k in MS and MS[k][0]==o['since']:o['years']=MS[k][1]
    ts=r['terms'] if r else []
    if ts and int(ts[0][0][:4])==o['since']:o['since']=won(ts[0])
    if ts:o['federal']=won(ts[0])
    if ts and not any(t[3]=='Member' for t in ts):o['wins']=sum('lected' in t[4] for t in ts)
    c=[tuple(x.split('/')) for x in CAB.get(k,[])];cy=yrs(c);o['cabinet']=round(cy) if cy>=.5 else (1 if cy>0 else 0)
    if r:
        m=[[y,FIX.get((k,y),v)] for y,_,v,_,b in r['log'] if not(k=='mark_butler' and y==2014)]
        if m:o['margins']=m
    if not o.get('margins') and sp:
        o['spans']=[['Parliament',[[int(a[:4]),int(b[:4]) if b else 2028] for a,b in sorted(sp)]]]
        # join terms that touch
        J=[]
        for a,b in o['spans'][0][1]:
            if J and a<=J[-1][1]:J[-1][1]=max(b,J[-1][1])
            else:J.append([a,b])
        o['spans'][0][1]=J
        if c:o['spans'].append(['Cabinet',[[int(a[:4]),int(b[:4]) if b else 2028] for a,b in c]])
        if k in PREM:a,b=PREM[k].split('/');o['spans'].append(['Premier',[[int(a[:4]),int(b[:4]) if b else 2028]]]);o['premier']=round(yrs([(a,b)]))
    if k in HOME:
        o['state']=HOME[k];o['role']=ROLE.get(k) or ('' if PREM[k].endswith('/') else 'Former ')+HOME[k]+' Premier'
        if r:o['spans'][0:1]=[['State',[[2003,2012]]],['Senate',[[2018,2022]]]] # Keneally sat in both
    if k in SENATE:o['senate']=[[*x[:2],round(x[2]+1e-9,1),x[3]] for x in SENATE[k]];o['wins']=len(SENATE[k]);o.pop('spans',None);o.pop('margins',None)
    o['career']=[[y,t.replace("'",'’')] for y,t in career(k,r)]
    sur=out[k]['name'].split(',')[0] if k in out else {'joh_bjelke_petersen':'Bjelke-Petersen','simon_holmes_a_court':'Holmes a Court'}.get(k,people[k].split()[-1])
    o['surname']=sur.title() if sur.isupper() else sur
    data[k]=o
if __name__=='__main__':
    for k in lead:
        if k in ls and (data[k]['since'],data[k]['years'])!=tuple(ls[k]):print('DIFF',k,ls[k],data[k]['since'],data[k]['years'])
    for k in list(lead)+[c for c in cand if c not in lead]:
        o=data[k];print(k,o['since'],o['years'],o['cabinet'],' ; '.join(str(y)+' '+t for y,t in o['career']))
    
    for k,l in STATE_MARGINS.items():
        out_k=data[k];out_k['margins']=[[y,over(v)] for y,v in l]
        if k in UNOPPOSED:out_k['unopposed']=UNOPPOSED[k]
    order=['surname','since','federal','years','cabinet','premier','state','role','wins','senate','margins','unopposed','spans','career']
    body=',\n'.join(' '+json.dumps(k)+':'+json.dumps({f:o[f] for f in order if f in o and not(f=='federal' and o[f]==o['since'])},ensure_ascii=False,separators=(',',':')) for k,o in sorted(data.items()))
    open(V+'collection/careers.json','w').write('{\n'+body+'\n}\n')
    print('SHORT',[(k,o['career']) for k,o in data.items() if k in lead and len(o['career'])<3 and not o.get('margins')])
    print([ (k,t) for k,o in data.items() for _,t in o['career'] if len(t)>36]);print(max(len(t) for o in data.values() for _,t in o['career']),max(len(o.get('margins',[])) for o in data.values()))
