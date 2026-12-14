import base64
css=open('base.css').read();body=open('body.html').read();s=open('app.js').read()
head='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Grove · NYU forms mock</title>
<meta name="claude:search" content="A clickable mock-up of filling out a film school's production paperwork inside a production-management site: a map of which answers come from the site's tools and which need typing, a production book with sent and approved steps on each row, a safety plan, a special scene request form with five answer boxes, and certificate-of-insurance and task-list forms. Questions for the owner sit above each screen.">
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
<style>'''+css+'</style></head><body>\n'
logo=base64.b64encode(open('grove-mark.png','rb').read()).decode()
open('mock.html','w').write(head+body.replace('src="grove-mark.png"','src="data:image/png;base64,'+logo+'"')+'<script>\n'+s+'\n</script></body></html>')
