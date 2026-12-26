import {defineConfig,devices} from '@playwright/test';
// Fixed loopback origin: test submissions must never target a live website.
export default defineConfig({
 testDir:'./e2e',testMatch:'**/*.spec.ts',fullyParallel:false,workers:process.env.CI?2:1,
 forbidOnly:!!process.env.CI,retries:0,timeout:45000,globalTimeout:18*60*1000,
 expect:{timeout:10000},outputDir:'output/playwright/results',
 reporter:[['list'],['html',{outputFolder:'output/playwright/report',open:'never'}],['json',{outputFile:'output/playwright/results.json'}]],
 use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',screenshot:'only-on-failure',video:'off',locale:'bn-BD',reducedMotion:'reduce'},
 webServer:{command:'node e2e/serve.mjs',url:'http://127.0.0.1:4173/__e2e/ready',reuseExistingServer:false,timeout:90000,gracefulShutdown:{signal:'SIGTERM',timeout:10000}},
 projects:[
  {name:'chromium-desktop',use:{...devices['Desktop Chrome'],viewport:{width:1366,height:900}}},
  {name:'chromium-mobile',use:{...devices['Pixel 7']}},
  {name:'firefox-desktop',use:{...devices['Desktop Firefox']}},
  {name:'webkit-mobile',use:{...devices['iPhone 13']}},
 ],
});
