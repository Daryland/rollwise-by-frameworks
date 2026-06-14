//
//  Technique.swift
//  MatIQ
//
//  Personal technique library model + review session record.
//

import Foundation

nonisolated struct Technique: Codable, Identifiable, Hashable {
    var id: String
    var name: String
    var position: Position
    var type: TechniqueType
    var notes: String
    var videoUrl: String
    var timesLogged: Int
    var firstLogged: String
    var lastLogged: String
    var linkedSessionIds: [String]
    var recallScore: Int
    var lastReviewed: String

    init(
        id: String = Helpers.generateId(),
        name: String,
        position: Position,
        type: TechniqueType,
        notes: String = "",
        videoUrl: String = "",
        timesLogged: Int = 1,
        firstLogged: String,
        lastLogged: String,
        linkedSessionIds: [String] = [],
        recallScore: Int = 50,
        lastReviewed: String = ""
    ) {
        self.id = id
        self.name = name
        self.position = position
        self.type = type
        self.notes = notes
        self.videoUrl = videoUrl
        self.timesLogged = timesLogged
        self.firstLogged = firstLogged
        self.lastLogged = lastLogged
        self.linkedSessionIds = linkedSessionIds
        self.recallScore = recallScore
        self.lastReviewed = lastReviewed
    }
}

nonisolated struct ReviewSession: Codable, Identifiable, Hashable {
    var id: String
    var date: String
    var techniquesReviewed: [String]
    var scores: [String: RecallRating]

    init(
        id: String = Helpers.generateId(),
        date: String,
        techniquesReviewed: [String],
        scores: [String: RecallRating]
    ) {
        self.id = id
        self.date = date
        self.techniquesReviewed = techniquesReviewed
        self.scores = scores
    }
}
