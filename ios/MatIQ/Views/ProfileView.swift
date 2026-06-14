//
//  ProfileView.swift
//  MatIQ
//
//  Athlete profile: stats, training record, gi/no-gi split, badges, activity.
//

import SwiftUI

struct ProfileView: View {
    @Environment(AppStore.self) private var store
    @State private var showSettings = false

    private var badges: [Badge] { store.badges() }
    private var earnedCount: Int { badges.filter { $0.earned }.count }

    private var wins: Int { sparringCount(.win) }
    private var losses: Int { sparringCount(.loss) }
    private var draws: Int { sparringCount(.draw) }

    private var giCount: Int { store.publishedSessions.filter { $0.type == .gi }.count }
    private var nogiCount: Int { store.publishedSessions.filter { $0.type == .nogi }.count }
    private var splitTotal: Int { max(giCount + nogiCount, 1) }

    private var sessionsByMonth: [(month: String, count: Int)] {
        var months: [String: Int] = [:]
        for s in store.publishedSessions {
            let key = String(s.date.prefix(7))
            months[key, default: 0] += 1
        }
        return months.sorted { $0.key > $1.key }.prefix(6).map { ($0.key, $0.value) }
    }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            ScrollView(showsIndicators: false) {
                VStack(spacing: 24) {
                    header
                    profileCard
                    quickStats
                    trainingRecord
                    giSplit
                    proCard
                    badgeSection
                    if !sessionsByMonth.isEmpty { monthlyActivity }
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 100)
            }
        }
        .sheet(isPresented: $showSettings) {
            NavigationStack { SettingsView() }
        }
    }

    private var header: some View {
        HStack {
            Text("Profile").font(.system(size: 28, weight: .bold)).foregroundStyle(Theme.offWhite)
            Spacer()
            Button { showSettings = true } label: {
                Image(systemName: "gearshape").foregroundStyle(Theme.gray300).font(.system(size: 22))
            }
            .buttonStyle(.plain)
        }
        .padding(.top, 12)
    }

    private var profileCard: some View {
        VStack(spacing: 12) {
            InitialAvatar(username: store.user.username, belt: store.user.belt, size: 80)
            Text(store.user.username.isEmpty ? "Athlete" : store.user.username)
                .font(.system(size: 22, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            VStack(spacing: 6) {
                BeltBar(belt: store.user.belt, stripes: store.user.stripes, width: 100, height: 12)
                Text("\(store.user.belt.label) Belt")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.gray300)
            }
            if !store.user.gym.isEmpty {
                Text(store.user.gym).font(.system(size: 13)).foregroundStyle(Theme.gray400)
            }
        }
    }

    private var quickStats: some View {
        HStack(spacing: 0) {
            quickStat("flame.fill", "\(store.streak)", "Streak")
            Rectangle().fill(Theme.cardBorder).frame(width: 1)
            quickStat("clock", Helpers.formatMinutes(store.totalMatTime), "Mat Time")
            Rectangle().fill(Theme.cardBorder).frame(width: 1)
            quickStat("brain.head.profile", "\(store.techniques.count)", "Techniques")
        }
        .padding(20)
        .cardBackground(radius: 16)
    }

    private func quickStat(_ icon: String, _ value: String, _ label: String) -> some View {
        VStack(spacing: 6) {
            Image(systemName: icon).font(.system(size: 20)).foregroundStyle(Theme.gold)
            Text(value).font(.system(size: 20, weight: .heavy)).foregroundStyle(Theme.offWhite)
            Text(label.uppercased()).font(.system(size: 11, weight: .semibold)).foregroundStyle(Theme.gray400)
        }
        .frame(maxWidth: .infinity)
    }

    private var trainingRecord: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Training Record").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
            HStack(spacing: 10) {
                recordItem("\(wins)", "Wins", Theme.success, Theme.winBg)
                recordItem("\(losses)", "Losses", Theme.error, Theme.lossBg)
                recordItem("\(draws)", "Draws", Theme.warning, Theme.drawBg)
            }
        }
    }

    private func recordItem(_ value: String, _ label: String, _ color: Color, _ bg: Color) -> some View {
        VStack(spacing: 4) {
            Text(value).font(.system(size: 28, weight: .heavy)).foregroundStyle(color)
            Text(label).font(.system(size: 12, weight: .semibold)).foregroundStyle(Theme.gray300)
        }
        .frame(maxWidth: .infinity)
        .padding(16)
        .background(bg)
        .clipShape(.rect(cornerRadius: 14))
    }

    private var giSplit: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Gi vs No-Gi").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
            GeometryReader { geo in
                let giFraction = CGFloat(max(giCount, 1)) / CGFloat(max(giCount, 1) + max(nogiCount, 1))
                HStack(spacing: 0) {
                    Rectangle().fill(Theme.gold).frame(width: geo.size.width * giFraction)
                    Rectangle().fill(Theme.info)
                }
            }
            .frame(height: 10)
            .clipShape(.rect(cornerRadius: 5))
            HStack(spacing: 24) {
                Spacer()
                splitLabel(Theme.gold, "Gi \(Int(Double(giCount) / Double(splitTotal) * 100))%")
                splitLabel(Theme.info, "No-Gi \(Int(Double(nogiCount) / Double(splitTotal) * 100))%")
                Spacer()
            }
        }
    }

    private func splitLabel(_ color: Color, _ text: String) -> some View {
        HStack(spacing: 6) {
            Circle().fill(color).frame(width: 8, height: 8)
            Text(text).font(.system(size: 13)).foregroundStyle(Theme.gray300)
        }
    }

    private var proCard: some View {
        ProUpsellCard()
    }

    private var badgeSection: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Badges").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
                Spacer()
                Text("\(earnedCount)/\(badges.count)").font(.system(size: 14, weight: .bold)).foregroundStyle(Theme.gold)
            }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12), count: 3), spacing: 16) {
                ForEach(badges) { badge in
                    VStack(spacing: 6) {
                        Image(systemName: badge.icon)
                            .font(.system(size: 22))
                            .foregroundStyle(badge.earned ? Theme.navy : Theme.gray500)
                            .frame(width: 52, height: 52)
                            .background(badge.earned ? Theme.gold : Theme.navyLight)
                            .clipShape(Circle())
                        Text(badge.name)
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(badge.earned ? Theme.offWhite : Theme.gray500)
                            .lineLimit(1)
                        Text(badge.requirement)
                            .font(.system(size: 10))
                            .foregroundStyle(Theme.gray500)
                            .lineLimit(1)
                    }
                    .frame(maxWidth: .infinity)
                    .opacity(badge.earned ? 1 : 0.4)
                }
            }
        }
    }

    private var monthlyActivity: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Monthly Activity").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
            let maxCount = sessionsByMonth.map(\.count).max() ?? 1
            ForEach(sessionsByMonth, id: \.month) { item in
                HStack(spacing: 10) {
                    Text(item.month).font(.system(size: 13, weight: .medium)).foregroundStyle(Theme.gray400).frame(width: 60, alignment: .leading)
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Theme.navyLight)
                            Capsule().fill(Theme.gold).frame(width: geo.size.width * CGFloat(item.count) / CGFloat(maxCount))
                        }
                    }
                    .frame(height: 8)
                    Text("\(item.count)").font(.system(size: 13, weight: .bold)).foregroundStyle(Theme.offWhite).frame(width: 30, alignment: .trailing)
                }
            }
        }
    }

    private func sparringCount(_ result: SparringResult) -> Int {
        store.publishedSessions.reduce(0) { acc, s in
            acc + s.sparringRounds.filter { $0.result == result }.count
        }
    }
}

/// Shared "MatIQ Pro" upsell card used on Profile + Settings.
struct ProUpsellCard: View {
    private let features = [
        "Unlimited session history & export",
        "Advanced analytics & insights",
        "Cloud backup & sync",
        "Custom belt time goals",
        "Priority support",
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack(spacing: 12) {
                Image(systemName: "crown.fill")
                    .foregroundStyle(Theme.navy)
                    .frame(width: 40, height: 40)
                    .background(Theme.gold)
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text("MatIQ Pro").font(.system(size: 17, weight: .bold)).foregroundStyle(Theme.offWhite)
                    Text("Unlock your full potential").font(.system(size: 12)).foregroundStyle(Theme.gray400)
                }
                Spacer()
                Text("Coming Soon")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundStyle(Theme.gold)
                    .padding(.horizontal, 10).padding(.vertical, 4)
                    .background(Theme.gold.opacity(0.15))
                    .clipShape(.rect(cornerRadius: 10))
                    .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.gold.opacity(0.4), lineWidth: 1))
            }
            VStack(alignment: .leading, spacing: 10) {
                ForEach(features, id: \.self) { feature in
                    HStack(spacing: 10) {
                        Image(systemName: "lock.fill").font(.system(size: 13)).foregroundStyle(Theme.gray500)
                        Text(feature).font(.system(size: 14)).foregroundStyle(Theme.gray400)
                    }
                }
            }
        }
        .padding(18)
        .background(Theme.navyLight)
        .clipShape(.rect(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.gold.opacity(0.35), lineWidth: 1))
    }
}

#Preview {
    ProfileView()
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
