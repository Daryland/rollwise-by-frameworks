//
//  UserProfile.swift
//  MatIQ
//
//  The local athlete profile.
//

import Foundation

nonisolated struct UserProfile: Codable, Hashable {
    var id: String
    var username: String
    var email: String
    var belt: BeltLevel
    var stripes: Int
    var gym: String
    var bio: String
    var profilePhoto: String
    var isPublic: Bool
    var onboardingComplete: Bool
    var createdAt: String
    var notificationsEnabled: Bool

    static let empty = UserProfile(
        id: "",
        username: "",
        email: "",
        belt: .white,
        stripes: 0,
        gym: "",
        bio: "",
        profilePhoto: "",
        isPublic: true,
        onboardingComplete: false,
        createdAt: "",
        notificationsEnabled: false
    )
}
