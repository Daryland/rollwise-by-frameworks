//
//  ReviewView.swift
//  MatIQ
//
//  Interleaving spaced-repetition flashcard review.
//

import SwiftUI

struct ReviewView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var reviewTechniques: [Technique] = []
    @State private var currentIndex = 0
    @State private var revealed = false
    @State private var scores: [String: RecallRating] = [:]
    @State private var finished = false

    private var current: Technique? {
        guard currentIndex < reviewTechniques.count else { return nil }
        return reviewTechniques[currentIndex]
    }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            if reviewTechniques.isEmpty {
                emptyView
            } else if finished {
                finishedView
            } else {
                reviewView
            }
        }
        .onAppear {
            if reviewTechniques.isEmpty {
                reviewTechniques = store.reviewTechniques(5)
            }
        }
    }

    // MARK: - Empty
    private var emptyView: some View {
        VStack {
            HStack {
                closeButton
                Spacer()
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
            Spacer()
            VStack(spacing: 12) {
                Image(systemName: "brain.head.profile")
                    .font(.system(size: 64))
                    .foregroundStyle(Theme.gray400)
                Text("No techniques to review")
                    .font(.system(size: 22, weight: .bold))
                    .foregroundStyle(Theme.offWhite)
                Text("Add techniques by tagging them in your training sessions first.")
                    .font(.system(size: 15))
                    .foregroundStyle(Theme.gray300)
                    .multilineTextAlignment(.center)
                Button { dismiss() } label: {
                    Text("Go Back")
                        .font(.system(size: 16, weight: .bold))
                        .foregroundStyle(Theme.navy)
                        .padding(.horizontal, 32).padding(.vertical, 14)
                        .background(Theme.gold).clipShape(Capsule())
                }
                .buttonStyle(.plain)
                .padding(.top, 8)
            }
            .padding(.horizontal, 40)
            Spacer()
        }
    }

    // MARK: - Review
    private var reviewView: some View {
        VStack(spacing: 0) {
            HStack {
                closeButton
                Spacer()
                Text("\(currentIndex + 1) / \(reviewTechniques.count)")
                    .font(.system(size: 16, weight: .bold))
                    .foregroundStyle(Theme.gold)
                Spacer()
                Color.clear.frame(width: 40, height: 40)
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)

            HStack(spacing: 8) {
                ForEach(0..<reviewTechniques.count, id: \.self) { i in
                    Capsule()
                        .fill(i <= currentIndex ? Theme.gold : Theme.navyLight)
                        .frame(width: i == currentIndex ? 48 : 32, height: 4)
                }
            }
            .padding(.bottom, 24)

            ScrollView(showsIndicators: false) {
                VStack(spacing: 0) {
                    flashcard
                    if revealed { ratingSection.padding(.top, 24) }
                }
                .padding(.horizontal, 20)
                .id(currentIndex)
                .transition(.asymmetric(insertion: .move(edge: .trailing).combined(with: .opacity), removal: .opacity))
            }
            Spacer(minLength: 0)
        }
        .animation(.spring(response: 0.4, dampingFraction: 0.8), value: currentIndex)
        .animation(.spring(response: 0.4, dampingFraction: 0.8), value: revealed)
    }

    private var flashcard: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text(current?.position.label ?? "")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.gold)
                    .padding(.horizontal, 14).padding(.vertical, 6)
                    .background(Theme.navyLight)
                    .clipShape(.rect(cornerRadius: 12))
                    .overlay(RoundedRectangle(cornerRadius: 12).stroke(Theme.cardBorder, lineWidth: 1))
                Spacer()
                VStack(alignment: .trailing, spacing: 4) {
                    Text("Recall").font(.system(size: 11, weight: .semibold)).foregroundStyle(Theme.gray400)
                    RecallBar(score: current?.recallScore ?? 0, width: 60)
                }
            }
            .padding(.bottom, 20)

            Text(current?.name ?? "")
                .font(.system(size: 28, weight: .heavy))
                .foregroundStyle(Theme.offWhite)
                .padding(.bottom, 12)
            Text("Mentally walk through this technique step by step...")
                .font(.system(size: 15))
                .foregroundStyle(Theme.gray300)
                .padding(.bottom, 24)

            if !revealed {
                Button {
                    revealed = true
                    Haptics.medium()
                } label: {
                    HStack(spacing: 10) {
                        Image(systemName: "eye")
                        Text("Reveal Notes").font(.system(size: 17, weight: .bold))
                    }
                    .foregroundStyle(Theme.navy)
                    .frame(maxWidth: .infinity)
                    .padding(18)
                    .background(Theme.gold)
                    .clipShape(.rect(cornerRadius: 16))
                }
                .buttonStyle(.plain)
            } else {
                VStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 8) {
                        FieldLabel(text: "Your Notes")
                            .foregroundStyle(Theme.gold)
                        Text(current?.notes.isEmpty == false ? current!.notes : "No notes added yet for this technique.")
                            .font(.system(size: 15))
                            .lineSpacing(4)
                            .foregroundStyle(Theme.offWhite)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Theme.navyLight)
                    .clipShape(.rect(cornerRadius: 14))
                    Text("Logged \(current?.timesLogged ?? 0)× · Type: \(current?.type.rawValue ?? "")")
                        .font(.system(size: 12))
                        .foregroundStyle(Theme.gray400)
                }
            }
        }
        .padding(24)
        .frame(maxWidth: .infinity, alignment: .leading)
        .cardBackground(radius: 20)
    }

    private var ratingSection: some View {
        VStack(spacing: 14) {
            Text("How was your recall?")
                .font(.system(size: 17, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            HStack(spacing: 10) {
                rateButton("Hard", "Review sooner", color: Theme.error, bg: Theme.lossBg, border: Color(hex: "#5a2020"), rating: .hard)
                rateButton("Medium", "Keep pace", color: Theme.warning, bg: Theme.drawBg, border: Color(hex: "#4a4a20"), rating: .medium)
                rateButton("Easy", "Review later", color: Theme.success, bg: Theme.winBg, border: Color(hex: "#205a30"), rating: .easy)
            }
        }
    }

    private func rateButton(_ title: String, _ sub: String, color: Color, bg: Color, border: Color, rating: RecallRating) -> some View {
        Button { rate(rating) } label: {
            VStack(spacing: 4) {
                Text(title).font(.system(size: 16, weight: .bold)).foregroundStyle(color)
                Text(sub).font(.system(size: 11)).foregroundStyle(Theme.gray400)
            }
            .frame(maxWidth: .infinity)
            .padding(16)
            .background(bg)
            .clipShape(.rect(cornerRadius: 14))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(border, lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    // MARK: - Finished
    private var finishedView: some View {
        ScrollView(showsIndicators: false) {
            VStack(spacing: 0) {
                Image(systemName: "checkmark")
                    .font(.system(size: 44, weight: .heavy))
                    .foregroundStyle(Theme.navy)
                    .frame(width: 80, height: 80)
                    .background(Theme.gold)
                    .clipShape(Circle())
                    .padding(.bottom, 20)
                Text("Review Complete!")
                    .font(.system(size: 28, weight: .heavy))
                    .foregroundStyle(Theme.offWhite)
                Text("You reviewed \(scores.count) techniques")
                    .font(.system(size: 15))
                    .foregroundStyle(Theme.gray300)
                    .padding(.top, 4).padding(.bottom, 28)

                HStack(spacing: 10) {
                    summaryCard("\(countOf(.easy))", "Easy", Theme.success, Theme.winBg)
                    summaryCard("\(countOf(.medium))", "Medium", Theme.warning, Theme.drawBg)
                    summaryCard("\(countOf(.hard))", "Hard", Theme.error, Theme.lossBg)
                }
                .padding(.bottom, 28)

                VStack(spacing: 8) {
                    ForEach(reviewTechniques) { tech in
                        reviewedRow(tech)
                    }
                }
                .padding(.bottom, 28)

                Button { dismiss() } label: {
                    Text("Done")
                        .font(.system(size: 17, weight: .bold))
                        .foregroundStyle(Theme.navy)
                        .padding(.horizontal, 48).padding(.vertical, 16)
                        .background(Theme.gold).clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, 20)
            .padding(.top, 40)
            .padding(.bottom, 40)
        }
    }

    private func summaryCard(_ value: String, _ label: String, _ color: Color, _ bg: Color) -> some View {
        VStack(spacing: 4) {
            Text(value).font(.system(size: 28, weight: .heavy)).foregroundStyle(color)
            Text(label).font(.system(size: 12, weight: .semibold)).foregroundStyle(Theme.gray300)
        }
        .frame(maxWidth: .infinity)
        .padding(16)
        .background(bg)
        .clipShape(.rect(cornerRadius: 14))
    }

    private func reviewedRow(_ tech: Technique) -> some View {
        let rating = scores[tech.id]
        let (bg, fg): (Color, Color) = {
            switch rating {
            case .easy: return (Theme.winBg, Theme.success)
            case .medium: return (Theme.drawBg, Theme.warning)
            case .hard: return (Theme.lossBg, Theme.error)
            case .none: return (Theme.navyLight, Theme.gray300)
            }
        }()
        return HStack {
            VStack(alignment: .leading, spacing: 3) {
                Text(tech.name).font(.system(size: 15, weight: .semibold)).foregroundStyle(Theme.offWhite)
                Text(tech.position.label).font(.system(size: 12)).foregroundStyle(Theme.gray400)
            }
            Spacer()
            Text((rating?.rawValue ?? "").uppercased())
                .font(.system(size: 11, weight: .bold))
                .foregroundStyle(fg)
                .padding(.horizontal, 12).padding(.vertical, 6)
                .background(bg).clipShape(.rect(cornerRadius: 8))
        }
        .padding(14)
        .cardBackground(radius: 12)
    }

    private var closeButton: some View {
        Button { dismiss() } label: {
            Image(systemName: "xmark")
                .font(.system(size: 18, weight: .semibold))
                .foregroundStyle(Theme.gray300)
                .frame(width: 40, height: 40)
                .background(Theme.card)
                .clipShape(Circle())
        }
        .buttonStyle(.plain)
    }

    // MARK: - Logic
    private func rate(_ rating: RecallRating) {
        guard let current else { return }
        Haptics.light()
        scores[current.id] = rating
        if currentIndex >= reviewTechniques.count - 1 {
            store.recordReview(scores: scores)
            finished = true
        } else {
            currentIndex += 1
            revealed = false
        }
    }

    private func countOf(_ rating: RecallRating) -> Int {
        scores.values.filter { $0 == rating }.count
    }
}

#Preview {
    ReviewView()
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
