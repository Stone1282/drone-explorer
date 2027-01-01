"""Export the model to a temporary GLB. Start the local HTTP server before use."""
from pathlib import Path
import argparse
import subprocess
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--browser')
args.add_argument('--url', default='http://127.0.0.1:8080/')
opt = args.parse_args()
Path('.work').mkdir(exist_ok=True)
subprocess.run(['node','--input-type=module','-e',"""
import {build} from 'esbuild';
await build({entryPoints:['scripts/film-scene.js'],bundle:true,outfile:'.work/export.js'});
"""],check=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=opt.browser,headless=True)
    page = browser.new_page(accept_downloads=True)
    page.route(opt.url,lambda route:route.fulfill(status=200,content_type='text/html',body='<title>Geometry export</title>'))
    page.goto(opt.url)
    page.add_script_tag(path='.work/export.js')
    with page.expect_download() as export:
        page.evaluate('exportAircraft()')
    export.value.save_as('.work/aircraft.glb')
    browser.close()
