import os
"""Drive one version at a time on a blank simulator or emulator. Keep raw PNGs."""
import http.server
import json
from pathlib import Path
import subprocess
import sys
import time

phase,platform=sys.argv[1:]
out=Path('screens')/phase
out.mkdir(parents=True,exist_ok=True)
routes=[]
def add(name,path,women=False,step=0):
    routes.append(dict(name=name,path=path,women=women,step=step))

tabs=['home','training','progress','athlete','coach']
for women in (False,True):
    for tab in tabs:
        add(('women' if tab=='home' else 'women-'+tab) if women else tab,
            '/(tabs)'+('' if tab=='home' else '/'+tab),women)
add('cycle','/cycle',True)
add('workout_1','/workout/1')
add('exercise_push','/exercise/push')
add('workout_2','/workout/2')
add('chapter','/journey?chapterId=intro&enrollmentId=plan')
add('focus-check','/focus?check=1')
add('messages','/(tabs)/coach')
add('consent','/cycle',True)
add('technique','/workout/1')
add('award','/milestones')
add('cooldown','/workout/1')
add('free','/membership')
add('finish','/workout/1')
add('loading','/library')
add('login','/')
add('error','/library')
add('register','/')
for step in range(1,7):
    add('onboarding'+('' if step==1 else str(step)),'/onboarding?step='+str(step),step==2,step)
for step in range(1,6):
    add('legacy'+str(step),'/onboarding?legacy='+str(step),False,step)
for f in sorted(Path('capture-'+phase+'/app').glob('*.tsx')):
    if f.stem not in ['_layout','index','cycle','onboarding']:
        add(f.stem,'/'+f.stem)

def shot(name):
    file=out/(name+'.png')
    if platform=='ios':
        subprocess.run(['xcrun','simctl','io',os.environ['REVIEW_SIMULATOR'],'screenshot',file],check=True,timeout=35)
    else:
        with file.open('wb') as stream:
            subprocess.run(['adb','exec-out','screencap','-p'],stdout=stream,timeout=45,check=True)
    assert file.read_bytes().startswith(b'\x89PNG')

class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if routes and self.path=='/capture/'+routes[0]['name']:
            shot(routes[0]['name'])
            routes.pop(0)
        data=json.dumps(routes[0] if routes else {}).encode()
        self.send_response(200)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
        self.server.last=time.time()

server=http.server.HTTPServer(('127.0.0.1',8089),Handler)
server.timeout=5
server.last=time.time()
while routes and time.time()-server.last<135:
    server.handle_request()
if routes:
    shot('interrupted')
    sys.exit('Capture stalled at '+routes[0]['name'])
