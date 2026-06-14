//
//  Friend.swift
//  MatIQ
//
//  Social accountability models: friends, requests, challenges.
//

import Foundation

nonisolated struct Friend: Codable, Identifiable, Hashable {
    var id: String
    var username: String
    var belt: BeltLevel
    var stripes: Int
    var streak: Int
    var totalSessions: Int
    var totalTechniques: Int
    var matTimeMinutes: Int
    var lastActive: String
    var profilePhoto: String
}

nonisolated enum FriendRequestStatus: String, Codable {
    case pending, accepted, declined
}

nonisolated struct FriendRequest: Codable, Identifiable, Hashable {
    var id: String
    var fromUserId: String
    var fromUsername: String
    var fromBelt: BeltLevel
    var toUserId: String
    var toUsername: String
    var status: FriendRequestStatus
    var createdAt: String
}

nonisolated enum ChallengeType: String, Codable {
    case streak, sessions, techniques, mattime

    var label: String {
        switch self {
        case .streak: return "Streak"
        case .sessions: return "Sessions"
        case .techniques: return "Techniques"
        case .mattime: return "Mat Time"
        }
    }
}

nonisolated enum ChallengeStatus: String, Codable {
    case active, completed, declined
}

nonisolated struct Challenge: Codable, Identifiable, Hashable {
    var id: String
    var challengerId: String
    var challengerName: String
    var challengedId: String
    var challengedName: String
    var type: ChallengeType
    var duration: Int
    var startDate: String
    var endDate: String
    var challengerProgress: Int
    var challengedProgress: Int
    var winnerId: String?
    var status: ChallengeStatus
}
