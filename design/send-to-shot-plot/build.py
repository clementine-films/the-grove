# the mock: the live Shot List (captured from the harness) with the Send To Shot Plot window on it, and what arrives in Shot Plot
import base64,re
H='/home/claude/harness/mock/';g=open(H+'shotlist.html').read();b=lambda n:'data:image/jpeg;base64,'+base64.b64encode(open(H+n,'rb').read()).decode()
g=re.sub(r'<link[^>]+(?:fonts\.g|manifest|icon)[^>]*>','',g);g=re.sub(r'<link rel="stylesheet"[^>]*>','',g);g=re.sub(r'src="(?!data:)[^"]*"','src=""',g)
F=''.join(f'<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/{x}.css">' for x in ['lato@5/400','lato@5/700','lato@5/900','eb-garamond@5/400','eb-garamond@5/600','eb-garamond@5/400-italic','eb-garamond@5/600-italic'])
g=re.sub(r'<title>.*?</title>','<title>Send To Shot Plot · Mock</title><meta name="claude:search" content="Clickable mock of the Shot List in The Grove with a Send To Shot Plot window, and how the shots arrive in Shot Plot.">',g,count=1,flags=re.S);g=g.replace('</head>',F+'<style>'+open('mock.css').read()+'</style></head>',1)
js=open('mock.js').read().replace('@@SP1',b('sp1.jpg')).replace('@@SP2',b('sp2.jpg'))
i=g.rindex('</body>');open('index.html','w').write(g[:i]+'<script>'+js+'</script>'+g[i:]);print(len(g)//1024,'KB')
