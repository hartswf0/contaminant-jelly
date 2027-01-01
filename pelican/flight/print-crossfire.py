"""Record a deterministic touch performance from the built Pelican page.

After npm run build, run python flight/print-crossfire.py from the pelican
folder. Requires Python 3, Playwright Chromium, NumPy and FFmpeg with x264.
Frames, the lossless stereo mix and the caption take remain beside the MP4.
"""
import argparse
import base64
from pathlib import Path
import subprocess
import wave

FPS = 24
RATE = 48000
ROOT = Path(__file__).resolve().parents[1]
# Normalized coordinates on the actual phone canvas, frame zero at first draw.
TOUCHES = {
    262: ('Start', .51, .44),
    264: ('Move', .51, .88),
    368: ('End', 0, 0),
    369: ('tap', .53, .66),
}
CAPTIONS = [
    (0.18, 1.98, '[Wingbeats over the waves]'),
    (2.03, 3.05, '[Descending whistle]'),
    (3.08, 4.35, '[Two heavy splashes]'),
    (4.38, 5.92, '[Gunfire cracks across the water]'),
    (6.85, 8.46, '[Whistle, then a crash of spray]'),
    (8.54, 10.36, '[A low call under a burst of gunfire]'),
    (12.50, 13.60, '[A warning call]'),
    (13.63, 15.09, '[Water breaks nearby]'),
    (15.13, 16.68, '[A thump and a rush of feathers]'),
    (18.46, 20.26, '[A call almost lost in the spray]\n[Gunfire]'),
    (20.46, 21.50, '[Two short calls]'),
    (21.59, 23.04, '[Water surges]'),
    (23.17, 24.12, '[A sharp snap]'),
    (25.58, 27.47, '[A splash and a distant volley]'),
    (29.42, 31.78, '[Wind and wings]'),
    (36.54, 38.55, '[Claws touch wood]\n[A quiet coo]'),
]


def capture(folder, count, preview, browser_path):
    import numpy as np
    from playwright.sync_api import sync_playwright
    width, height = (216, 384) if preview else (720, 1280)
    samples = count * RATE // FPS
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path, args=[
            '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
            '--disable-dev-shm-usage', '--disable-accelerated-2d-canvas',
            '--autoplay-policy=no-user-gesture-required'])
        page = browser.new_page(viewport=dict(width=width, height=height),
                                is_mobile=True, has_touch=True)
        page.set_default_timeout(150000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script('''
          const callbacks = []
          window.requestAnimationFrame = f => callbacks.push(f)
          window.tf = 1
          window.stamp = 0
          window.mixdown = new OfflineAudioContext(2, SAMPLES, 48000)
          window.AudioContext = class {
            constructor(){
              return new Proxy(mixdown, {get(o,k){
                if(k === "currentTime") return window.stamp
                if(k === "resume" || k === "suspend") return ()=>Promise.resolve()
                if(k === "state") return "running"
                if(k === "decodeAudioData") return (...a)=>o.decodeAudioData(...a)
                  .then(b=>{window.decoded = true; return b})
                const v=Reflect.get(o,k,o)
                return typeof v==="function" ? v.bind(o) : v
              }})
            }
          }
          window.drawNext = () => {
            window.tf += 1000/24
            callbacks.splice(0).forEach(f=>f(window.tf))
            return stage.toDataURL("image/jpeg",.985).split(",")[1]
          }
        '''.replace('SAMPLES', str(samples)))
        page.goto((ROOT / 'index.html').as_uri() + '?quality=print#fly')
        session = page.context.new_cdp_session(page)
        page.keyboard.press('q')
        page.wait_for_function('window.decoded === true', polling=80)
        for f in range(count):
            page.evaluate('t=>window.stamp=t', f/FPS)
            if f in TOUCHES:
                event, x, y = TOUCHES[f]
                if event == 'tap':
                    page.touchscreen.tap(int(x*width), int(y*height))
                else:
                    points = [] if event == 'End' else [dict(x=x*width, y=y*height, id=2)]
                    session.send('Input.dispatchTouchEvent', dict(type='touch'+event,
                                                                  touchPoints=points))
            photo = page.evaluate('drawNext()')
            if errors:
                raise RuntimeError(errors)
            (folder/'hero'/f'{f:05}.jpg').write_bytes(base64.b64decode(photo))
            if f % FPS == 0:
                print(f, page.evaluate('stage.dataset.stage'), flush=True)
        if not preview:
            assert page.evaluate('stage.dataset.escaped') == '1'
            assert page.evaluate('stage.dataset.stage') == 'perch'
        page.evaluate('async()=>{window.ab=await mixdown.startRendering()}')
        channels = []
        for ch in range(2):
            blocks = []
            for i in range(0, samples, 200000):
                data = page.evaluate('''([ch,i])=>{
                  const v=new Uint8Array(ab.getChannelData(ch).slice(i,i+200000).buffer)
                  let s=""
                  for(let j=0;j<v.length;j+=20000) s+=String.fromCharCode(...v.subarray(j,j+20000))
                  return btoa(s)
                }''', [ch, i])
                blocks.append(np.frombuffer(base64.b64decode(data), dtype='<f4'))
            channels.append(np.concatenate(blocks))
        browser.close()
    audio = np.stack(channels, axis=1)
    gain = min(1, .86 / np.abs(audio).max())
    with wave.open(str(folder/'final.wav'), 'wb') as out:
        out.setparams((2, 2, RATE, 0, 'NONE', 'NONE'))
        out.writeframes((audio*gain*32766).astype('<i2').tobytes())


def encode(folder, count, out):
    def stamp(t):
        return f'00:00:{int(t):02},{round(t*1000)%1000:03}'
    duration = count / FPS
    captions = folder/'Crossfire.srt'
    captions.write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(min(b,duration))}\n{s}\n\n'
                        for i,(a,b,s) in enumerate(CAPTIONS,1) if a<duration),encoding='utf8')
    with wave.open(str(folder/'final.wav'), 'rb') as audio:
        assert audio.getnframes() == RATE*count//FPS and audio.getnchannels() == 2
    assert all((folder/'hero'/f'{n:05}.jpg').is_file() for n in range(count))
    subprocess.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',str(folder/'hero'/'%05d.jpg'),
                    '-i',str(folder/'final.wav'),'-i',str(captions),'-map','0:v','-map','1:a','-map','2:s',
                    '-t',str(duration),'-af',f'afade=t=out:st={duration-1.1:.2f}:d=0.9',
                    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p',
                    '-c:v','libx264','-threads','6','-preset','medium','-crf','16.5',
                    '-color_trc','bt709','-colorspace','bt709','-color_primaries','bt709',
                    '-c:a','aac','-b:a','192k','-ar','48000','-c:s','mov_text',
                    '-metadata:s:s:0','language=eng','-metadata:s:s:0','handler_name=Sound captions',
                    '-disposition:s:0','0','-metadata','title=Pelican • Crossfire',
                    '-movflags','+faststart',str(out)],check=True)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--folder', type=Path)
    cli.add_argument('--out', type=Path)
    cli.add_argument('--browser')
    cli.add_argument('--preview', action='store_true', help='Test two seconds at 216 by 384')
    cli.add_argument('--encode-only', action='store_true')
    args = cli.parse_args()
    count = 48 if args.preview else 936
    path = args.folder or ROOT/'dist'/('proof' if args.preview else 'crossfire')
    (path/'hero').mkdir(exist_ok=True, parents=True)
    if not args.encode_only:
        capture(path, count, args.preview, args.browser)
    encode(path, count, args.out or path/'Pelican-Crossfire.mp4')
