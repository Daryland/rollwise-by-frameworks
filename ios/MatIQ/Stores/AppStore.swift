//
//  AppStore.swift
//  MatIQ
//
//  Central observable store: user profile, sessions, techniques, reviews.
//  Persists to UserDefaults as JSON.
//

import SwiftUI
import Observation

@MainActor
@Observable
final class AppStore {
    // MARK: - Persisted state
    var user: UserProfile = .empty
    var sessions: [Session] = []
    var techniques: [Technique] = []
    var reviewSessions: [ReviewSession] = []

    // Keys
    private let userKey = "matiq_user"
    private let sessionsKey = "matiq_sessions"
    private let techniquesKey = "matiq_techniques"
    private let reviewsKey = "matiq_reviews"

    private let defaults = UserDefaults.standard

    init() {
        load()
    }

    // MARK: - Loading / persistence
    private func load() {
        if let u: UserProfile = decode(userKey) { user = u }
        if let s: [Session] = decode(sessionsKey) { sessions = s }
        if let t: [Technique] = decode(techniquesKey) { techniques = t }
        if let r: [ReviewSession] = decode(reviewsKey) { reviewSessions = r }
    }

    private func decode<T: Decodable>(_ key: String) -> T? {
        guard let data = defaults.data(forKey: key) else { return nil }
        return try? JSONDecoder().decode(T.self, from: data)
    }

    private func persist<T: Encodable>(_ value: T, _ key: String) {
        if let data = try? JSONEncoder().encode(value) {
            defaults.set(data, forKey: key)
        }
    }

    private func saveUser() { persist(user, userKey) }
    private func saveSessions() { persist(sessions, sessionsKey) }
    private func saveTechniques() { persist(techniques, techniquesKey) }
    private func saveReviews() { persist(reviewSessions, reviewsKey) }

    // MARK: - User
    func completeOnboarding(username: String, belt: BeltLevel, stripes: Int, gym: String) {
        user.username = username
        user.belt = belt
        user.stripes = stripes
        user.gym = gym
        user.id = String(Int(Date().timeIntervalSince1970))
        user.onboardingComplete = true
        user.createdAt = ISO8601DateFormatter().string(from: Date())
        saveUser()
    }

    func updateUser(_ mutate: (inout UserProfile) -> Void) {
        mutate(&user)
        saveUser()
    }

    func resetUser() {
        user = .empty
        sessions = []
        techniques = []
        reviewSessions = []
        defaults.removeObject(forKey: userKey)
        defaults.removeObject(forKey: sessionsKey)
        defaults.removeObject(forKey: techniquesKey)
        defaults.removeObject(forKey: reviewsKey)
    }

    // MARK: - Sessions
    var publishedSessions: [Session] {
        sessions.filter { !$0.isDraft }
    }

    var streak: Int { Helpers.calculateStreak(sessions) }

    var totalMatTime: Int {
        publishedSessions.reduce(0) { $0 + $1.duration }
    }

    var recentSessions: [Session] {
        Array(publishedSessions.prefix(3))
    }

    @discardableResult
    func addSession(_ session: Session) -> Session {
        sessions.insert(session, at: 0)
        saveSessions()
        // auto-create techniques from tags
        for techName in session.techniques {
            addTechnique(name: techName, position: session.positions.first ?? .guard_, type: .other, sessionId: session.id)
        }
        return session
    }

    func deleteSession(_ id: String) {
        sessions.removeAll { $0.id == id }
        saveSessions()
    }

    func session(id: String) -> Session? {
        sessions.first { $0.id == id }
    }

    // MARK: - Techniques
    @discardableResult
    func addTechnique(name: String, position: Position, type: TechniqueType, sessionId: String? = nil) -> Technique {
        let nowISO = ISO8601DateFormatter().string(from: Date())
        if let idx = techniques.firstIndex(where: { $0.name.lowercased() == name.lowercased() }) {
            techniques[idx].timesLogged += 1
            techniques[idx].lastLogged = nowISO
            if let sessionId { techniques[idx].linkedSessionIds.append(sessionId) }
            saveTechniques()
            return techniques[idx]
        }
        let tech = Technique(
            name: name,
            position: position,
            type: type,
            firstLogged: nowISO,
            lastLogged: nowISO,
            linkedSessionIds: sessionId.map { [$0] } ?? []
        )
        techniques.insert(tech, at: 0)
        saveTechniques()
        return tech
    }

    func updateTechnique(id: String, notes: String? = nil, videoUrl: String? = nil) {
        guard let idx = techniques.firstIndex(where: { $0.id == id }) else { return }
        if let notes { techniques[idx].notes = notes }
        if let videoUrl { techniques[idx].videoUrl = videoUrl }
        saveTechniques()
    }

    func technique(id: String) -> Technique? {
        techniques.first { $0.id == id }
    }

    // MARK: - Review (interleaving)
    func reviewTechniques(count: Int = 5) -> [Technique] {
        guard !techniques.isEmpty else { return [] }
        let sorted = techniques.sorted { a, b in
            if a.recallScore != b.recallScore { return a.recallScore < b.recallScore }
            if a.lastReviewed.isEmpty { return true }
            if b.lastReviewed.isEmpty { return false }
            return a.lastReviewed < b.lastReviewed
        }

        var positions = Set<Position>()
        var selected: [Technique] = []
        for tech in sorted {
            if selected.count >= count { break }
            if !positions.contains(tech.position) || selected.count >= sorted.count - 1 {
                selected.append(tech)
                positions.insert(tech.position)
            }
        }
        if selected.count < count {
            for tech in sorted {
                if selected.count >= count { break }
                if !selected.contains(where: { $0.id == tech.id }) {
                    selected.append(tech)
                }
            }
        }
        return Array(selected.prefix(count))
    }

    func recordReview(scores: [String: RecallRating]) {
        let nowISO = ISO8601DateFormatter().string(from: Date())
        for (id, rating) in scores {
            guard let idx = techniques.firstIndex(where: { $0.id == id }) else { continue }
            var score = techniques[idx].recallScore
            switch rating {
            case .easy: score = min(100, score + 15)
            case .medium: score = min(100, score + 5)
            case .hard: score = max(0, score - 10)
            }
            techniques[idx].recallScore = score
            techniques[idx].lastReviewed = nowISO
        }
        saveTechniques()

        let review = ReviewSession(date: nowISO, techniquesReviewed: Array(scores.keys), scores: scores)
        reviewSessions.insert(review, at: 0)
        saveReviews()
    }

    // MARK: - Badges
    func badges() -> [Badge] {
        let submissionWins = publishedSessions.reduce(0) { acc, s in
            acc + s.sparringRounds.filter { $0.result == .win }.count
        }
        let competitionSessions = publishedSessions.filter { $0.type == .competition }.count

        return BadgeCatalog.all.map { def in
            var b = def
            switch def.id {
            case "first_roll": b.earned = publishedSessions.count >= 1
            case "week_warrior": b.earned = streak >= 7
            case "monthly_grind": b.earned = streak >= 30
            case "technique_collector": b.earned = techniques.count >= 25
            case "the_professor": b.earned = techniques.count >= 100
            case "mat_rat": b.earned = publishedSessions.count >= 50
            case "submission_artist": b.earned = submissionWins >= 10
            case "competition_ready": b.earned = competitionSessions >= 1
            case "black_belt_mind": b.earned = reviewSessions.count >= 30
            default: b.earned = false
            }
            return b
        }
    }
}
