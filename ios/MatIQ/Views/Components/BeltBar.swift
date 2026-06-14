//
//  BeltBar.swift
//  MatIQ
//
//  A belt graphic with stripe indicators.
//

import SwiftUI

struct BeltBar: View {
    let belt: BeltLevel
    let stripes: Int
    var width: CGFloat = 100
    var height: CGFloat = 12

    var body: some View {
        HStack(spacing: height * 0.25) {
            ForEach(0..<4, id: \.self) { i in
                RoundedRectangle(cornerRadius: 1)
                    .fill(i < stripes ? Theme.offWhite : Color.white.opacity(0.2))
                    .frame(width: max(3, height * 0.25), height: height * 0.66)
            }
        }
        .frame(width: width, height: height, alignment: .trailing)
        .padding(.trailing, height * 0.5)
        .background(Theme.beltColor(belt))
        .clipShape(.rect(cornerRadius: height * 0.5))
    }
}

/// Reusable avatar circle with belt color + initial.
struct InitialAvatar: View {
    let username: String
    let belt: BeltLevel
    var size: CGFloat = 40

    var body: some View {
        Text(String((username.isEmpty ? "A" : username).prefix(1)).uppercased())
            .font(.system(size: size * 0.42, weight: .heavy))
            .foregroundStyle(belt == .white ? Theme.navy : Theme.offWhite)
            .frame(width: size, height: size)
            .background(Theme.beltColor(belt))
            .clipShape(Circle())
    }
}
