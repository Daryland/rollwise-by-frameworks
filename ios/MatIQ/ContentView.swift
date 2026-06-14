//
//  ContentView.swift
//  MatIQ
//
//  Root router: onboarding vs main tabs.
//

import SwiftUI

struct ContentView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        Group {
            if store.user.onboardingComplete {
                MainTabView()
            } else {
                OnboardingView()
            }
        }
        .animation(.easeInOut, value: store.user.onboardingComplete)
    }
}

#Preview {
    ContentView()
        .environment(AppStore())
}
