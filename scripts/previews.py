"""Render thumbnail views and non-WebGL posters from the actual scene."""
import argparse
from base64 import b64decode
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url',default='http://127.0.0.1:8080/')
parser.add_argument('--browser', help='Optional installed Chrome executable')
parser.add_argument('--posters-only',action='store_true')
args=parser.parse_args()

with sync_playwright() as driver:
    browser=driver.chromium.launch(executable_path=args.browser,headless=True,
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1.25,
        reduced_motion='reduce')
    page.goto(args.url.rstrip('#')+'#exploded')
    page.wait_for_selector('#labels button')
    page.wait_for_timeout(650)
    page.add_style_tag(content='.tools,#axis,#views,.playback{display:none!important}')
    for name in ['exploded','assembled']:
        page.locator('[data-mode="'+name+'"]').click()
        page.wait_for_timeout(850)
        page.locator('#stage').screenshot(path='assets/'+name+'.png')
    if not args.posters_only:
        # Each canvas is exported with its native transparent background.
        ids=page.evaluate('''() => {
            document.querySelector('[data-mode="exploded"]').click();
            return new Promise(resolve=>setTimeout(()=>resolve(
            [...document.querySelectorAll('#labels button')].map(e=>e.dataset.part)),750));
        }''')
        page.set_viewport_size({'width':860,'height':720})
        page.add_style_tag(content='#overview,#inspector,.bar{display:none!important} #workspace{height:100vh} #stage{width:100%!important;height:100%!important}')
        dest=Path('assets/parts')
        dest.mkdir(exist_ok=True,parents=True)
        for key in ids:
            page.evaluate('k=>location.hash=k',key)
            page.wait_for_function('k=>location.hash==="#"+k && !document.querySelector("#inspector").hidden',arg=key)
            page.wait_for_timeout(320)
            data=page.evaluate('''async () => {
               const tags=document.querySelector('#tags');
               if(tags.getAttribute('aria-pressed')==='true') tags.click();
               document.querySelector('#reset').click();
               await new Promise(requestAnimationFrame);
               const c=document.querySelector('canvas');
               return c.toDataURL('image/webp',.94).split(',')[1];
            }''')
            image=b64decode(data)
            if len(image)<2500:
                raise ValueError(f'Empty view for {key}')
            (dest/(key+'.webp')).write_bytes(image)
            print(key,len(image))
    browser.close()
