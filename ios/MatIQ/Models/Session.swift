//
//  Session.swift
//  MatIQ
//
//  Training session log model.
//

import Foundation

nonisolated struct SparringRound: Codable, Identifiable, Hashable {
    var id: String
    var result: SparringResult
    var technique: String?
    var partner: String?

    init(id: String = Helpers.generateId(), result: SparringResult, technique: String? = nil, partner: String? = nil) {
        self.id = id
        self.result = result
        self.technique = technique
        self.partner = partner
    }
}

nonisolated struct Session: Codable, Identifiable, Hashable {
    var id: String
    var date: String
    var type: SessionType
    var duration: Int
    var mood: Int
    var notes: String
    var techniques: [String]
    var positions: [Position]
    var sparringRounds: [SparringRound]
    var partners: [String]
    var instructor: String
    var isDraft: Bool
    var createdAt: String

    init(
        id: String = Helpers.generateId(),
        date: String,
        type: SessionType,
        duration: Int,
        mood: Int,
        notes: String,
        techniques: [String],
        positions: [Position],
        sparringRounds: [SparringRound],
        partners: [String],
        instructor: String,
        isDraft: Bool,
        createdAt: String = ISO8601DateFormatter().string(from: Date())
    ) {
        self.id = id
        self.date = date
        self.type = type
        self.duration = duration
        self.mood = mood
        self.notes = notes
        self.techniques = techniques
        self.positions = positions
        self.sparringRounds = sparringRounds
        self.partners = partners
        self.instructor = instructor
        self.isDraft = isDraft
        self.createdAt = createdAt
    }
}
