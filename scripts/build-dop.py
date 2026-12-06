#!/usr/bin/env python3
"""Rebuilds assets/js/dop-2025.js from the AEC's 2025 distribution-of-preferences reports.
Usage: pdftotext -layout each state's PDF (e.g. NSW_DistributionOfPrefsReports.pdf -> NSW_DistributionOfPrefsReports.txt) into one folder, then
  python3 scripts/build-dop.py <folder> assets/js/dop-2025.js
It checks every exclusion's transferred votes against the AEC's own totals and stops if any division fails to parse."""
import re,json,glob,sys,collections,os,subprocess
SRC=sys.argv[1]; OUT=sys.argv[2]; MISMATCH=[]
out={}
for f in sorted(glob.glob(SRC+'/*_DistributionOfPrefsReports.txt')):
    st=f.split('/')[-1].split('_')[0]
    txt=open(f).read()
    pages=txt.split('\f')
    cur=None
    for pg in pages:
        lines=pg.split('\n')
        m=None
        for i,l in enumerate(lines):
            if re.match(r'Division\s*:',l):
                cur=l.split(':',1)[1].strip(); out.setdefault(cur,{'st':st,'blocks':[]}); 
        if cur is None: continue
        # find header block: line with names followed by given names then (PARTY)
        idx=[i for i,l in enumerate(lines) if re.match(r'\s*\(.*\)',l) and l.count('(')>=1 and i>0 and 'Count' not in l]
        if not idx: continue
        # party line index: first line starting with '(' pattern
        pi=idx[0]
        # surname line: go up to the line before given-name lines: find line after ____ separator
        sep=max(j for j in range(pi) if lines[j].startswith('____'))
        sur=lines[sep+1]
        starts=[m.start() for m in re.finditer(r'\S+',sur)]
        # surnames could contain spaces (e.g. 'VAN DER'); use party line starts instead
        pstarts=[m.start() for m in re.finditer(r'\([^)]*\)',lines[pi])]
        starts=pstarts
        # Assign each word of the header lines to the column it starts in (the party line sits a few columns right of the names, so allow 4).
        # A surname can be several words and can wrap onto a second line ("DE" / "LORENZO", "GALLI-" / "McROSTIE"): when a column has three
        # lines and the second is all upper case, the first two are the surname and the third holds the given names. Otherwise line one is the surname.
        # the party line can drift right of the names, so use the surname line's own columns when it splits cleanly into one chunk per candidate
        ch0=[m.start() for m in re.finditer(r'\S+(?: \S+)*',lines[sep+1])]
        if len(ch0)==len(starts): starts=ch0; TOL=2
        else: TOL=4; MISMATCH.append(len(starts)-len(ch0))
        cols=[[[] for _ in range(pi-sep-1)] for _ in starts]
        for j in range(sep+1,pi):
            for m in re.finditer(r'\S+',lines[j]):
                k=max([i for i,s0 in enumerate(starts) if s0<=m.start()+TOL] or [0]); cols[k][j-sep-1].append(m.group())
        isup=lambda ws: bool(ws) and all(any(c.isalpha() for c in w) and not any(c.islower() for c in (w[2:] if w.startswith('Mc') else w)) for w in ws)
        join=lambda ws: ''.join((w if w.endswith('-') else w+' ') for w in ws).strip()
        names=[]
        for ls in cols:
            ls=[l for l in ls if l]
            n=2 if len(ls)>=3 and isup(ls[1]) else 1
            names.append(join([w for l in ls[:n] for w in l])+' | '+join([w for l in ls[n:] for w in l]))
        parties=re.findall(r'\(([^)]*)\)',lines[pi])
        # count rows
        ci=[j for j,l in enumerate(lines) if l.startswith('Count')][0]
        rows=[]
        for l in lines[ci+1:]:
            if l.startswith('____') : break
            if not l.strip(): continue
            mm=re.match(r'\s*(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH|EIGHTH|NINTH|TENTH|ELEVENTH|TWELFTH|THIRTEENTH|FOURTEENTH|FIFTEENTH|SIXTEENTH|SEVENTEENTH|EIGHTEENTH|NINETEENTH|TWENTIETH|TWENTY\S*|THIRTY\S*|\w+)?\s*(TOTAL)?',l)
            tag=l[:19].strip()
            kind='total' if tag.startswith('TOTAL') else 'count'
            rest=l
            toks=[(t.start(),t.group()) for t in re.finditer(r'\S+',l[19-0:]) ]
            toks=[(a+19,t) for a,t in toks]
            n=len(starts)
            cell=[[] for _ in range(n)]; tail=[]
            s0=starts[0]
            for a,t in toks:
                k=(a+2-s0)//14
                if k>=n: tail.append(t)
                else: cell[k].append(t)
            rows.append({'tag':tag,'kind':kind,'cell':cell,'tail':tail})
        out[cur]['blocks'].append({'names':names,'parties':parties,'rows':rows})
raw=out

def toks(cells): return [t for c in cells for t in c]
out={};problems=[]
for div,v in raw.items():
    groups=collections.OrderedDict()
    for b in v['blocks']:
        key=tuple(b['parties']); g=groups.setdefault(key,{'names':b['names'],'parties':b['parties'],'rows':[]}); g['rows']+=b['rows']
    gl=list(groups.items()); cands=[]
    for key,g in gl:
        for n,p in zip(g['names'],g['parties']): cands.append({'n':n.split(' | ')[0],'g':' '.join(n.split(' | ')[1:]),'p':p})
    for _,g in gl: g['rows']=[x for x in g['rows'] if not (x['kind']=='count' and x['tag']=='')]
    nr=[len(g['rows']) for _,g in gl]
    if len(set(nr))!=1: problems.append((div,'rows',nr)); continue
    N=len(cands); alive=list(range(N)); first=None; counts=[]; ok=True
    for r in range(nr[0]):
        rows=[g['rows'][r] for _,g in gl]; kind=rows[0]['kind']; tag=rows[0]['tag']
        if kind=='count' and tag=='': continue
        allt=[t for row in rows for t in toks(row['cell'])+row['tail']]
        tail=allt[-2:] if len(allt)>=2 else []; T=allt[:-2]
        items=[];i=0
        while i<len(T):
            if T[i]=='Excluded': items.append('X'); i+=1
            else:
                if i+1<len(T) and '.' in T[i+1]: items.append(int(T[i].replace(',',''))); i+=2
                else: items.append(None); i+=1
        if kind=='count':
            if tag=='FIRST':
                if len(items)!=N: problems.append((div,'first',len(items),N)); ok=False;break
                first=items
            else:
                if len(items)!=len(alive): problems.append((div,'count',tag,len(items),len(alive))); ok=False;break
                ex=None;tr=[0]*N
                for a,it in zip(alive,items):
                    if it=='X': ex=a
                    else: tr[a]=it
                try: pile=int(tail[0].replace(',','')) if tail else None
                except: pile=None
                exh=0
                if len(tail)>1 and tail[1].replace(',','').isdigit(): exh=int(tail[1].replace(',',''))
                counts.append({'ex':ex,'tr':tr,'pile':pile,'exh':exh})
                if ex is not None: alive.remove(ex)
    if ok: out[div]={'st':v['st'],'cands':cands,'first':first,'counts':counts}
assert not problems, problems
print(len(out),'divisions parsed')
bad=0
for div,d in out.items():
    for c in d['counts']:
        t=sum(c['tr'])+c['exh']
        if c['pile'] is not None and t!=c['pile']: bad+=1; print('pile',div,t,c['pile'])
print('pilebad',bad,'exh>0',sum(1 for d in out.values() for c in d['counts'] if c['exh']))

COAP={'LP','LNP','NP','CLP'}
def tc(s):
    out=[]
    for w in s.split(' '):
        w=w.capitalize()
        if w.startswith('Mc') and len(w)>2: w='Mc'+w[2].upper()+w[3:]
        w=re.sub(r"^(O’|O')([a-z])",lambda m:m.group(1)+m.group(2).upper(),w)
        w='-'.join(x[:1].upper()+x[1:] for x in w.split('-'))
        out.append(w)
    return ' '.join(out)
for div,x in out.items():
    for c in x['counts']:
        assert c['pile'] is None or sum(c['tr'])+c['exh']==c['pile'],(div,c)
res={}
for div,x in out.items():
    N=len(x['cands']);tot=x['first'][:];alive=list(range(N));steps=[];tots=[tot[:]]
    for c in x['counts']:
        if c['ex'] is None: continue
        ex=c['ex']
        for i,v in enumerate(c['tr']): tot[i]+=v
        tot[ex]=0;alive.remove(ex);steps.append([ex,list(c['tr'])]);tots.append(tot[:])
    T=sum(x['first']);w,r=sorted(alive,key=lambda i:-tot[i])[:2]
    firstlead=max(range(N),key=lambda i:x['first'][i]);flags=[]
    margin=(tot[w]-tot[r])/(tot[w]+tot[r])*100
    if firstlead!=w: flags.append(['prefs',tc(x['cands'][w]['n']),tc(x['cands'][firstlead]['n'])])
    if margin<4: flags.append(['close',round(margin/2,2)])
    if steps:
        before=tots[len(steps)-1];s3=sorted([i for i in range(N) if before[i]>0 and (i in (w,r) or i==steps[-1][0])],key=lambda i:-before[i])
        if len(s3)==3:
            gap=(before[s3[1]]-before[s3[2]])/T*100
            if gap<2.5: flags.append(['spot',tc(x['cands'][s3[1]]['n']),tc(x['cands'][s3[2]]['n']),round(gap,2),before[s3[1]]-before[s3[2]]])
    res[div.replace('’',"'")]={'c':[[tc(c['n']),c['p'] or 'IND'] for c in x['cands']],'f':x['first'],'s':steps,'w':w,'r':r,'fl':flags,'t':[tot[w],tot[r]]}
assert len(res)==150,len(res)
head='// AEC 2025 federal election: distribution of preferences for all 150 divisions (final reports, printed 3 March 2026).\n// c candidates [surname, party code]; f first-preference votes; s exclusions [excluded candidate, votes received by each candidate]; t final two-candidate votes; fl flags\n'
open(OUT,'w').write(head+'window.DOP2025='+json.dumps(res,separators=(',',':'),ensure_ascii=False)+';\n')
