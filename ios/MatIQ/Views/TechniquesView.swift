//
//  TechniquesView.swift
//  MatIQ
//
//  Personal technique library grouped by position, with search + filters.
//

import SwiftUI

struct TechniquesView: View {
    @Environment(AppStore.self) private var store

    @State private var search = ""
    @State private var filterPosition: Position?
    @State private var filterType: TechniqueType?
    @State private var showFilters = false
    @State private var detailId: String?

    private var filtered: [Technique] {
        store.techniques.filter { t in
            (search.isEmpty || t.name.localizedCaseInsensitiveContains(search)) &&
            (filterPosition == nil || t.position == filterPosition) &&
            (filterType == nil || t.type == filterType)
        }
    }

    private var groups: [(position: Position, techs: [Technique])] {
        Position.allCases.compactMap { pos in
            let items = filtered.filter { $0.position == pos }
            return items.isEmpty ? nil : (pos, items)
        }
    }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            VStack(spacing: 0) {
                headerArea
                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 0) {
                        if filtered.isEmpty {
                            emptyState
                        } else {
                            ForEach(groups, id: \.position) { group in
                                groupView(group.position, group.techs)
                            }
                        }
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 8)
                    .padding(.bottom, 100)
                }
            }
        }
        .sheet(item: Binding(get: { detailId.map { IdentBox(id: $0) } }, set: { detailId = $0?.id })) { box in
            NavigationStack {
                TechniqueDetailView(techniqueId: box.id)
            }
        }
    }

    private var headerArea: some View {
        VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Technique Library")
                    .font(.system(size: 28, weight: .bold))
                    .foregroundStyle(Theme.offWhite)
                Text("\(store.techniques.count) techniques tracked")
                    .font(.system(size: 14))
                    .foregroundStyle(Theme.gray300)
            }
            .padding(.horizontal, 20)
            .padding(.top, 12)

            HStack(spacing: 10) {
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass").foregroundStyle(Theme.gray400)
                    TextField("", text: $search, prompt: Text("Search techniques...").foregroundStyle(Theme.gray400))
                        .foregroundStyle(Theme.offWhite)
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 12)
                .cardBackground(radius: 12)

                Button {
                    showFilters.toggle()
                } label: {
                    Image(systemName: "line.3.horizontal.decrease")
                        .foregroundStyle(showFilters ? Theme.navy : Theme.gray300)
                        .frame(width: 48, height: 48)
                        .background(showFilters ? Theme.gold : Theme.card)
                        .clipShape(.rect(cornerRadius: 12))
                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(showFilters ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, 20)
            .padding(.top, 12)
            .padding(.bottom, 8)

            if showFilters {
                filterSection
            }
        }
    }

    private var filterSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            FieldLabel(text: "Position")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    chip("All", active: filterPosition == nil) { filterPosition = nil }
                    ForEach(Position.allCases) { pos in
                        chip(pos.label, active: filterPosition == pos) {
                            filterPosition = filterPosition == pos ? nil : pos
                        }
                    }
                }
            }
            FieldLabel(text: "Type").padding(.top, 4)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    chip("All", active: filterType == nil) { filterType = nil }
                    ForEach(TechniqueType.allCases) { tt in
                        chip(tt.label, active: filterType == tt) {
                            filterType = filterType == tt ? nil : tt
                        }
                    }
                }
            }
        }
        .padding(.horizontal, 20)
        .padding(.bottom, 12)
    }

    private func chip(_ label: String, active: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(active ? Theme.navy : Theme.gray300)
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .background(active ? Theme.gold : Theme.card)
                .clipShape(Capsule())
                .overlay(Capsule().stroke(active ? Theme.gold : Theme.cardBorder, lineWidth: 1))
        }
        .buttonStyle(.plain)
    }

    private func groupView(_ pos: Position, _ techs: [Technique]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                Text(pos.label.uppercased())
                    .font(.system(size: 15, weight: .bold))
                    .tracking(1)
                    .foregroundStyle(Theme.gold)
                Text("\(techs.count)")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Theme.gray300)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 2)
                    .background(Theme.navyLight)
                    .clipShape(Capsule())
            }
            ForEach(techs) { tech in
                Button {
                    detailId = tech.id
                } label: {
                    techCard(tech)
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.bottom, 24)
    }

    private func techCard(_ tech: Technique) -> some View {
        HStack {
            VStack(alignment: .leading, spacing: 6) {
                Text(tech.name)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(Theme.offWhite)
                HStack(spacing: 10) {
                    Text(tech.type.rawValue.uppercased())
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(Theme.gray300)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(Theme.navyLight)
                        .clipShape(.rect(cornerRadius: 6))
                    Text("\(tech.timesLogged)× logged")
                        .font(.system(size: 12))
                        .foregroundStyle(Theme.gray400)
                }
            }
            Spacer()
            RecallBar(score: tech.recallScore, width: 50)
            Image(systemName: "chevron.right").foregroundStyle(Theme.gray400)
        }
        .padding(14)
        .cardBackground(radius: 12)
    }

    private var emptyState: some View {
        VStack(spacing: 8) {
            Text("🧠").font(.system(size: 48))
            Text(store.techniques.isEmpty ? "No techniques yet" : "No matches found")
                .font(.system(size: 20, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            Text(store.techniques.isEmpty
                 ? "Techniques are added when you tag them in sessions."
                 : "Try adjusting your search or filters.")
                .font(.system(size: 14))
                .foregroundStyle(Theme.gray300)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 60)
        .padding(.horizontal, 32)
    }
}

/// Small recall progress bar (gold/green/red by score).
struct RecallBar: View {
    let score: Int
    var width: CGFloat = 50

    private var color: Color {
        if score > 70 { return Theme.success }
        if score < 40 { return Theme.error }
        return Theme.gold
    }

    var body: some View {
        ZStack(alignment: .leading) {
            Capsule().fill(Theme.navyLight).frame(width: width, height: 6)
            Capsule().fill(color).frame(width: width * CGFloat(score) / 100, height: 6)
        }
    }
}

struct IdentBox: Identifiable {
    let id: String
}

#Preview {
    TechniquesView()
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
