//
//  MockData.swift
//  MatIQ
//
//  Seed data for the social layer (no backend in this MVP).
//

import Foundation

nonisolated enum MockData {
    static let friends: [Friend] = [
        Friend(id: "1", username: "jiu_johnny", belt: .blue, stripes: 3, streak: 12, totalSessions: 87, totalTechniques: 42, matTimeMinutes: 5220, lastActive: "2026-03-13", profilePhoto: ""),
        Friend(id: "2", username: "guard_queen", belt: .purple, stripes: 1, streak: 28, totalSessions: 203, totalTechniques: 95, matTimeMinutes: 12180, lastActive: "2026-03-12", profilePhoto: ""),
        Friend(id: "3", username: "heel_hook_hero", belt: .brown, stripes: 0, streak: 5, totalSessions: 312, totalTechniques: 128, matTimeMinutes: 18720, lastActive: "2026-03-11", profilePhoto: ""),
        Friend(id: "4", username: "white_belt_warrior", belt: .white, stripes: 2, streak: 3, totalSessions: 15, totalTechniques: 8, matTimeMinutes: 900, lastActive: "2026-03-10", profilePhoto: ""),
    ]

    static let requests: [FriendRequest] = [
        FriendRequest(id: "req1", fromUserId: "u5", fromUsername: "triangle_tom", fromBelt: .blue, toUserId: "me", toUsername: "me", status: .pending, createdAt: "2026-03-12T10:00:00Z"),
        FriendRequest(id: "req2", fromUserId: "u6", fromUsername: "kimura_king", fromBelt: .purple, toUserId: "me", toUsername: "me", status: .pending, createdAt: "2026-03-11T14:30:00Z"),
    ]

    static let challenges: [Challenge] = [
        Challenge(id: "ch1", challengerId: "me", challengerName: "You", challengedId: "1", challengedName: "jiu_johnny", type: .streak, duration: 7, startDate: "2026-03-10", endDate: "2026-03-17", challengerProgress: 4, challengedProgress: 3, winnerId: nil, status: .active),
        Challenge(id: "ch2", challengerId: "2", challengerName: "guard_queen", challengedId: "me", challengedName: "You", type: .sessions, duration: 14, startDate: "2026-03-01", endDate: "2026-03-15", challengerProgress: 8, challengedProgress: 6, winnerId: nil, status: .active),
    ]
}
