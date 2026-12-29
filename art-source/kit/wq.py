import json,urllib.request,urllib.parse,time
UA={'User-Agent':'electionsimulator2028.au card art (github.com/hamiltonwest)'}
def q(**k):
 for w in range(4):
  try:return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(k,format='json')),headers=UA),timeout=30))
  except Exception as e:print('  ',e);time.sleep(20)
for s in('Tim Fischer signature','Tim Fischer Australian politician','Bob Brown signature senator','Bob Brown Greens senator'):
 d=q(action='query',generator='search',gsrsearch=s,gsrnamespace=6,gsrlimit=20,prop='imageinfo',iiprop='url|size|extmetadata',iiextmetadatafilter='LicenseShortName|DateTimeOriginal|Artist');print('##',s)
 for p in ((d or {}).get('query',{}).get('pages',{}) or {}).values():
  i=p['imageinfo'][0];m=i['extmetadata'];print(p['title'][:90],i['width'],i['height'],m.get('LicenseShortName',{}).get('value'),m.get('DateTimeOriginal',{}).get('value','')[:40])
