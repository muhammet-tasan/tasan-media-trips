#!/usr/bin/env python3
"""Tests the GLOBAL hook ~/.claude/hooks/notify.py (skill /my-notification once|on|off|status):
default off, once/on/off/status, auto-reset, parallel sessions, /goal runs, lifecycle.
Uses a local mock ntfy server - sends NO real pushes.
Run: python3 scripts/test-notifications.py
"""
import http.server, json, os, subprocess, sys, tempfile, threading, time

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
HOOK = os.environ.get("TASAN_NOTIFY_HOOK") or os.path.expanduser("~/.claude/hooks/notify.py")
received = []


class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        received.append(self.rfile.read(int(self.headers.get("Content-Length", 0))).decode())
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"{}")

    def log_message(self, *a):
        pass


srv = http.server.HTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
tmp = tempfile.mkdtemp()
STATE = os.path.join(tmp, "state")
env = dict(os.environ, TASAN_NTFY_BASE=f"http://127.0.0.1:{srv.server_port}",
           TASAN_NOTIFY_STATE_DIR=STATE, TASAN_NOTIFY_GOAL_WAIT="6")
fails = 0


def hook(event, **payload):
    return subprocess.run([sys.executable, HOOK, event], input=json.dumps(payload),
                          text=True, capture_output=True, env=env, timeout=30)


def armed(sid):
    return os.path.exists(os.path.join(STATE, sid))


def out(r):
    try:
        return json.loads(r.stdout).get("systemMessage", "")
    except Exception:
        return ""


def check(name, cond):
    global fails
    print(("PASS  " if cond else "FAIL  ") + name)
    fails += 0 if cond else 1


def task(sid, pid, prompt, expect_ping, label):
    """One full task: prompt submit, then Stop."""
    before = len(received)
    hook("prompt", session_id=sid, prompt_id=pid, prompt=prompt)
    hook("stop", session_id=sid, prompt_id=pid, stop_hook_active=False)
    check(f"{label}: {'ping' if expect_ping else 'silent'}",
          (len(received) - before) == (1 if expect_ping else 0))


print("== default off / what does NOT switch anything")
for i, p in enumerate(["hallo", "/goal Erledigt wenn X", "notify:on", "siehe `/my-notification on` im Text",
                       "/my-notification-on", "/my-notificationx on", "pfad/my-notification on"]):
    task("S", f"p{i}", p, False, f"silent for {p!r}")

print("== once")
r = hook("prompt", session_id="O", prompt_id="o1", prompt="/my-notification once")
check("bare once confirms", "EINMALIG" in out(r))
b = len(received)
hook("stop", session_id="O", prompt_id="o1")
check("control command itself never pings", len(received) == b and armed("O"))
task("O", "o2", "naechster Auftrag", True, "next task pings")
check("once: off afterwards", not armed("O"))
task("O", "o3", "uebernaechster Auftrag", False, "task after once is silent")
task("O2", "q1", "/my-notification once Mach X", True, "once + task in same prompt")
task("O2", "q2", "danach", False, "and then silent")
task("O3", "g1", "/goal /my-notification once Erledigt wenn X", True, "goal + once, no verdict -> finished")
hook("prompt", session_id="O4", prompt_id="i1", prompt="/my-notification once Mach X")
hook("prompt", session_id="O4", prompt_id="i2", prompt="neuer Auftrag (i1 unterbrochen)")
check("interrupted once-task: next prompt resets", not armed("O4"))

print("== on / off / status")
r = hook("prompt", session_id="A", prompt_id="a0", prompt="/my-notification on")
check("on confirms", "AN" in out(r))
b = len(received)
hook("stop", session_id="A", prompt_id="a0")
check("bare on is silent for itself", len(received) == b)
for i in range(3):
    task("A", f"a{i+1}", f"Auftrag {i}", True, f"on: task {i} pings")
r = hook("prompt", session_id="A", prompt_id="s1", prompt="/my-notification status")
check("status shows ON", "AN" in out(r) and armed("A"))
hook("stop", session_id="A", prompt_id="s1")
r = hook("prompt", session_id="A", prompt_id="f0", prompt="/my-notification off")
check("off confirms + clears", "AUS" in out(r) and not armed("A"))
task("A", "f1", "danach", False, "after off silent")
r = hook("prompt", session_id="A", prompt_id="s2", prompt="/my-notification status")
check("status shows OFF", "AUS" in out(r))
r = hook("prompt", session_id="A", prompt_id="h1", prompt="/my-notification")
check("no option -> option list", "once" in out(r) and "status" in out(r))
r = hook("prompt", session_id="A", prompt_id="h2", prompt="/my-notification foo")
check("invalid option -> option list, no state", "once" in out(r) and not armed("A"))
task("B", "b0", "/my-notification on Mach X", True, "on + task: that task pings")
task("B", "b1", "weiter", True, "and the next")

print("== notification event (needs input)")
hook("prompt", session_id="N", prompt_id="n1", prompt="/my-notification once x")
b = len(received)
hook("notification", session_id="N", notification_type="permission_prompt")
check("permission prompt pings while task armed", len(received) == b + 1)
b = len(received)
hook("notification", session_id="N", notification_type="idle_prompt")
check("idle_prompt silent", len(received) == b)
hook("stop", session_id="N", prompt_id="n1")
b = len(received)
hook("notification", session_id="N", notification_type="permission_prompt")
check("silent after once-task ended", len(received) == b)
hook("prompt", session_id="N2", prompt_id="m1", prompt="/my-notification once")
b = len(received)
hook("notification", session_id="N2", notification_type="permission_prompt")
check("pending once (no task running) silent", len(received) == b)

print("== stale/foreign prompt_id never pings")
hook("prompt", session_id="F", prompt_id="old", prompt="/my-notification once x")
b = len(received)
hook("stop", session_id="F", prompt_id="other")
check("Stop of a different task is silent", len(received) == b)

print("== parallel sessions")
hook("prompt", session_id="P1", prompt_id="x1", prompt="/my-notification on a")
hook("prompt", session_id="P2", prompt_id="x2", prompt="normal")
b = len(received)
hook("stop", session_id="P2", prompt_id="x2")
check("P2 silent while P1 on", len(received) == b and armed("P1"))
hook("prompt", session_id="P2", prompt_id="x3", prompt="/my-notification off")
check("P2 off does not touch P1", armed("P1"))
hook("stop", session_id="P1", prompt_id="x1")
check("P1 pings", len(received) == b + 1)

print("== /goal run (goal_status verdicts appear in the transcript after Stop)")
tr = os.path.join(tmp, "t.jsonl")


def add(met, sentinel=False):
    with open(tr, "a", encoding="utf-8") as f:
        f.write(json.dumps({"type": "attachment", "attachment": {
            "type": "goal_status", "met": met, "sentinel": sentinel}}) + "\n")


def verdict_later(met, delay):
    threading.Timer(delay, add, args=(met,)).start()


add(False, True)
hook("prompt", session_id="G", prompt_id="g1", prompt="/goal /my-notification once Erledigt wenn X")
b = len(received)
verdict_later(False, 1.0)
hook("stop", session_id="G", prompt_id="g1", transcript_path=tr, stop_hook_active=False)
check("goal turn 1 (not met): silent, still armed", len(received) == b and armed("G"))
b = len(received)
verdict_later(False, 1.0)
hook("stop", session_id="G", prompt_id="g1", transcript_path=tr, stop_hook_active=True)
check("goal turn 2 (not met): silent, still armed", len(received) == b and armed("G"))
b = len(received)
verdict_later(True, 1.0)
hook("stop", session_id="G", prompt_id="g1", transcript_path=tr, stop_hook_active=True)
check("goal turn 3 (met): ping + reset", len(received) == b + 1 and not armed("G"))
hook("prompt", session_id="GO", prompt_id="go1", prompt="/my-notification on")
hook("prompt", session_id="GO", prompt_id="go2", prompt="/goal x")
verdict_later(False, 1.0)
b = len(received)
hook("stop", session_id="GO", prompt_id="go2", transcript_path=tr, stop_hook_active=False)
check("on + goal not met: silent, stays on", len(received) == b and armed("GO"))
verdict_later(True, 1.0)
hook("stop", session_id="GO", prompt_id="go2", transcript_path=tr, stop_hook_active=True)
check("on + goal met: ping, stays on", len(received) == b + 1 and armed("GO"))
b = len(received)
hook("prompt", session_id="G", prompt_id="g2", prompt="/goal ohne Option")
hook("stop", session_id="G", prompt_id="g2", transcript_path=tr)
check("next goal without option: silent", len(received) == b)

print("== session lifecycle")
hook("prompt", session_id="L", prompt_id="l1", prompt="/my-notification once x")
hook("start", session_id="L", source="compact")
check("compact keeps arming", armed("L"))
hook("start", session_id="L", source="resume")
check("resume resets", not armed("L"))
hook("prompt", session_id="L", prompt_id="l2", prompt="/my-notification once x")
hook("end", session_id="L")
check("session end cleans up", not armed("L"))
old = os.path.join(STATE, "OLD")
open(old, "w").close()
t = time.time() - 13 * 3600
os.utime(old, (t, t))
hook("start", session_id="Z", source="startup")
check("stale state purged", not os.path.exists(old))

print("== robustness")
r = subprocess.run([sys.executable, HOOK, "stop"], input="garbage", text=True,
                   capture_output=True, env=env)
check("garbage stdin exits 0", r.returncode == 0)
bad = dict(env, TASAN_NTFY_BASE="http://127.0.0.1:9")
subprocess.run([sys.executable, HOOK, "prompt"], text=True, env=bad, capture_output=True,
               input=json.dumps({"session_id": "U", "prompt_id": "u", "prompt": "/my-notification once x"}))
r = subprocess.run([sys.executable, HOOK, "stop"], text=True, env=bad, capture_output=True,
                   timeout=20, input=json.dumps({"session_id": "U", "prompt_id": "u"}))
check("unreachable ntfy: exit 0, state cleared", r.returncode == 0 and not armed("U"))

print("\nALL PASSED" if not fails else f"\n{fails} FAILED")
sys.exit(1 if fails else 0)
