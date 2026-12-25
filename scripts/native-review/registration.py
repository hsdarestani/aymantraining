"""Verify the real login and registration forms on a clean emulator, without submitting."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET

PACKAGE = 'com.smarbiz.bedifferent'
CREATE = re.compile(r'^(Neues Konto erstellen|Create an account|Create new account)$', re.I)
BACK = re.compile(r'^(Ich habe schon ein Konto|I already have an account|Already have an account)$', re.I)


def adb(*args):
    return subprocess.check_output(['adb', *args], timeout=30)


def bounds(node):
    coords = list(map(int, re.findall(r'-?\d+', node.get('bounds', ''))))
    if len(coords) != 4 or coords[2] <= coords[0] or coords[3] <= coords[1]:
        return None
    return coords


def tap(node):
    left, top, right, bottom = bounds(node)
    print(f'Tapping {node.get("class")} at {(left+right)//2},{(top+bottom)//2}', flush=True)
    adb('shell', 'input', 'tap', str((left+right)//2), str((top+bottom)//2))


def capture(name):
    with open(name + '.png', 'wb') as file:
        file.write(adb('exec-out', 'screencap', '-p'))


def hierarchy():
    adb('shell', 'rm', '-f', '/sdcard/auth.xml')
    adb('shell', 'uiautomator', 'dump', '/sdcard/auth.xml')
    return ET.fromstring(adb('exec-out', 'cat', '/sdcard/auth.xml'))


def labels(node):
    return [node.get(key, '').strip() for key in ('text', 'content-desc')]


def app_nodes(root):
    return [node for node in root.iter('node') if node.get('package') == PACKAGE]


def find_control(root, pattern):
    parents = {child: parent for parent in root.iter() for child in parent}
    for node in app_nodes(root):
        if not any(pattern.fullmatch(label) for label in labels(node)):
            continue
        target = node
        while target is not None and target.get('package') == PACKAGE:
            if (target.get('clickable') == 'true' and target.get('enabled') == 'true'
                    and bounds(target)):
                return target
            target = parents.get(target)
    return None


def fields(root):
    return [node for node in app_nodes(root)
            if node.get('class') == 'android.widget.EditText' and bounds(node)]


def verify():
    deadline = time.monotonic() + 150
    taps = 0
    last_tap = 0
    login_seen = False
    last_root = None
    try:
        while time.monotonic() < deadline:
            time.sleep(3)
            try:
                root = hierarchy()
                last_root = root
            except (ET.ParseError, subprocess.SubprocessError) as error:
                print(f'Waiting for UI hierarchy: {error}', flush=True)
                continue

            # Never mistake a system ANR dialog or a blank screen for a passing form.
            wait = next((node for node in root.iter('node')
                         if node.get('resource-id') == 'android:id/aerr_wait' and bounds(node)), None)
            if wait is not None:
                print('Android reports app not responding; waiting for recovery', flush=True)
                tap(wait)
                continue

            edit_count = len(fields(root))
            back = find_control(root, BACK)
            create = find_control(root, CREATE)
            print(f'Auth UI: inputs={edit_count}, create={create is not None}, '
                  f'back={back is not None}, taps={taps}', flush=True)

            # Registration adds the name field and replaces the create link with
            # the return-to-login link. Require both, not just a successful tap.
            if login_seen and taps and back is not None and edit_count >= 3 and create is None:
                capture('register')
                print('Verified login -> registration: three inputs and return link visible', flush=True)
                return

            if create is not None and back is None and edit_count == 2:
                if not login_seen:
                    capture('login')
                    login_seen = True
                # Only retry when the login form is still confirmed visible.
                # A ten-second settling window prevents rapid double toggles.
                if taps < 4 and time.monotonic() - last_tap >= 10:
                    tap(create)
                    taps += 1
                    last_tap = time.monotonic()

        raise RuntimeError(f'Android auth transition not verified (login_seen={login_seen}, taps={taps})')
    except Exception:
        try:
            capture('interrupted')
        except subprocess.SubprocessError as error:
            print(f'Failed to capture diagnostics: {error}', flush=True)
        if last_root is not None:
            print('Last UI hierarchy (attributes):', flush=True)
            print(ET.tostring(last_root, encoding='unicode'), flush=True)
        try:
            print(adb('logcat', '-d', '-b', 'crash', '-t', '100').decode(errors='replace'), flush=True)
        except subprocess.SubprocessError as error:
            print(f'Failed to read crash log: {error}', flush=True)
        raise


if __name__ == '__main__':
    verify()
