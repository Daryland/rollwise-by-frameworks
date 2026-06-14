//
//  CardStyle.swift
//  MatIQ
//
//  Shared card background + label styling helpers.
//

import SwiftUI

struct CardBackground: ViewModifier {
    var border: Color = Theme.cardBorder
    var radius: CGFloat = 14
    func body(content: Content) -> some View {
        content
            .background(Theme.card)
            .clipShape(.rect(cornerRadius: radius))
            .overlay(RoundedRectangle(cornerRadius: radius).stroke(border, lineWidth: 1))
    }
}

extension View {
    func cardBackground(border: Color = Theme.cardBorder, radius: CGFloat = 14) -> some View {
        modifier(CardBackground(border: border, radius: radius))
    }
}

/// Uppercase section label used throughout forms.
struct FieldLabel: View {
    let text: String
    var body: some View {
        Text(text.uppercased())
            .font(.system(size: 12, weight: .semibold))
            .tracking(0.8)
            .foregroundStyle(Theme.gray300)
    }
}
