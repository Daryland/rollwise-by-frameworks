//
//  Theme.swift
//  MatIQ
//
//  Brand colors and design tokens.
//

import SwiftUI

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3:
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

/// Central palette mirroring the brand identity: deep navy + electric gold.
enum Theme {
    static let navy = Color(hex: "#0D1B2A")
    static let navyLight = Color(hex: "#1B2D45")
    static let navyMid = Color(hex: "#152238")
    static let gold = Color(hex: "#F4C430")
    static let goldDark = Color(hex: "#D4A820")
    static let goldLight = Color(hex: "#F7D560")
    static let offWhite = Color(hex: "#F5F5F0")
    static let white = Color.white
    static let gray100 = Color(hex: "#E8E8E3")
    static let gray200 = Color(hex: "#D0D0CB")
    static let gray300 = Color(hex: "#A0A09B")
    static let gray400 = Color(hex: "#707070")
    static let gray500 = Color(hex: "#505050")
    static let gray600 = Color(hex: "#383838")
    static let gray700 = Color(hex: "#2A2A2A")
    static let card = Color(hex: "#152238")
    static let cardBorder = Color(hex: "#1E3050")
    static let success = Color(hex: "#34C759")
    static let error = Color(hex: "#FF3B30")
    static let warning = Color(hex: "#FF9500")
    static let info = Color(hex: "#5AC8FA")

    static func beltColor(_ belt: BeltLevel) -> Color {
        switch belt {
        case .white: return Color(hex: "#F5F5F0")
        case .blue: return Color(hex: "#2E86DE")
        case .purple: return Color(hex: "#8E44AD")
        case .brown: return Color(hex: "#8B4513")
        case .black: return Color(hex: "#1A1A1A")
        }
    }

    // Tinted result backgrounds used across detail/summary cards.
    static let winBg = Color(hex: "#1a3a2a")
    static let lossBg = Color(hex: "#3a1a1a")
    static let drawBg = Color(hex: "#2a2a1a")
    static let infoBg = Color(hex: "#1a2a3a")
}
