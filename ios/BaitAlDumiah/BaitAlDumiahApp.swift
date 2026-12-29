//
//  BaitAlDumiahApp.swift
//  بيت الدمية · Bait Al-dumiah for iPhone. The game is the web build in dist/, copied into the
//  app as game/ and played offline in a web view by TasKit; see ios/README.md.
//

import SwiftUI
import TasKit
import WebKit

@main
struct BaitAlDumiahApp: App {
    @Environment(\.scenePhase) private var scenePhase
    @StateObject private var host = TasGameHost(config: .bait)

    var body: some Scene {
        WindowGroup {
            if TasGameHost.isUnitTestHost {
                TasGameScreen(host: host)
            } else {
                HouseScreen(host: host)
            }
        }
        .onChange(of: scenePhase) { phase in host.scenePhaseChanged(phase) }
    }
}

/// The dark house of the launch screen stays behind the page until the page draws its own loading screen over it
/// (src/loading.css puts it in the same place), so there is never an empty cream screen in between.
struct HouseScreen: View {
    let host: TasGameHost

    var body: some View {
        ZStack {
            Color("LaunchBackground")
            Image("LaunchHouse").accessibilityHidden(true)
            ClearGameView(host: host)
        }
        .ignoresSafeArea()
        .statusBarHidden(true)
    }
}

/// TasKit's web view, seen through until its page has drawn.
struct ClearGameView: UIViewRepresentable {
    let host: TasGameHost

    func makeUIView(context: Context) -> WKWebView {
        let web = host.makeWebView()
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        return web
    }

    func updateUIView(_ view: WKWebView, context: Context) {}
}
