//
//  LogSessionView.swift
//  MatIQ
//
//  The core journaling form. Presented as a sheet.
//

import SwiftUI

struct LogSessionView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var date = Date()
    @State private var sessionType: SessionType = .gi
    @State private var duration = 60
    @State private var mood = 3
    @State private var notes = ""
    @State private var instructor = ""
    @State private var partners = ""
    @State private var techniqueInput = ""
    @State private var techniqueTags: [String] = []
    @State private var selectedPositions: Set<Position> = []
    @State private var sparringRounds: [SparringRound] = []
    @State private var showPositions = false

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            VStack(spacing: 0) {
                header
                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 24) {
                        dateSection
                        typeSection
                        durationSection
                        moodSection
                        textSection(title: "Instructor", text: $instructor, placeholder: "e.g., Coach Silva")
                        textSection(title: "Training Partners", text: $partners, placeholder: "Comma-separated names")
                        techniquesSection
                        positionsSection
                        sparringSection
                        notesSection
                        bottomActions
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 16)
                    .padding(.bottom, 60)
                }
            }
        }
    }

    private var header: some View {
        HStack {
            Button { dismiss() } label: {
                Image(systemName: "xmark")
                    .font(.system(size: 18, weight: .semibold))
                    .foregroundStyle(Theme.gray300)
            }
            Spacer()
            Text("Log Session")
                .font(.system(size: 18, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            Spacer()
            Button { save(isDraft: false) } label: {
                HStack(spacing: 6) {
                    Image(systemName: "checkmark").font(.system(size: 14, weight: .bold))
                    Text("Save").font(.system(size: 14, weight: .bold))
                }
                .foregroundStyle(Theme.navy)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(Theme.gold)
                .clipShape(Capsule())
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 12)
        .overlay(alignment: .bottom) {
            Rectangle().fill(Theme.cardBorder).frame(height: 1)
        }
    }

    private var dateSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Date")
            DatePicker("", selection: $date, in: ...Date(), displayedComponents: .date)
                .datePickerStyle(.compact)
                .labelsHidden()
                .tint(Theme.gold)
                .padding(.vertical, 6)
                .padding(.horizontal, 14)
                .frame(maxWidth: .infinity, alignment: .leading)
                .cardBackground(radius: 12)
        }
    }

    private var typeSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Session Type")
            FlowLayout(spacing: 10) {
                ForEach(SessionType.allCases) { t in
                    Button {
                        sessionType = t
                        Haptics.light()
                    } label: {
                        Text(t.label)
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(sessionType == t ? Theme.navy : Theme.gray300)
                            .padding(.horizontal, 16)
                            .padding(.vertical, 10)
                            .background(sessionType == t ? Theme.gold : Theme.card)
                            .clipShape(.rect(cornerRadius: 10))
                            .overlay(RoundedRectangle(cornerRadius: 10).stroke(sessionType == t ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var durationSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Duration (minutes)")
            HStack(spacing: 12) {
                stepperButton(icon: "minus") {
                    duration = max(5, duration - 15)
                    Haptics.light()
                }
                HStack(spacing: 8) {
                    Image(systemName: "clock").foregroundStyle(Theme.gold)
                    Text("\(duration)")
                        .font(.system(size: 24, weight: .heavy))
                        .foregroundStyle(Theme.offWhite)
                    Text("min").font(.system(size: 14)).foregroundStyle(Theme.gray300)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 10)
                .cardBackground(radius: 12)
                stepperButton(icon: "plus") {
                    duration += 15
                    Haptics.light()
                }
            }
        }
    }

    private func stepperButton(icon: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 18, weight: .semibold))
                .foregroundStyle(Theme.offWhite)
                .frame(width: 44, height: 44)
                .cardBackground(radius: 12)
        }
        .buttonStyle(.plain)
    }

    private var moodSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Energy / Mood")
            HStack(spacing: 8) {
                ForEach(0..<5, id: \.self) { i in
                    Button {
                        mood = i + 1
                        Haptics.light()
                    } label: {
                        Text(moodEmojis[i])
                            .font(.system(size: 28))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 12)
                            .background(mood == i + 1 ? Theme.navyLight : Theme.card)
                            .clipShape(.rect(cornerRadius: 12))
                            .overlay(RoundedRectangle(cornerRadius: 12).stroke(mood == i + 1 ? Theme.gold : Theme.cardBorder, lineWidth: 2))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private func textSection(title: String, text: Binding<String>, placeholder: String) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: title)
            TextField("", text: text, prompt: Text(placeholder).foregroundStyle(Theme.gray400))
                .foregroundStyle(Theme.offWhite)
                .font(.system(size: 16))
                .padding(14)
                .cardBackground(radius: 12)
        }
    }

    private var techniquesSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Techniques")
            HStack(spacing: 10) {
                TextField("", text: $techniqueInput, prompt: Text("e.g., Armbar from guard").foregroundStyle(Theme.gray400))
                    .foregroundStyle(Theme.offWhite)
                    .font(.system(size: 16))
                    .padding(14)
                    .cardBackground(radius: 12)
                    .onSubmit(addTechniqueTag)
                Button(action: addTechniqueTag) {
                    Image(systemName: "plus")
                        .foregroundStyle(Theme.navy)
                        .frame(width: 48, height: 48)
                        .background(Theme.gold)
                        .clipShape(.rect(cornerRadius: 12))
                }
                .buttonStyle(.plain)
            }
            if !techniqueTags.isEmpty {
                FlowLayout(spacing: 8) {
                    ForEach(techniqueTags, id: \.self) { tag in
                        Button {
                            techniqueTags.removeAll { $0 == tag }
                        } label: {
                            HStack(spacing: 6) {
                                Text(tag).font(.system(size: 13, weight: .semibold))
                                Image(systemName: "xmark").font(.system(size: 11, weight: .bold))
                            }
                            .foregroundStyle(Theme.navy)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(Theme.gold)
                            .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
    }

    private var positionsSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Button {
                withAnimation { showPositions.toggle() }
            } label: {
                HStack {
                    FieldLabel(text: "Positions")
                    Spacer()
                    Image(systemName: "chevron.down")
                        .foregroundStyle(Theme.gray300)
                        .rotationEffect(.degrees(showPositions ? 180 : 0))
                }
            }
            .buttonStyle(.plain)
            if showPositions {
                FlowLayout(spacing: 8) {
                    ForEach(Position.allCases) { pos in
                        let active = selectedPositions.contains(pos)
                        Button {
                            if active { selectedPositions.remove(pos) } else { selectedPositions.insert(pos) }
                            Haptics.light()
                        } label: {
                            Text(pos.label)
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(active ? Theme.gold : Theme.gray400)
                                .padding(.horizontal, 14)
                                .padding(.vertical, 8)
                                .background(active ? Theme.navyLight : Theme.card)
                                .clipShape(.rect(cornerRadius: 10))
                                .overlay(RoundedRectangle(cornerRadius: 10).stroke(active ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
    }

    private var sparringSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                FieldLabel(text: "Sparring Rounds")
                Spacer()
                Button {
                    sparringRounds.append(SparringRound(result: .draw))
                } label: {
                    HStack(spacing: 4) {
                        Image(systemName: "plus").font(.system(size: 13, weight: .semibold))
                        Text("Add Round").font(.system(size: 13, weight: .semibold))
                    }
                    .foregroundStyle(Theme.gold)
                }
                .buttonStyle(.plain)
            }
            ForEach(Array(sparringRounds.enumerated()), id: \.element.id) { index, round in
                HStack {
                    Text("Round \(index + 1)")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(Theme.gray300)
                    Spacer()
                    HStack(spacing: 8) {
                        ForEach(SparringResult.allCases, id: \.self) { result in
                            resultButton(round: round, result: result)
                        }
                        Button {
                            sparringRounds.removeAll { $0.id == round.id }
                        } label: {
                            Image(systemName: "xmark").foregroundStyle(Theme.gray400)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(12)
                .cardBackground(radius: 12)
            }
        }
    }

    private func resultButton(round: SparringRound, result: SparringResult) -> some View {
        let selected = round.result == result
        let bg: Color = {
            if !selected { return Theme.navyLight }
            switch result {
            case .win: return Theme.success
            case .loss: return Theme.error
            case .draw: return Theme.gold
            }
        }()
        return Button {
            if let idx = sparringRounds.firstIndex(where: { $0.id == round.id }) {
                sparringRounds[idx].result = result
                Haptics.light()
            }
        } label: {
            Text(result.label)
                .font(.system(size: 12, weight: selected ? .bold : .semibold))
                .foregroundStyle(selected ? Theme.navy : Theme.gray400)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(bg)
                .clipShape(.rect(cornerRadius: 8))
        }
        .buttonStyle(.plain)
    }

    private var notesSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            FieldLabel(text: "Notes")
            TextField("", text: $notes, prompt: Text("What did you work on? Key takeaways...").foregroundStyle(Theme.gray400), axis: .vertical)
                .foregroundStyle(Theme.offWhite)
                .font(.system(size: 16))
                .lineLimit(5...12)
                .padding(14)
                .frame(minHeight: 120, alignment: .topLeading)
                .cardBackground(radius: 12)
        }
    }

    private var bottomActions: some View {
        HStack(spacing: 12) {
            Button { save(isDraft: true) } label: {
                Text("Save as Draft")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(Theme.gray300)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .cardBackground(radius: 14)
            }
            .buttonStyle(.plain)
            Button { save(isDraft: false) } label: {
                HStack(spacing: 8) {
                    Image(systemName: "trophy.fill")
                    Text("Publish Session").font(.system(size: 15, weight: .bold))
                }
                .foregroundStyle(Theme.navy)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 16)
                .background(Theme.gold)
                .clipShape(.rect(cornerRadius: 14))
            }
            .buttonStyle(.plain)
            .frame(maxWidth: .infinity)
        }
        .padding(.top, 8)
    }

    private func addTechniqueTag() {
        let trimmed = techniqueInput.trimmingCharacters(in: .whitespaces)
        guard !trimmed.isEmpty, !techniqueTags.contains(trimmed) else { return }
        techniqueTags.append(trimmed)
        techniqueInput = ""
        Haptics.light()
    }

    private func save(isDraft: Bool) {
        guard duration > 0 else { return }
        let partnersList = partners.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        let session = Session(
            date: Helpers.dateString(from: date),
            type: sessionType,
            duration: duration,
            mood: mood,
            notes: notes,
            techniques: techniqueTags,
            positions: Array(selectedPositions),
            sparringRounds: sparringRounds,
            partners: partnersList,
            instructor: instructor.trimmingCharacters(in: .whitespaces),
            isDraft: isDraft
        )
        store.addSession(session)
        Haptics.success()
        dismiss()
    }
}

#Preview {
    LogSessionView()
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
