//
//  Helpers.swift
//  MatIQ
//
//  Formatting and date utilities mirroring the JS helpers.
//

import Foundation

nonisolated enum Helpers {
    static func generateId() -> String {
        UUID().uuidString
    }

    /// "YYYY-MM-DD" for today in the user's calendar.
    static func today() -> String {
        isoDayFormatter.string(from: Date())
    }

    static func dateString(from date: Date) -> String {
        isoDayFormatter.string(from: date)
    }

    static func date(from string: String) -> Date? {
        isoDayFormatter.date(from: string)
    }

    /// "Mon, Jan 5"
    static func formatDate(_ dayString: String) -> String {
        guard let date = isoDayFormatter.date(from: String(dayString.prefix(10))) else {
            return dayString
        }
        return shortFormatter.string(from: date)
    }

    /// "Monday, January 5, 2026"
    static func formatDateFull(_ dayString: String) -> String {
        guard let date = isoDayFormatter.date(from: String(dayString.prefix(10))) else {
            return dayString
        }
        return fullFormatter.string(from: date)
    }

    static func formatMinutes(_ minutes: Int) -> String {
        let hours = minutes / 60
        let mins = minutes % 60
        if hours == 0 { return "\(mins)m" }
        if mins == 0 { return "\(hours)h" }
        return "\(hours)h \(mins)m"
    }

    static func daysBetween(_ a: String, _ b: String) -> Int {
        guard let d1 = isoDayFormatter.date(from: a),
              let d2 = isoDayFormatter.date(from: b) else { return 999 }
        let diff = abs(d2.timeIntervalSince1970 - d1.timeIntervalSince1970)
        return Int(floor(diff / 86400))
    }

    /// Consecutive-day streak of published sessions ending today or yesterday.
    static func calculateStreak(_ sessions: [Session]) -> Int {
        let published = sessions
            .filter { !$0.isDraft }
            .map { String($0.date.prefix(10)) }
        guard !published.isEmpty else { return 0 }

        let unique = Array(Set(published)).sorted(by: >)
        let todayStr = today()
        let yesterdayStr = dateString(from: Date().addingTimeInterval(-86400))

        guard unique[0] == todayStr || unique[0] == yesterdayStr else { return 0 }

        var streak = 1
        var i = 0
        while i < unique.count - 1 {
            if daysBetween(unique[i], unique[i + 1]) == 1 {
                streak += 1
            } else {
                break
            }
            i += 1
        }
        return streak
    }

    nonisolated(unsafe) private static let isoDayFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()

    nonisolated(unsafe) private static let shortFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US")
        f.dateFormat = "EEE, MMM d"
        return f
    }()

    nonisolated(unsafe) private static let fullFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US")
        f.dateFormat = "EEEE, MMMM d, yyyy"
        return f
    }()
}
