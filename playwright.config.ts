import {defineConfig,devices} from '@playwright/test';
const chromiumLaunch=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{};
export default defineConfig({
 testDir:'./tests',fullyParallel:true,workers:2,timeout:30000,
 use:{baseURL:process.env.TEST_BASE_URL||'http://127.0.0.1:5173',timezoneId:'America/Toronto',trace:'retain-on-failure'},
 projects:[
  {name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000},launchOptions:chromiumLaunch}},
  {name:'mobile',use:{...devices['iPhone 13'],browserName:'chromium',launchOptions:chromiumLaunch}},
  // Playwright has no iPhone 18 descriptor. These Safari viewports test the
  // responsive layout without claiming physical-device verification.
  {name:'large-phone-safari',use:{...devices['iPhone 17 Pro Max'],browserName:'webkit'}},
  {name:'large-phone-safari-landscape',use:{...devices['iPhone 17 Pro Max landscape'],browserName:'webkit'}},
 ],
 webServer:process.env.TEST_BASE_URL?undefined:{command:'npm run dev -- --port 5173',url:'http://127.0.0.1:5173',reuseExistingServer:!process.env.CI},
});
