//
//  MatIQApp.swift
//  MatIQ
//
//  Created by Rork on June 14, 2026.
//

import SwiftUI

@main
struct MatIQApp: App {
    @State private var store = AppStore()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(store)
                .preferredColorScheme(.dark)
                .tint(Theme.gold)
        }
    }
}
