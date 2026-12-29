from pathlib import Path
import os, http.server, subprocess, sys, time
platform=sys.argv[1]
out=Path('screens')
out.mkdir(exist_ok=True)
events=['auth',*['shot/'+n for n in ('today','training','performance','recovery','coach','profile','logout')],'done']
class Driver(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        name=self.path.lstrip('/')
        if not events or name!=events[0]:
            print('Unexpected step',name[:50],flush=True)
            self.send_error(409)
            (out/'failed').touch()
            return
        if name.startswith('shot/'):
            file=out/(platform+'-'+name[5:]+'.png')
            if platform=='ios':
                subprocess.run(['xcrun','simctl','io',os.environ['REVIEW_SIMULATOR'],'screenshot',file],check=True,timeout=35)
            else:
                with file.open('wb') as stream:
                    subprocess.run(['adb','exec-out','screencap','-p'],stdout=stream,timeout=45,check=True)
            assert file.read_bytes().startswith(b'\x89PNG')
        self.send_response(200)
        self.end_headers()
        print('PASS',platform,events.pop(0),flush=True)
with http.server.HTTPServer(('127.0.0.1',8089),Driver) as server:
    server.timeout=3
    deadline=time.time()+300
    while events and time.time()<deadline and not (out/'failed').exists():server.handle_request()
if events:sys.exit('Missing '+events[0])
