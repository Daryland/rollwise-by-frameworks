//
//  MainTabView.swift
//  MatIQ
//
//  Bottom tab navigation: Home, Techniques, Log, Friends, Profile.
//

import SwiftUI

struct MainTabView: View {
    @State private var selection = 0
    @State private var showLog = false

    init() {
        let appearance = UITabBarAppearance()
        appearance.configureWithOpaqueBackground()
        appearance.backgroundColor = UIColor(Theme.navyMid)
        appearance.shadowColor = UIColor(Theme.cardBorder)
        UITabBar.appearance().standardAppearance = appearance
        UITabBar.appearance().scrollEdgeAppearance = appearance
    }

    var body: some View {
        TabView(selection: $selection) {
            HomeView(openLog: { showLog = true })
                .tabItem { Label("Home", systemImage: "house.fill") }
                .tag(0)

            TechniquesView()
                .tabItem { Label("Techniques", systemImage: "brain.head.profile") }
                .tag(1)

            // Center "Log" tab — intercept selection to present a sheet.
            Color.clear
                .tabItem { Label("Log", systemImage: "plus.circle.fill") }
                .tag(2)

            FriendsView()
                .tabItem { Label("Friends", systemImage: "person.2.fill") }
                .tag(3)

            ProfileView()
                .tabItem { Label("Profile", systemImage: "person.fill") }
                .tag(4)
        }
        .tint(Theme.gold)
        .onChange(of: selection) { _, newValue in
            if newValue == 2 {
                showLog = true
                selection = 0
            }
        }
        .sheet(isPresented: $showLog) {
            LogSessionView()
        }
    }
}

#Preview {
    MainTabView()
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
