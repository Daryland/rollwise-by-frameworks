//
//  SessionDetailView.swift
//  MatIQ
//
//  Read-only view of a logged session with delete.
//

import SwiftUI

struct SessionDetailView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    let sessionId: String

    @State private var showDeleteAlert = false

    private var session: Session? { store.session(id: sessionId) }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            if let session {
                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 20) {
                        topBadges(session)
                        metaCard(session)
                        if !session.instructor.isEmpty {
                            labeledValue("Instructor") {
                                Text(session.instructor)
                                    .font(.system(size: 16))
                                    .foregroundStyle(Theme.offWhite)
                            }
                        }
                        if !session.partners.isEmpty {
                            labeledTags("Training Partners", session.partners, style: .partner)
                        }
                        if !session.techniques.isEmpty {
                            labeledTags("Techniques", session.techniques, style: .technique)
                        }
                        if !session.positions.isEmpty {
                            labeledTags("Positions", session.positions.map(\.label), style: .position)
                        }
                        if !session.sparringRounds.isEmpty {
                            sparringList(session)
                        }
                        if !session.notes.isEmpty {
                            labeledValue("Notes") {
                                Text(session.notes)
                                    .font(.system(size: 15))
                                    .lineSpacing(4)
                                    .foregroundStyle(Theme.offWhite)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(16)
                                    .cardBackground()
                            }
                        }
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 16)
                    .padding(.bottom, 40)
                }
            } else {
                Text("Session not found")
                    .foregroundStyle(Theme.gray300)
            }
        }
        .navigationTitle(session?.type.label ?? "Session")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { showDeleteAlert = true } label: {
                    Image(systemName: "trash").foregroundStyle(Theme.error)
                }
            }
        }
        .alert("Delete Session", isPresented: $showDeleteAlert) {
            Button("Cancel", role: .cancel) {}
            Button("Delete", role: .destructive) {
                store.deleteSession(sessionId)
                dismiss()
            }
        } message: {
            Text("Are you sure you want to delete this session?")
        }
    }

    private func topBadges(_ session: Session) -> some View {
        HStack(spacing: 10) {
            Text(session.type.label)
                .font(.system(size: 14, weight: .bold))
                .foregroundStyle(Theme.navy)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(Theme.gold)
                .clipShape(Capsule())
            if session.isDraft {
                Text("DRAFT")
                    .font(.system(size: 12, weight: .bold))
                    .tracking(1)
                    .foregroundStyle(Theme.warning)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(Theme.navyLight)
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(Theme.warning, lineWidth: 1))
            }
        }
    }

    private func metaCard(_ session: Session) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            metaRow("calendar", Helpers.formatDateFull(session.date))
            metaRow("clock", Helpers.formatMinutes(session.duration))
            metaRow("bolt.fill", "Energy: \(moodEmoji(session.mood))")
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .cardBackground()
    }

    private func metaRow(_ icon: String, _ text: String) -> some View {
        HStack(spacing: 10) {
            Image(systemName: icon).foregroundStyle(Theme.gold)
            Text(text)
                .font(.system(size: 15, weight: .medium))
                .foregroundStyle(Theme.offWhite)
        }
    }

    private func labeledValue<Content: View>(_ label: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: label)
            content()
        }
    }

    enum TagStyle { case partner, technique, position }

    private func labeledTags(_ label: String, _ tags: [String], style: TagStyle) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: label)
            FlowLayout(spacing: 8) {
                ForEach(tags, id: \.self) { tag in
                    tagView(tag, style: style)
                }
            }
        }
    }

    @ViewBuilder
    private func tagView(_ tag: String, style: TagStyle) -> some View {
        switch style {
        case .technique:
            Text(tag)
                .font(.system(size: 14, weight: .semibold))
                .foregroundStyle(Theme.navy)
                .padding(.horizontal, 14).padding(.vertical, 8)
                .background(Theme.gold).clipShape(Capsule())
        case .partner:
            Text(tag)
                .font(.system(size: 14))
                .foregroundStyle(Theme.offWhite)
                .padding(.horizontal, 14).padding(.vertical, 8)
                .background(Theme.navyLight).clipShape(Capsule())
        case .position:
            Text(tag)
                .font(.system(size: 14))
                .foregroundStyle(Theme.gray200)
                .padding(.horizontal, 14).padding(.vertical, 8)
                .background(Theme.navyLight).clipShape(Capsule())
                .overlay(Capsule().stroke(Theme.cardBorder, lineWidth: 1))
        }
    }

    private func sparringList(_ session: Session) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            FieldLabel(text: "Sparring (\(session.sparringRounds.count) rounds)")
            ForEach(Array(session.sparringRounds.enumerated()), id: \.element.id) { i, round in
                HStack {
                    Text("Round \(i + 1)")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(Theme.gray300)
                    Spacer()
                    resultBadge(round.result)
                }
                .padding(14)
                .cardBackground(radius: 12)
            }
        }
    }

    private func resultBadge(_ result: SparringResult) -> some View {
        let (bg, fg): (Color, Color) = {
            switch result {
            case .win: return (Theme.winBg, Theme.success)
            case .loss: return (Theme.lossBg, Theme.error)
            case .draw: return (Theme.drawBg, Theme.warning)
            }
        }()
        return Text(result.rawValue.uppercased())
            .font(.system(size: 12, weight: .bold))
            .foregroundStyle(fg)
            .padding(.horizontal, 14).padding(.vertical, 6)
            .background(bg).clipShape(.rect(cornerRadius: 8))
    }
}
