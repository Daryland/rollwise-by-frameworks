//
//  Enums.swift
//  MatIQ
//
//  Core domain enums shared across models and views.
//

import Foundation

nonisolated enum BeltLevel: String, Codable, CaseIterable, Identifiable {
    case white, blue, purple, brown, black
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

nonisolated enum SessionType: String, Codable, CaseIterable, Identifiable {
    case gi, nogi, openmat, competition, seminar, solodrill
    var id: String { rawValue }

    var label: String {
        switch self {
        case .gi: return "Gi"
        case .nogi: return "No-Gi"
        case .openmat: return "Open Mat"
        case .competition: return "Competition"
        case .seminar: return "Seminar"
        case .solodrill: return "Solo Drill"
        }
    }

    var icon: String {
        switch self {
        case .gi: return "tshirt"
        case .nogi: return "bolt.fill"
        case .openmat: return "person.2.fill"
        case .competition: return "trophy.fill"
        case .seminar: return "graduationcap.fill"
        case .solodrill: return "repeat"
        }
    }
}

nonisolated enum Position: String, Codable, CaseIterable, Identifiable {
    case guard_ = "guard"
    case closedguard
    case openguard
    case halfguard
    case mount
    case back
    case sidecontrol
    case turtle
    case standing

    var id: String { rawValue }

    var label: String {
        switch self {
        case .guard_: return "Guard"
        case .closedguard: return "Closed Guard"
        case .openguard: return "Open Guard"
        case .halfguard: return "Half Guard"
        case .mount: return "Mount"
        case .back: return "Back"
        case .sidecontrol: return "Side Control"
        case .turtle: return "Turtle"
        case .standing: return "Standing"
        }
    }

    static func label(for raw: String) -> String {
        Position(rawValue: raw)?.label ?? raw
    }
}

nonisolated enum TechniqueType: String, Codable, CaseIterable, Identifiable {
    case submission, sweep, pass, escape, takedown, other
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

nonisolated enum RecallRating: String, Codable {
    case easy, medium, hard
}

nonisolated enum SparringResult: String, Codable, CaseIterable {
    case win, loss, draw
    var label: String { rawValue.capitalized }
}

/// Energy / mood emoji scale (1...5).
nonisolated let moodEmojis = ["😴", "😐", "🙂", "😊", "🔥"]

nonisolated func moodEmoji(_ value: Int) -> String {
    let idx = value - 1
    guard idx >= 0 && idx < moodEmojis.count else { return "🙂" }
    return moodEmojis[idx]
}

nonisolated let beltMatTimeGoals: [BeltLevel: Int] = [
    .white: 6000,
    .blue: 12000,
    .purple: 18000,
    .brown: 24000,
    .black: 36000,
]
