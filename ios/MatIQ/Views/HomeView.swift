//
//  HomeView.swift
//  MatIQ
//
//  Dashboard: streak, stats, belt progress, review entry, recent sessions.
//

import SwiftUI

struct HomeView: View {
    @Environment(AppStore.self) private var store
    var openLog: () -> Void

    @State private var showReview = false
    @State private var detailSession: Session?
    @State private var appeared = false

    private var todayString: String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US")
        f.dateFormat = "EEEE, MMMM d"
        return f.string(from: Date())
    }

    private var beltGoal: Int { beltMatTimeGoals[store.user.belt] ?? 6000 }
    private var beltProgress: Double {
        min(Double(store.totalMatTime) / Double(beltGoal), 1)
    }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            ScrollView(showsIndicators: false) {
                VStack(spacing: 20) {
                    header
                    logButton
                    statsRow
                    beltProgressCard
                    reviewButton
                    recentSection
                }
                .padding(.horizontal, 20)
                .padding(.top, 12)
                .padding(.bottom, 100)
            }
        }
        .opacity(appeared ? 1 : 0)
        .onAppear {
            withAnimation(.easeOut(duration: 0.5)) { appeared = true }
        }
        .fullScreenCover(isPresented: $showReview) {
            ReviewView()
        }
        .sheet(item: $detailSession) { session in
            NavigationStack {
                SessionDetailView(sessionId: session.id)
            }
        }
    }

    private var header: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(todayString)
                    .font(.system(size: 14, weight: .medium))
                    .foregroundStyle(Theme.gray300)
                Text("Hey, \(store.user.username.isEmpty ? "Athlete" : store.user.username)")
                    .font(.system(size: 28, weight: .bold))
                    .foregroundStyle(Theme.offWhite)
            }
            Spacer()
            Text(store.user.belt.rawValue.uppercased())
                .font(.system(size: 12, weight: .bold))
                .tracking(1)
                .foregroundStyle(store.user.belt == .white ? Theme.navy : Theme.offWhite)
                .padding(.horizontal, 14)
                .padding(.vertical, 6)
                .background(Theme.beltColor(store.user.belt))
                .clipShape(Capsule())
        }
    }

    private var logButton: some View {
        Button(action: openLog) {
            HStack {
                HStack(spacing: 16) {
                    Image(systemName: "plus")
                        .font(.system(size: 26, weight: .heavy))
                        .foregroundStyle(Theme.navy)
                        .frame(width: 48, height: 48)
                        .background(Theme.gold)
                        .clipShape(.rect(cornerRadius: 14))
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Log Session")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundStyle(Theme.offWhite)
                        Text("Record your training")
                            .font(.system(size: 13))
                            .foregroundStyle(Theme.gray300)
                    }
                }
                Spacer()
                Image(systemName: "chevron.right")
                    .foregroundStyle(Theme.gold)
            }
            .padding(20)
            .cardBackground(border: Theme.gold, radius: 16)
        }
        .buttonStyle(.plain)
    }

    private var statsRow: some View {
        HStack(spacing: 12) {
            StatCard(icon: "flame.fill", value: "\(store.streak)", label: "Day Streak", highlight: true)
            StatCard(emoji: "🥋", value: "\(store.publishedSessions.count)", label: "Sessions")
            StatCard(icon: "brain.head.profile", value: "\(store.techniques.count)", label: "Techniques")
        }
        .scaleEffect(appeared ? 1 : 0.85)
    }

    private var beltProgressCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Belt Progress")
                    .font(.system(size: 17, weight: .bold))
                    .foregroundStyle(Theme.offWhite)
                Spacer()
                Text("\(Helpers.formatMinutes(store.totalMatTime)) / \(Helpers.formatMinutes(beltGoal))")
                    .font(.system(size: 13))
                    .foregroundStyle(Theme.gray300)
            }
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Theme.navyLight)
                    Capsule().fill(Theme.gold)
                        .frame(width: max(geo.size.width * beltProgress, 6))
                }
            }
            .frame(height: 8)
            Text("\(Int(beltProgress * 100))% toward next belt")
                .font(.system(size: 12))
                .foregroundStyle(Theme.gray300)
                .frame(maxWidth: .infinity, alignment: .center)
        }
        .padding(18)
        .cardBackground()
    }

    private var reviewButton: some View {
        Button {
            showReview = true
        } label: {
            VStack(spacing: 4) {
                Image(systemName: "brain.head.profile")
                    .font(.system(size: 22))
                    .foregroundStyle(Theme.navy)
                Text("Review Mode")
                    .font(.system(size: 17, weight: .bold))
                    .foregroundStyle(Theme.navy)
                Text(store.techniques.isEmpty ? "Add techniques to start" : "\(store.techniques.count) techniques ready")
                    .font(.system(size: 13))
                    .foregroundStyle(Theme.navyLight)
            }
            .frame(maxWidth: .infinity)
            .padding(18)
            .background(Theme.gold)
            .clipShape(.rect(cornerRadius: 14))
        }
        .buttonStyle(.plain)
    }

    @ViewBuilder
    private var recentSection: some View {
        if store.recentSessions.isEmpty {
            VStack(spacing: 8) {
                Text("🥋").font(.system(size: 48))
                Text("No sessions yet")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundStyle(Theme.offWhite)
                Text("The mat is waiting. Log your first roll.")
                    .font(.system(size: 14))
                    .foregroundStyle(Theme.gray300)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 40)
        } else {
            VStack(alignment: .leading, spacing: 12) {
                Text("Recent Sessions")
                    .font(.system(size: 17, weight: .bold))
                    .foregroundStyle(Theme.offWhite)
                ForEach(store.recentSessions) { session in
                    Button {
                        detailSession = session
                    } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 6) {
                                Text(session.type.label)
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundStyle(Theme.gold)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 4)
                                    .background(Theme.navyLight)
                                    .clipShape(.rect(cornerRadius: 8))
                                Text(Helpers.formatDate(session.date))
                                    .font(.system(size: 13))
                                    .foregroundStyle(Theme.gray300)
                            }
                            Spacer()
                            VStack(alignment: .trailing, spacing: 4) {
                                Text(Helpers.formatMinutes(session.duration))
                                    .font(.system(size: 16, weight: .bold))
                                    .foregroundStyle(Theme.offWhite)
                                Text(moodEmoji(session.mood))
                                    .font(.system(size: 20))
                            }
                        }
                        .padding(16)
                        .cardBackground()
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

struct StatCard: View {
    var icon: String? = nil
    var emoji: String? = nil
    let value: String
    let label: String
    var highlight: Bool = false

    var body: some View {
        VStack(spacing: 6) {
            if let emoji {
                Text(emoji).font(.system(size: 26))
            } else if let icon {
                Image(systemName: icon)
                    .font(.system(size: 26))
                    .foregroundStyle(Theme.gold)
            }
            Text(value)
                .font(.system(size: 24, weight: .heavy))
                .foregroundStyle(Theme.offWhite)
            Text(label.uppercased())
                .font(.system(size: 11, weight: .semibold))
                .tracking(0.5)
                .foregroundStyle(Theme.gray300)
        }
        .frame(maxWidth: .infinity)
        .padding(16)
        .cardBackground(border: highlight ? Theme.gold : Theme.cardBorder)
    }
}

#Preview {
    HomeView(openLog: {})
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
