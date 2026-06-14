//
//  TechniqueDetailView.swift
//  MatIQ
//
//  Technique card detail with editable notes + video link.
//

import SwiftUI

struct TechniqueDetailView: View {
    @Environment(AppStore.self) private var store
    let techniqueId: String

    @State private var notes = ""
    @State private var videoUrl = ""
    @State private var loaded = false

    private var technique: Technique? { store.technique(id: techniqueId) }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            if let technique {
                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 20) {
                        titleSection(technique)
                        statsGrid(technique)
                        recallCard(technique)
                        notesEditor
                        videoEditor
                        saveButton
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 16)
                    .padding(.bottom, 40)
                }
            } else {
                Text("Technique not found").foregroundStyle(Theme.gray300)
            }
        }
        .navigationTitle(technique?.name ?? "Technique")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button(action: save) {
                    Image(systemName: "square.and.arrow.down").foregroundStyle(Theme.gold)
                }
            }
        }
        .onAppear {
            guard !loaded, let t = technique else { return }
            notes = t.notes
            videoUrl = t.videoUrl
            loaded = true
        }
    }

    private func titleSection(_ t: Technique) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(t.name)
                .font(.system(size: 28, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            HStack(spacing: 8) {
                Text(t.position.label)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.gray200)
                    .padding(.horizontal, 14).padding(.vertical, 6)
                    .background(Theme.navyLight).clipShape(Capsule())
                    .overlay(Capsule().stroke(Theme.cardBorder, lineWidth: 1))
                Text(t.type.label)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Theme.navy)
                    .padding(.horizontal, 14).padding(.vertical, 6)
                    .background(Theme.gold).clipShape(Capsule())
            }
        }
    }

    private func statsGrid(_ t: Technique) -> some View {
        HStack(spacing: 10) {
            statCard("number", "\(t.timesLogged)", "Times Logged")
            statCard("calendar", Helpers.formatDate(t.firstLogged), "First Logged")
            statCard("clock", Helpers.formatDate(t.lastLogged), "Last Logged")
        }
    }

    private func statCard(_ icon: String, _ value: String, _ label: String) -> some View {
        VStack(spacing: 6) {
            Image(systemName: icon).foregroundStyle(Theme.gold)
            Text(value)
                .font(.system(size: 14, weight: .bold))
                .foregroundStyle(Theme.offWhite)
                .multilineTextAlignment(.center)
            Text(label.uppercased())
                .font(.system(size: 10, weight: .semibold))
                .foregroundStyle(Theme.gray400)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(14)
        .cardBackground()
    }

    private func recallCard(_ t: Technique) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            FieldLabel(text: "Recall Score")
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Theme.navyLight)
                    Capsule()
                        .fill(t.recallScore > 70 ? Theme.success : (t.recallScore < 40 ? Theme.error : Theme.gold))
                        .frame(width: geo.size.width * CGFloat(t.recallScore) / 100)
                }
            }
            .frame(height: 10)
            Text("\(t.recallScore)%")
                .font(.system(size: 13))
                .foregroundStyle(Theme.gray300)
                .frame(maxWidth: .infinity, alignment: .center)
        }
        .padding(16)
        .cardBackground()
    }

    private var notesEditor: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Personal Notes")
            TextField("", text: $notes, prompt: Text("Add key details, cues, or reminders...").foregroundStyle(Theme.gray400), axis: .vertical)
                .foregroundStyle(Theme.offWhite)
                .font(.system(size: 15))
                .lineLimit(5...12)
                .padding(16)
                .frame(minHeight: 120, alignment: .topLeading)
                .cardBackground()
        }
    }

    private var videoEditor: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Video Link")
            TextField("", text: $videoUrl, prompt: Text("YouTube or video URL").foregroundStyle(Theme.gray400))
                .foregroundStyle(Theme.offWhite)
                .font(.system(size: 15))
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .keyboardType(.URL)
                .padding(16)
                .cardBackground()
        }
    }

    private var saveButton: some View {
        Button(action: save) {
            HStack(spacing: 8) {
                Image(systemName: "square.and.arrow.down")
                Text("Save Changes").font(.system(size: 16, weight: .bold))
            }
            .foregroundStyle(Theme.navy)
            .frame(maxWidth: .infinity)
            .padding(16)
            .background(Theme.gold)
            .clipShape(.rect(cornerRadius: 14))
        }
        .buttonStyle(.plain)
    }

    private func save() {
        store.updateTechnique(id: techniqueId, notes: notes, videoUrl: videoUrl)
        Haptics.success()
    }
}
