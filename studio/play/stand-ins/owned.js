// A stand-in for the iPhone app's store answer, for play tests only: the paid room and the canary are owned.
// Used with TAS_PLAY_INIT (tools/play-mcp.mjs). It proves nothing about real purchases.
Object.defineProperty(window,'webkit',{configurable:true,value:{messageHandlers:{baitaldumiah:{postMessage(){}}}}});
window.__baitaldumiahAppBoot=window.__baitAppBoot={owned:{fifthRoom:true,canaryMonthly:true},prices:{}};
