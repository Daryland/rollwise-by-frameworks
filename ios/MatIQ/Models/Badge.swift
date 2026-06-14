//
//  Badge.swift
//  MatIQ
//
//  Achievement badge definitions + earned evaluation.
//

import Foundation

nonisolated struct Badge: Identifiable, Hashable {
    let id: String
    let name: String
    let description: String
    /// SF Symbol name.
    let icon: String
    let requirement: String
    var earned: Bool = false
}

nonisolated enum BadgeCatalog {
    static let all: [Badge] = [
        Badge(id: "first_roll", name: "First Roll", description: "Log your first session", icon: "figure.martial.arts", requirement: "Log 1 session"),
        Badge(id: "week_warrior", name: "Week Warrior", description: "7-day training streak", icon: "flame.fill", requirement: "7-day streak"),
        Badge(id: "monthly_grind", name: "Monthly Grind", description: "30-day training streak", icon: "trophy.fill", requirement: "30-day streak"),
        Badge(id: "technique_collector", name: "Technique Collector", description: "Log 25 unique techniques", icon: "books.vertical.fill", requirement: "25 techniques"),
        Badge(id: "the_professor", name: "The Professor", description: "Log 100 unique techniques", icon: "graduationcap.fill", requirement: "100 techniques"),
        Badge(id: "mat_rat", name: "Mat Rat", description: "Log 50 sessions", icon: "target", requirement: "50 sessions"),
        Badge(id: "submission_artist", name: "Submission Artist", description: "10 submission wins logged", icon: "scope", requirement: "10 submissions"),
        Badge(id: "challenge_champion", name: "Challenge Champion", description: "Win 3 friend challenges", icon: "medal.fill", requirement: "3 challenge wins"),
        Badge(id: "competition_ready", name: "Competition Ready", description: "Log a competition session", icon: "shield.fill", requirement: "1 competition session"),
        Badge(id: "black_belt_mind", name: "Black Belt Mind", description: "Complete 30 review sessions", icon: "brain.head.profile", requirement: "30 reviews"),
    ]
}
