const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir:'./tests/e2e',
  fullyParallel:true,
  workers:1,
  retries:0,
  use:{baseURL:'http://127.0.0.1:5187',trace:'retain-on-failure',screenshot:'only-on-failure'},
  projects:[
    {name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000}}},
    {name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}}
  ],
  webServer:{command:'node scripts/dev-server.cjs 5187',url:'http://127.0.0.1:5187/frontend/',reuseExistingServer:false,timeout:30000}
});
