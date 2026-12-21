import http.server,time,os,sys
os.chdir(sys.argv[1]);F='/tmp/slow'
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        if 'wm_' in s.path and os.path.exists(F):time.sleep(2.5)
        super().do_GET()
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),H).serve_forever()
