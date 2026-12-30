import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || '/tmp/chromium',
  args: ['--no-sandbox', '--disable-webgl', '--disable-dev-shm-usage'],
})
try {
  const page = await browser.newPage({offline:true, viewport:{width:390,height:844}, hasTouch:true, reducedMotion:'reduce'})
  page.setDefaultTimeout(120000)
  const failures=[]
  page.on('pageerror', err=>failures.push(err.message))
  page.on('request', req=>{ if(/^https?:/.test(req.url()))failures.push(req.url()) })
  const html = pathToFileURL(resolve('preview/Serilingampally.html')).href
  await page.goto(html+'?level=1&flat=A3&view=3d&shot=2',{waitUntil:'domcontentloaded'})
  const photo = '.photo-surface img'
  await page.waitForFunction(sel=>document.querySelector(sel)?.naturalWidth>0,photo)
  const url = page.url()
  const title = await page.locator(photo).getAttribute('alt')
  // An undecodable local image exercises the browser's real error path without modifying a file.
  await page.locator(photo).evaluate(img=>{
    img.closest('picture').querySelectorAll('source').forEach(node=>node.remove())
    img.removeAttribute('srcset')
    img.src='data:image/webp;base64,AA=='
  })
  const retry = page.locator('.photo-retry button')
  await retry.waitFor()
  await page.screenshot({path:'qa/step17/browser/retry.jpg',quality:92})
  await retry.tap()
  await page.waitForFunction(sel=>document.querySelectorAll(sel).length===1 && document.querySelector(sel)?.naturalWidth>0,photo)
  await page.locator('.photo-retry').waitFor({state:'detached'})
  assert.equal(page.url(),url)
  assert.equal(await page.locator(photo).getAttribute('alt'),title)
  await page.screenshot({path:'qa/step17/browser/restored.jpg',quality:92})
  assert.deepEqual(failures,[])
  console.log('PASS offline mobile photo decode failure, visible retry button, tap restores same image and URL.',title)
} finally {
  await browser.close()
}
