"""Wait for the login form on a clean emulator and open sign up without submitting it."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET

def adb(*args):
    return subprocess.check_output(['adb', *args],timeout=30)

def tap(node):
    left,top,right,bottom=map(int,re.findall(r'\d+',node.get('bounds')))
    adb('shell','input','tap',str((left+right)//2),str((top+bottom)//2))

def capture(name):
    with open(name+'.png','wb') as file:
        file.write(adb('exec-out','screencap','-p'))

opened=False
for attempt in range(12):
    time.sleep(3)
    try:
        adb('shell','uiautomator','dump','/sdcard/auth.xml')
        root=ET.fromstring(adb('exec-out','cat','/sdcard/auth.xml'))
    except (ET.ParseError,subprocess.SubprocessError):
        continue
    for node in root.iter('node'):
        label=node.get('text') or node.get('content-desc','')
        if node.get('resource-id')=='android:id/aerr_wait':
            tap(node)
            break
        if node.get('package')!='com.smarbiz.bedifferent':
            continue
        if not opened and re.search('Neues Konto erstellen|Create an account|Create new account',label,re.I):
            capture('login')
            tap(node)
            opened=True
            break
        if opened and re.search('Ich habe schon ein Konto|already have an account',label,re.I):
            capture('register')
            raise SystemExit(0)
capture('interrupted')
raise SystemExit('Login or registration did not become visible')
