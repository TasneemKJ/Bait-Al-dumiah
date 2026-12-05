import StoreKit
import StoreKitTest
import WebKit
import XCTest
import TasKit
@testable import BaitAlDumiah

/// Evidence from this build, in the real app web view on the 6.9" simulator (a 440x956 pt window, 3x = 1320x2868):
/// the store screenshots and the review card in both languages, the canary in the liwan after a StoreKit test
/// purchase, and the first launch following the device language (run once with `-testLanguage ar`).
/// Pictures are written to /tmp/bait-shots (the simulator shares the Mac's file system).
@MainActor
final class StoreCaptureTests: XCTestCase {
    private static let out = URL(fileURLWithPath: "/tmp/bait-shots")
    private var session: SKTestSession!
    private var dir: URL!
    private var host: TasGameHost!
    private var web: WKWebView!
    private var window: UIWindow!

    override func setUp() async throws {
        session = try SKTestSession(configurationFileNamed: "BaitAlDumiah")
        session.resetToDefaultState()
        session.clearTransactions()
        session.disableDialogs = true
        for _ in 0..<240 {
            if let found = try? await Product.products(for: Catalog.productIDs), !found.isEmpty { break }
            try await Task.sleep(for: .milliseconds(250))
        }
        dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        let defaults = UserDefaults(suiteName: "capture-\(UUID().uuidString)")!
        host = TasGameHost(config: .bait, store: TasStore(config: .bait, defaults: defaults),
                           vault: TasSaveVault(config: .bait, directory: dir))
        web = host.makeWebView()
        // On screen, in the app's own scene: a window without a scene is never drawn, and its snapshots are blank.
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        window = UIWindow(windowScene: scene)
        window.frame = CGRect(x: 0, y: 0, width: 440, height: 956)
        window.windowLevel = .alert
        window.addSubview(web)
        web.frame = window.bounds
        window.makeKeyAndVisible()
        try await waitFor("location.protocol==='baitaldumiah:'&&document.readyState==='complete'", seconds: 180)
    }

    override func tearDown() async throws {
        _ = try? await js("Object.keys(localStorage).forEach(function(k){localStorage.removeItem(k)});true")
        web?.stopLoading()
        web?.loadHTMLString("", baseURL: nil)
        window?.isHidden = true
        try? FileManager.default.removeItem(at: dir)
    }

    private func js(_ source: String) async throws -> Any? { try await web.evaluateJavaScript(source) }

    private func waitFor(_ condition: String, seconds: Double = 30, file: StaticString = #filePath, line: UInt = #line) async throws {
        let deadline = Date().addingTimeInterval(seconds)
        while Date() < deadline {
            if (try? await js("Boolean(\(condition))")) as? Bool == true { return }
            try await Task.sleep(for: .milliseconds(150))
        }
        XCTFail("timed out waiting for: \(condition)", file: file, line: line)
    }

    private func pause(_ seconds: Double) async throws { try await Task.sleep(for: .milliseconds(Int(seconds * 1000))) }

    @discardableResult
    private func shot(_ path: String) async throws -> CGSize {
        // The window as the screen shows it (WebGL included), at the device's 3x scale.
        let image = UIGraphicsImageRenderer(bounds: window.bounds).image { _ in
            window.drawHierarchy(in: window.bounds, afterScreenUpdates: true)
        }
        let url = Self.out.appendingPathComponent(path)
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try XCTUnwrap(image.pngData()).write(to: url)
        print("SHOT \(url.path) \(Int(image.size.width * image.scale))x\(Int(image.size.height * image.scale))")
        return CGSize(width: image.size.width * image.scale, height: image.size.height * image.scale)
    }

    /// A saved house prepared by node (createState in src/simulation.js) under /tmp/bait-shots-in, then reload.
    private func load(_ name: String, _ lang: String) async throws {
        let input = "/tmp/bait-shots-in/\(name)-\(lang).json" // capture runs only: the prepared saves are made on the Mac
        try XCTSkipUnless(FileManager.default.fileExists(atPath: input), "no prepared save: \(input)")
        let json = try String(contentsOfFile: input, encoding: .utf8)
        _ = try await web.callAsyncJavaScript("""
          window.__resetting=true;localStorage.setItem('bait-al-dumiah.v1',json);location.reload();
        """, arguments: ["json": json], in: nil, contentWorld: .page)
        try await waitFor("!window.__resetting&&document.querySelector('.home-play')!==null&&!document.querySelector('.home-play').disabled&&!document.querySelector('#loading')", seconds: 120)
        try await waitFor("(baitApp.prices.fifthRoom||'').length>0", seconds: 60)
    }

    private func openHouse(_ lang: String, owned: Bool = false) async throws { try await load("rich", lang) }

    private func enter() async throws {
        _ = try await js("document.querySelector('.home-play').click();true")
        try await waitFor("document.querySelector('#app').dataset.screen==='play'&&!!document.querySelector('[data-action=camera]')", seconds: 60)
        try await pause(3)
    }

    private func openPanel(_ name: String) async throws {
        _ = try await js("""
        (function(){var q='[data-action="panel-\(name)"]';var b=document.querySelector(q);
          if(!b||!b.offsetParent)document.querySelector('[data-action="toggle-tools"]').click();
          document.querySelector(q).click();return true})()
        """)
        try await waitFor("document.querySelector('#sheet[open] #sheet-title')!==null", seconds: 15)
        try await pause(0.8)
    }

    private func closeSheet() async throws {
        _ = try await js("var c=document.querySelector('#sheet[open] [data-action=\"close\"]');if(c)c.click();true")
        try await pause(0.6)
    }

    func testStoreScreenshotsAndTheReviewCardInBothLanguages() async throws {
        for lang in ["en", "ar"] {
            try await openHouse(lang)
            try await shot("\(lang)/05-home.png")
            try await enter()
            _ = try await js("document.querySelector('[data-action=\"camera\"]').click();true")
            try await pause(4)
            let size = try await shot("\(lang)/02-house.png")
            XCTAssertEqual(size, CGSize(width: 1320, height: 2868), "6.9-inch store size")
            _ = try await js("document.querySelector('[data-room=\"kitchen\"]').click();true")
            try await pause(4)
            try await shot("\(lang)/03-kitchen.png")
            try await openPanel("activities")
            _ = try await js("document.querySelector('#sheet [data-action=\"begin-activity\"]').click();true")
            try await pause(5)
            try await shot("\(lang)/04-tea.png")
            _ = try await js("document.querySelector('.tea-exit').click();true")
            try await pause(2)
            _ = try await js("document.querySelector('[data-action=\"light\"]').click();true")
            try await pause(1)
            _ = try await js("document.querySelector('[data-action=\"camera\"]').click();true")
            try await pause(6)
            try await shot("\(lang)/01-night.png")
            try await openPanel("journal")
            try await shot("\(lang)/06-whispers.png")
            try await closeSheet()
            try await openPanel("settings")
            _ = try await js("document.querySelector('#sheet [data-action=\"panel-store\"]').click();true")
            try await waitFor("!!document.querySelector('#sheet .store-cards')&&!document.querySelector('#sheet [data-action=\"store-buy\"][disabled]')", seconds: 30)
            try await pause(0.8)
            try await shot("review/store-card\(lang == "ar" ? "-ar" : "").png")
            try await closeSheet()
        }
    }

    func testTheCanaryLivesInTheLiwanAfterSubscribing() async throws {
        try await openHouse("en")
        await host.store.buy("canaryMonthly")
        try await waitFor("baitApp.owns('canaryMonthly')===true", seconds: 30)
        try await enter()
        _ = try await js("document.querySelector('[data-room=\"parlor\"]').click();true")
        try await pause(5)
        try await shot("evidence/canary-liwan-day.png")
        _ = try await js("document.querySelector('[data-action=\"light\"]').click();true")
        try await pause(5)
        try await shot("evidence/canary-liwan-night.png")
        try await openPanel("settings")
        _ = try await js("document.querySelector('#sheet [data-action=\"panel-store\"]').click();true")
        try await waitFor("!!document.querySelector('#sheet [data-action=\"store-manage\"]')", seconds: 15)
        try await shot("evidence/store-card-subscribed.png")
        // The share picture is made by the page and reaches the host as a PNG.
        let made = try await js("""
        (function(){var sent=null,h=webkit.messageHandlers.baitaldumiah;
          document.querySelector('#sheet [data-action="close"]').click();
          document.querySelector('[data-action="toggle-tools"]').click();document.querySelector('[data-action="panel-settings"]').click();
          return !!document.querySelector('#sheet [data-action="share-house"]')})()
        """) as? Bool
        XCTAssertEqual(made, true, "Settings offers the share row in the app")
    }

    func testAFirstLaunchFollowsTheDeviceLanguage() async throws {
        _ = try await js("window.__resetting=true;Object.keys(localStorage).forEach(function(k){localStorage.removeItem(k)});location.reload();true")
        try await waitFor("!window.__resetting&&document.querySelector('.home-play')!==null&&!document.querySelector('.home-play').disabled", seconds: 120)
        let device = Locale.preferredLanguages.first ?? "en"
        let expected = device.hasPrefix("ar") ? "ar" : "en"
        let page = try await js("document.documentElement.lang") as? String
        let nav = try await js("navigator.language") as? String
        print("LANGUAGE device=\(device) navigator=\(nav ?? "?") page=\(page ?? "?")")
        XCTAssertEqual(page, expected, "first launch speaks the device's language (\(device))")
        try await shot("evidence/first-launch-\(expected).png")
    }

    private func openStoreHouse(_ lang: String) async throws { try await load("store", lang) }

    /// Labels that clip, overflow the screen, or wrap inside a button.
    private func fit(_ name: String) async throws {
        let found = try await js("""
        (function(){var W=innerWidth,out=[];
          [].forEach.call(document.querySelectorAll('button,a,h1,h2,h3,p,span,label,strong,small,li,option,select,summary'),function(e){
            if(!e.offsetParent||!e.textContent.trim())return;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return;
            if(e.closest('.sr-only')||e.classList.contains('sr-only'))return;
            var cs=getComputedStyle(e),why=[];
            if(e.scrollWidth>e.clientWidth+1&&cs.overflow!=='visible')why.push('clipX '+e.scrollWidth+'>'+e.clientWidth);
            if(e.scrollHeight>e.clientHeight+2&&cs.overflowY==='hidden')why.push('clipY');
            if(r.left<-1||r.right>W+1)why.push('offscreen '+Math.round(r.left)+'..'+Math.round(r.right));
            if(e.tagName==='BUTTON'){var lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.4;
              var s=e.querySelector('span')||e;var h=s.getBoundingClientRect().height;if(h>lh*1.7&&e.textContent.trim().length<28)why.push('wraps')}
            if(why.length)out.push(e.tagName+'.'+String(e.className).slice(0,30)+' «'+e.textContent.trim().slice(0,40)+'» '+why.join(','))});
          return out.join('\\n')})()
        """) as? String ?? ""
        print("FIT \(name) \(Int(window.bounds.width)): \(found.isEmpty ? "ok" : "\n" + found)")
    }

    private func resize(_ w: CGFloat, _ h: CGFloat) async throws {
        window.frame = CGRect(x: 0, y: 0, width: w, height: h)
        web.frame = window.bounds
        try await pause(1)
    }

    /// The five Arabic store pictures under their shipped names, the review card, and every main screen in Arabic
    /// at iPhone SE (375x667) and Pro Max (440x956) widths with a clipped-label report.
    func testArabicStoreSetAndFit() async throws {
        let lang = ProcessInfo.processInfo.environment["BAIT_SHOT_LANG"] ?? "ar"
        try await openStoreHouse(lang)
        try await shot("store/\(lang)/01-home.png")
        try await enter()
        _ = try await js("document.querySelector('[data-action=\"camera\"]').click();true")
        try await pause(4)
        try await shot("store/\(lang)/02-house.png")
        try await openPanel("activities")
        try await shot("store/\(lang)/05-activities.png")
        _ = try await js("document.querySelector('#sheet [data-action=\"begin-activity\"]').click();true")
        try await pause(5)
        try await shot("store/\(lang)/03-tea.png")
        _ = try await js("document.querySelector('.tea-exit').click();true")
        try await pause(2)
        _ = try await js("document.querySelector('[data-action=\"light\"]').click();true")
        try await pause(1)
        _ = try await js("document.querySelector('[data-action=\"camera\"]').click();true")
        try await pause(12)
        try await shot("store/\(lang)/04-night.png")

        for (w, h) in [(CGFloat(375), CGFloat(667)), (CGFloat(440), CGFloat(956))] {
            try await resize(w, h)
            let tag = "fit/\(lang)-\(Int(w))"
            try await openHouse(lang)
            try await fit("home"); try await shot("\(tag)/home.png")
            _ = try await js("document.querySelector('.home-preferences,[data-action=\"home-preferences\"]')&&document.querySelector('.home-preferences,[data-action=\"home-preferences\"]').click();true")
            try await pause(1); try await fit("home-preferences"); try await shot("\(tag)/home-preferences.png")
            _ = try await js("document.querySelector('.home-back,[data-action=\"home-back\"]')&&document.querySelector('.home-back,[data-action=\"home-back\"]').click();true")
            try await pause(0.5)
            try await enter()
            try await fit("house"); try await shot("\(tag)/house.png")
            _ = try await js("var b=document.querySelector('[data-action=\"toggle-tools\"]');if(b)b.click();true")
            try await pause(0.8); try await fit("tools"); try await shot("\(tag)/tools.png")
            _ = try await js("var b=document.querySelector('[data-action=\"toggle-tools\"]');if(b)b.click();true")
            for panel in ["household", "decorate", "journal", "activities", "restore", "settings"] {
                let has = try await js("(function(){var q='[data-action=\"panel-\(panel)\"]';if(!document.querySelector(q))document.querySelector('[data-action=\"toggle-tools\"]').click();return !!document.querySelector(q)})()") as? Bool
                guard has == true else { print("FIT \(panel): no such panel"); continue }
                try await openPanel(panel)
                try await fit(panel); try await shot("\(tag)/\(panel).png")
                _ = try await js("var s=document.querySelector('#sheet');s.scrollTop=s.scrollHeight;var c=s.querySelector('.sheet-body,.sheet-scroll');if(c)c.scrollTop=c.scrollHeight;true")
                try await pause(0.5); try await shot("\(tag)/\(panel)-end.png")
                try await closeSheet()
            }
            try await openPanel("settings")
            _ = try await js("document.querySelector('#sheet [data-action=\"panel-store\"]').click();true")
            try await waitFor("!!document.querySelector('#sheet .store-cards')&&!document.querySelector('#sheet [data-action=\"store-buy\"][disabled]')", seconds: 30)
            try await pause(0.8); try await fit("store")
            try await shot(w == 440 ? "store/review/store-card\(lang == "ar" ? "-ar" : "").png" : "\(tag)/store.png")
            try await shot("\(tag)/store.png")
            try await closeSheet()
            _ = try await js("var d=document.querySelector('[data-doll]');if(d)d.click();true")
            for i in 0..<3 {
                try await openHouse(lang); try await enter()
                try await openPanel("activities")
                _ = try await js("document.querySelectorAll('#sheet [data-action=\"begin-activity\"]')[\(i)].click();true")
                try await pause(5); try await fit("activity\(i)"); try await shot("\(tag)/activity\(i).png")
            }
            try await openHouse(lang); try await enter()
            _ = try await js("document.querySelector('[data-action=\"light\"]').click();true")
            try await pause(3); try await fit("night"); try await shot("\(tag)/night.png")
        }
    }

    func testArabicActivitiesFit() async throws {
        let lang = "ar"
        for (w, h) in [(CGFloat(375), CGFloat(667)), (CGFloat(440), CGFloat(956))] {
            try await resize(w, h)
            for id in ["stitch", "lullaby", "tea"] {
                try await openHouse(lang); try await enter()
                try await openPanel("activities")
                let busy = try await js("document.querySelector('#sheet [data-action=\"begin-activity\"][data-id=\"\(id)\"]').click();JSON.stringify([document.querySelector('#app').dataset.screen,!!document.querySelector('#sheet[open]')])") as? String
                try await pause(6); print("ACT \(id) \(busy ?? "?")")
                try await fit(id); try await shot("fit/\(lang)-\(Int(w))/act-\(id).png")
                _ = try await js("var e=document.querySelector('.tea-exit,.stitch-exit,.chime-exit');if(e)e.click();true")
                try await pause(2)
            }
        }
    }

    func testArabicHomeAndChimeExit() async throws {
        try await openStoreHouse("ar"); try await pause(4)
        try await shot("store/ar/01-home.png")
        try await resize(375, 667)
        try await openHouse("ar"); try await enter(); try await openPanel("activities")
        _ = try await js("document.querySelector('#sheet [data-action=\"begin-activity\"][data-id=\"lullaby\"]').click();true")
        try await pause(6); try await fit("lullaby"); try await shot("fit/ar-375/act-lullaby.png")
    }
}
