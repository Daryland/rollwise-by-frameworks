//
//  FriendsView.swift
//  MatIQ
//
//  Social accountability: friends list, leaderboards, requests, challenges.
//

import SwiftUI

private enum LeaderboardType: String, CaseIterable, Identifiable {
    case streak, sessions, techniques, mattime
    var id: String { rawValue }
    var label: String {
        switch self {
        case .streak: return "Streak"
        case .sessions: return "Sessions"
        case .techniques: return "Techniques"
        case .mattime: return "Mat Time"
        }
    }
    var icon: String {
        switch self {
        case .streak: return "flame.fill"
        case .sessions: return "calendar"
        case .techniques: return "brain.head.profile"
        case .mattime: return "clock"
        }
    }
}

private enum FriendsTab: String, CaseIterable, Identifiable {
    case friends, requests, challenges
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

struct FriendsView: View {
    @State private var search = ""
    @State private var activeBoard: LeaderboardType = .streak
    @State private var activeTab: FriendsTab = .friends
    @State private var requests = MockData.requests
    @State private var challenges = MockData.challenges
    @State private var addFriendInput = ""
    @State private var showAddFriend = false
    @State private var alertMessage: AlertMessage?
    @State private var challengeTarget: Friend?

    private let friends = MockData.friends

    private var pendingRequests: [FriendRequest] { requests.filter { $0.status == .pending } }
    private var activeChallenges: [Challenge] { challenges.filter { $0.status == .active } }

    private var filteredFriends: [Friend] {
        search.isEmpty ? friends : friends.filter { $0.username.localizedCaseInsensitiveContains(search) }
    }

    private var leaderboard: [Friend] {
        friends.sorted { a, b in
            switch activeBoard {
            case .streak: return a.streak > b.streak
            case .sessions: return a.totalSessions > b.totalSessions
            case .techniques: return a.totalTechniques > b.totalTechniques
            case .mattime: return a.matTimeMinutes > b.matTimeMinutes
            }
        }
    }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            VStack(spacing: 0) {
                header
                if showAddFriend { addFriendSection }
                tabRow
                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 0) {
                        switch activeTab {
                        case .friends: friendsTab
                        case .requests: requestsTab
                        case .challenges: challengesTab
                        }
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 12)
                    .padding(.bottom, 100)
                }
            }
        }
        .alert(item: $alertMessage) { msg in
            Alert(title: Text(msg.title), message: Text(msg.body), dismissButton: .default(Text("OK")))
        }
        .confirmationDialog("Challenge", isPresented: Binding(get: { challengeTarget != nil }, set: { if !$0 { challengeTarget = nil } }), titleVisibility: .visible, presenting: challengeTarget) { friend in
            Button("7-Day Streak Race") { startChallenge(friend, type: .streak, days: 7) }
            Button("14-Day Session Race") { startChallenge(friend, type: .sessions, days: 14) }
            Button("Cancel", role: .cancel) {}
        } message: { friend in
            Text("Challenge \(friend.username)")
        }
    }

    // MARK: - Header
    private var header: some View {
        HStack {
            Text("Friends")
                .font(.system(size: 28, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            Spacer()
            Button { withAnimation { showAddFriend.toggle() } } label: {
                Image(systemName: "person.badge.plus")
                    .foregroundStyle(Theme.gold)
                    .frame(width: 44, height: 44)
                    .background(Theme.card)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(Theme.gold, lineWidth: 1))
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 20)
        .padding(.top, 12)
        .padding(.bottom, 8)
    }

    private var addFriendSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            FieldLabel(text: "Add a training partner")
            HStack(spacing: 10) {
                TextField("", text: $addFriendInput, prompt: Text("Enter username...").foregroundStyle(Theme.gray400))
                    .foregroundStyle(Theme.offWhite)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .padding(.horizontal, 14).padding(.vertical, 12)
                    .cardBackground(radius: 12)
                    .onSubmit(sendRequest)
                Button(action: sendRequest) {
                    HStack(spacing: 6) {
                        Image(systemName: "person.badge.plus")
                        Text("Send").font(.system(size: 14, weight: .bold))
                    }
                    .foregroundStyle(Theme.navy)
                    .padding(.horizontal, 18).padding(.vertical, 12)
                    .background(Theme.gold).clipShape(.rect(cornerRadius: 12))
                    .opacity(addFriendInput.trimmingCharacters(in: .whitespaces).isEmpty ? 0.4 : 1)
                }
                .buttonStyle(.plain)
                .disabled(addFriendInput.trimmingCharacters(in: .whitespaces).isEmpty)
            }
        }
        .padding(.horizontal, 20)
        .padding(.bottom, 12)
    }

    private var tabRow: some View {
        HStack(spacing: 4) {
            ForEach(FriendsTab.allCases) { tab in
                let badge = tab == .requests ? pendingRequests.count : (tab == .challenges ? activeChallenges.count : 0)
                Button { activeTab = tab } label: {
                    HStack(spacing: 6) {
                        Text(tab.label)
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(activeTab == tab ? Theme.gold : Theme.gray400)
                        if badge > 0 {
                            Text("\(badge)")
                                .font(.system(size: 11, weight: .bold))
                                .foregroundStyle(Theme.white)
                                .frame(width: 20, height: 20)
                                .background(Theme.error)
                                .clipShape(Circle())
                        }
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 10)
                    .background(activeTab == tab ? Theme.navyLight : Theme.card)
                    .clipShape(.rect(cornerRadius: 10))
                    .overlay(RoundedRectangle(cornerRadius: 10).stroke(activeTab == tab ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 20)
        .padding(.bottom, 4)
    }

    // MARK: - Friends tab
    private var friendsTab: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 10) {
                Image(systemName: "magnifyingglass").foregroundStyle(Theme.gray400)
                TextField("", text: $search, prompt: Text("Search by username...").foregroundStyle(Theme.gray400))
                    .foregroundStyle(Theme.offWhite)
            }
            .padding(.horizontal, 14).padding(.vertical, 12)
            .cardBackground(radius: 12)
            .padding(.bottom, 16)

            // Leaderboards
            HStack(spacing: 8) {
                Image(systemName: "trophy.fill").foregroundStyle(Theme.gold)
                Text("Leaderboards").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
            }
            .padding(.bottom, 12)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(LeaderboardType.allCases) { board in
                        Button { activeBoard = board } label: {
                            HStack(spacing: 6) {
                                Image(systemName: board.icon).font(.system(size: 14)).foregroundStyle(Theme.gold)
                                Text(board.label)
                                    .font(.system(size: 13, weight: .semibold))
                                    .foregroundStyle(activeBoard == board ? Theme.gold : Theme.gray400)
                            }
                            .padding(.horizontal, 14).padding(.vertical, 8)
                            .background(activeBoard == board ? Theme.navyLight : Theme.card)
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(activeBoard == board ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .padding(.bottom, 16)

            VStack(spacing: 8) {
                ForEach(Array(leaderboard.enumerated()), id: \.element.id) { index, friend in
                    leaderRow(index: index, friend: friend)
                }
            }
            .padding(.bottom, 28)

            Text("All Friends").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite).padding(.bottom, 10)
            VStack(spacing: 10) {
                ForEach(filteredFriends) { friend in
                    Button { challengeTarget = friend } label: { friendCard(friend) }
                        .buttonStyle(.plain)
                }
            }
        }
    }

    private func leaderRow(index: Int, friend: Friend) -> some View {
        let rankColor: Color = index == 0 ? Theme.gold : (index == 1 ? Theme.gray200 : (index == 2 ? Color(hex: "#CD7F32") : Theme.gray400))
        return HStack {
            Text("\(index + 1)")
                .font(.system(size: 16, weight: .heavy))
                .foregroundStyle(rankColor)
                .frame(width: 28)
            InitialAvatar(username: friend.username, belt: friend.belt, size: 40).padding(.leading, 8)
            VStack(alignment: .leading, spacing: 4) {
                Text(friend.username).font(.system(size: 15, weight: .semibold)).foregroundStyle(Theme.offWhite)
                HStack(spacing: 6) {
                    Circle().fill(Theme.beltColor(friend.belt)).frame(width: 8, height: 8)
                    Text("\(friend.belt.rawValue) belt · \(friend.stripes) stripes").font(.system(size: 12)).foregroundStyle(Theme.gray400)
                }
            }
            .padding(.leading, 12)
            Spacer()
            Text(leaderboardValue(friend))
                .font(.system(size: 16, weight: .heavy))
                .foregroundStyle(Theme.gold)
        }
        .padding(14)
        .cardBackground(radius: 12)
    }

    private func leaderboardValue(_ friend: Friend) -> String {
        switch activeBoard {
        case .streak: return "\(friend.streak) days"
        case .sessions: return "\(friend.totalSessions)"
        case .techniques: return "\(friend.totalTechniques)"
        case .mattime: return Helpers.formatMinutes(friend.matTimeMinutes)
        }
    }

    private func friendCard(_ friend: Friend) -> some View {
        HStack {
            InitialAvatar(username: friend.username, belt: friend.belt, size: 44)
            VStack(alignment: .leading, spacing: 4) {
                Text(friend.username).font(.system(size: 15, weight: .semibold)).foregroundStyle(Theme.offWhite)
                Text("\(friend.belt.rawValue) belt · \(friend.stripes) stripes").font(.system(size: 13)).foregroundStyle(Theme.gray400)
            }
            .padding(.leading, 12)
            Spacer()
            VStack(alignment: .trailing, spacing: 6) {
                HStack(spacing: 4) {
                    Image(systemName: "flame.fill").font(.system(size: 14)).foregroundStyle(Theme.gold)
                    Text("\(friend.streak)").font(.system(size: 14, weight: .bold)).foregroundStyle(Theme.offWhite)
                }
                HStack(spacing: 4) {
                    Image(systemName: "figure.martial.arts").font(.system(size: 12)).foregroundStyle(Theme.gray400)
                    Text("Challenge").font(.system(size: 11)).foregroundStyle(Theme.gray400)
                }
            }
        }
        .padding(14)
        .cardBackground(radius: 12)
    }

    // MARK: - Requests tab
    private var requestsTab: some View {
        VStack(alignment: .leading, spacing: 0) {
            if pendingRequests.isEmpty {
                emptyState(icon: "bell", title: "No pending requests", text: "When someone sends you a friend request, it will appear here.")
            } else {
                Text("Pending Requests").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite).padding(.bottom, 10)
                ForEach(pendingRequests) { req in
                    HStack {
                        InitialAvatar(username: req.fromUsername, belt: req.fromBelt, size: 48)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(req.fromUsername).font(.system(size: 16, weight: .semibold)).foregroundStyle(Theme.offWhite)
                            Text("\(req.fromBelt.rawValue) belt").font(.system(size: 13)).foregroundStyle(Theme.gray400)
                        }
                        .padding(.leading, 12)
                        Spacer()
                        HStack(spacing: 8) {
                            Button { respond(req.id, .accepted) } label: {
                                Image(systemName: "checkmark").font(.system(size: 16, weight: .bold)).foregroundStyle(Theme.navy)
                                    .frame(width: 40, height: 40).background(Theme.gold).clipShape(Circle())
                            }.buttonStyle(.plain)
                            Button { respond(req.id, .declined) } label: {
                                Image(systemName: "xmark").font(.system(size: 16, weight: .bold)).foregroundStyle(Theme.error)
                                    .frame(width: 40, height: 40).background(Theme.navyLight).clipShape(Circle())
                                    .overlay(Circle().stroke(Theme.cardBorder, lineWidth: 1))
                            }.buttonStyle(.plain)
                        }
                    }
                    .padding(14)
                    .background(Theme.card)
                    .clipShape(.rect(cornerRadius: 14))
                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(Theme.gold, lineWidth: 1))
                    .padding(.bottom, 10)
                }
            }

            let past = requests.filter { $0.status != .pending }
            if !past.isEmpty {
                Text("Past Requests").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
                    .padding(.top, 14).padding(.bottom, 10)
                ForEach(past) { req in
                    HStack {
                        InitialAvatar(username: req.fromUsername, belt: req.fromBelt, size: 40)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(req.fromUsername).font(.system(size: 16, weight: .semibold)).foregroundStyle(Theme.offWhite)
                            Text("\(req.fromBelt.rawValue) belt").font(.system(size: 13)).foregroundStyle(Theme.gray400)
                        }
                        .padding(.leading, 12)
                        Spacer()
                        let accepted = req.status == .accepted
                        Text(accepted ? "Accepted" : "Declined")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundStyle(accepted ? Theme.success : Theme.error)
                            .padding(.horizontal, 12).padding(.vertical, 6)
                            .background(accepted ? Theme.winBg : Theme.lossBg)
                            .clipShape(.rect(cornerRadius: 12))
                    }
                    .padding(12)
                    .cardBackground(radius: 12)
                    .opacity(0.7)
                    .padding(.bottom, 8)
                }
            }
        }
    }

    // MARK: - Challenges tab
    private var challengesTab: some View {
        VStack(alignment: .leading, spacing: 0) {
            if activeChallenges.isEmpty {
                emptyState(icon: "figure.martial.arts", title: "No active challenges", text: "Challenge a friend from the Friends tab to get started!")
            } else {
                Text("Active Challenges").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite).padding(.bottom, 10)
                ForEach(activeChallenges) { ch in challengeCard(ch) }
            }
        }
    }

    private func challengeCard(_ ch: Challenge) -> some View {
        let isChallenger = ch.challengerId == "me"
        let myProgress = isChallenger ? ch.challengerProgress : ch.challengedProgress
        let theirProgress = isChallenger ? ch.challengedProgress : ch.challengerProgress
        let opponent = isChallenger ? ch.challengedName : ch.challengerName
        let maxP = max(myProgress, theirProgress, 1)
        return VStack(alignment: .leading, spacing: 14) {
            HStack {
                HStack(spacing: 6) {
                    Image(systemName: "figure.martial.arts").font(.system(size: 13)).foregroundStyle(Theme.gold)
                    Text("\(ch.type.label) · \(ch.duration) days").font(.system(size: 12, weight: .semibold)).foregroundStyle(Theme.gold)
                }
                .padding(.horizontal, 10).padding(.vertical, 5)
                .background(Theme.navyLight).clipShape(.rect(cornerRadius: 8))
                Spacer()
                Text("Ends \(ch.endDate)").font(.system(size: 11)).foregroundStyle(Theme.gray400)
            }
            VStack(spacing: 8) {
                progressRow(name: "You", score: myProgress, max: maxP, color: Theme.gold)
                progressRow(name: opponent, score: theirProgress, max: maxP, color: Theme.info)
            }
        }
        .padding(16)
        .cardBackground()
        .padding(.bottom, 12)
    }

    private func progressRow(name: String, score: Int, max: Int, color: Color) -> some View {
        HStack(spacing: 12) {
            Text(name).font(.system(size: 14, weight: .semibold)).foregroundStyle(Theme.offWhite).frame(width: 80, alignment: .leading)
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Theme.navyLight)
                    Capsule().fill(color).frame(width: Swift.max(geo.size.width * CGFloat(score) / CGFloat(max), 4))
                }
            }
            .frame(height: 8)
            Text("\(score)").font(.system(size: 16, weight: .heavy)).foregroundStyle(Theme.gold).frame(width: 30, alignment: .trailing)
        }
    }

    private func emptyState(icon: String, title: String, text: String) -> some View {
        VStack(spacing: 12) {
            Image(systemName: icon).font(.system(size: 48)).foregroundStyle(Theme.gray400)
            Text(title).font(.system(size: 20, weight: .bold)).foregroundStyle(Theme.offWhite)
            Text(text).font(.system(size: 14)).foregroundStyle(Theme.gray300).multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 60)
        .padding(.horizontal, 32)
    }

    // MARK: - Actions
    private func respond(_ id: String, _ status: FriendRequestStatus) {
        if status == .accepted { Haptics.success() } else { Haptics.medium() }
        if let idx = requests.firstIndex(where: { $0.id == id }) {
            requests[idx].status = status
        }
    }

    private func sendRequest() {
        let trimmed = addFriendInput.trimmingCharacters(in: .whitespaces)
        guard !trimmed.isEmpty else { return }
        Haptics.success()
        alertMessage = AlertMessage(title: "Request Sent", body: "Friend request sent to \"\(trimmed)\"")
        addFriendInput = ""
        showAddFriend = false
    }

    private func startChallenge(_ friend: Friend, type: ChallengeType, days: Int) {
        Haptics.success()
        let start = Helpers.today()
        let end = Helpers.dateString(from: Date().addingTimeInterval(Double(days) * 86400))
        let challenge = Challenge(
            id: Helpers.generateId(),
            challengerId: "me", challengerName: "You",
            challengedId: friend.id, challengedName: friend.username,
            type: type, duration: days, startDate: start, endDate: end,
            challengerProgress: 0, challengedProgress: 0, winnerId: nil, status: .active
        )
        challenges.insert(challenge, at: 0)
        alertMessage = AlertMessage(title: "Challenge Sent!", body: "You challenged \(friend.username) to a \(days)-day \(type.label.lowercased()) race!")
    }
}

struct AlertMessage: Identifiable {
    let id = UUID()
    let title: String
    let body: String
}

#Preview {
    FriendsView()
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
