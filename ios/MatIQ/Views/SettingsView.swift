//
//  SettingsView.swift
//  MatIQ
//
//  Profile editing, notifications, privacy, data export, account actions.
//

import SwiftUI

struct SettingsView: View {
    @Environment(AppStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var editingProfile = false
    @State private var username = ""
    @State private var bio = ""
    @State private var gym = ""
    @State private var belt: BeltLevel = .white
    @State private var stripes = 0

    @State private var dailyReminder = true
    @State private var weeklyReview = true
    @State private var challengeUpdates = true

    @State private var exportDialog = false
    @State private var deleteAlert = false
    @State private var deleteConfirmAlert = false
    @State private var logoutAlert = false
    @State private var exportResult: AlertMessage?
    @State private var loaded = false

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()
            ScrollView(showsIndicators: false) {
                VStack(spacing: 28) {
                    ProUpsellCard()
                    profileSection
                    notificationsSection
                    privacySection
                    dataSection
                    accountSection
                    footer
                }
                .padding(.horizontal, 20)
                .padding(.top, 16)
                .padding(.bottom, 40)
            }
        }
        .navigationTitle("Settings")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button("Done") { dismiss() }.foregroundStyle(Theme.gold)
            }
        }
        .onAppear {
            guard !loaded else { return }
            username = store.user.username
            bio = store.user.bio
            gym = store.user.gym
            belt = store.user.belt
            stripes = store.user.stripes
            dailyReminder = store.user.notificationsEnabled
            loaded = true
        }
        .confirmationDialog("Export Data", isPresented: $exportDialog, titleVisibility: .visible) {
            Button("CSV") { exportResult = AlertMessage(title: "Export Ready", body: "Your CSV data has been prepared for download.") ; Haptics.success() }
            Button("PDF") { exportResult = AlertMessage(title: "Export Ready", body: "Your PDF report has been prepared for download.") ; Haptics.success() }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("Your data includes:\n• \(store.publishedSessions.count) sessions\n• \(store.techniques.count) techniques\n• \(Helpers.formatMinutes(store.totalMatTime)) total mat time")
        }
        .alert(item: $exportResult) { msg in
            Alert(title: Text(msg.title), message: Text(msg.body), dismissButton: .default(Text("OK")))
        }
        .alert("Log Out", isPresented: $logoutAlert) {
            Button("Cancel", role: .cancel) {}
            Button("Log Out", role: .destructive) { store.resetUser(); dismiss() }
        } message: { Text("Are you sure you want to log out?") }
        .alert("Delete Account", isPresented: $deleteAlert) {
            Button("Cancel", role: .cancel) {}
            Button("Delete Everything", role: .destructive) { deleteConfirmAlert = true }
        } message: {
            Text("This will permanently delete all your data including sessions, techniques, and profile. This cannot be undone.")
        }
        .alert("Are you absolutely sure?", isPresented: $deleteConfirmAlert) {
            Button("Cancel", role: .cancel) {}
            Button("Confirm Delete", role: .destructive) { store.resetUser(); dismiss() }
        } message: {
            Text("This permanently wipes your account and all data.")
        }
    }

    // MARK: - Profile
    private var profileSection: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 8) {
                Image(systemName: "person.fill").foregroundStyle(Theme.gold).font(.system(size: 18))
                Text("Profile").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
                Spacer()
                Button {
                    if editingProfile { saveProfile() } else { editingProfile = true }
                } label: {
                    HStack(spacing: 6) {
                        Image(systemName: editingProfile ? "square.and.arrow.down" : "pencil").font(.system(size: 13))
                        Text(editingProfile ? "Save" : "Edit").font(.system(size: 13, weight: .bold))
                    }
                    .foregroundStyle(editingProfile ? Theme.navy : Theme.gold)
                    .padding(.horizontal, 14).padding(.vertical, 6)
                    .background(editingProfile ? Theme.gold : Theme.gold.opacity(0.001))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(editingProfile ? Color.clear : Theme.gold, lineWidth: 1))
                }
                .buttonStyle(.plain)
            }

            if editingProfile { editForm } else { profileSummary }
        }
    }

    private var profileSummary: some View {
        HStack(spacing: 16) {
            InitialAvatar(username: store.user.username, belt: store.user.belt, size: 60)
            VStack(alignment: .leading, spacing: 3) {
                Text(store.user.username.isEmpty ? "Athlete" : store.user.username)
                    .font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
                Text("\(store.user.belt.label) Belt · \(store.user.stripes) stripes")
                    .font(.system(size: 14)).foregroundStyle(Theme.gray300)
                if !store.user.gym.isEmpty {
                    Text(store.user.gym).font(.system(size: 13)).foregroundStyle(Theme.gray400)
                }
                if !store.user.bio.isEmpty {
                    Text(store.user.bio).font(.system(size: 13)).italic().foregroundStyle(Theme.gray300)
                }
            }
            Spacer()
        }
        .padding(16)
        .cardBackground(radius: 16)
    }

    private var editForm: some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                FieldLabel(text: "Username")
                editField($username, autocap: false)
            }
            VStack(alignment: .leading, spacing: 6) {
                FieldLabel(text: "Bio")
                TextField("", text: $bio, prompt: Text("Tell others about your journey...").foregroundStyle(Theme.gray400), axis: .vertical)
                    .foregroundStyle(Theme.offWhite).font(.system(size: 15))
                    .lineLimit(2...4)
                    .padding(12)
                    .frame(minHeight: 60, alignment: .topLeading)
                    .background(Theme.navyLight).clipShape(.rect(cornerRadius: 10))
                    .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.cardBorder, lineWidth: 1))
                    .onChange(of: bio) { _, newValue in
                        if newValue.count > 140 { bio = String(newValue.prefix(140)) }
                    }
                Text("\(bio.count)/140").font(.system(size: 11)).foregroundStyle(Theme.gray400).frame(maxWidth: .infinity, alignment: .trailing)
            }
            VStack(alignment: .leading, spacing: 6) {
                FieldLabel(text: "Gym / Academy")
                editField($gym, autocap: true)
            }
            VStack(alignment: .leading, spacing: 6) {
                FieldLabel(text: "Belt")
                FlowLayout(spacing: 8) {
                    ForEach(BeltLevel.allCases) { b in
                        Button { belt = b } label: {
                            HStack(spacing: 6) {
                                Circle().fill(Theme.beltColor(b)).frame(width: 12, height: 12)
                                Text(b.label).font(.system(size: 13, weight: .semibold)).foregroundStyle(belt == b ? Theme.gold : Theme.gray400)
                            }
                            .padding(.horizontal, 12).padding(.vertical, 8)
                            .background(Theme.navyLight).clipShape(.rect(cornerRadius: 8))
                            .overlay(RoundedRectangle(cornerRadius: 8).stroke(belt == b ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            VStack(alignment: .leading, spacing: 6) {
                FieldLabel(text: "Stripes")
                HStack(spacing: 10) {
                    ForEach(0..<5, id: \.self) { s in
                        Button { stripes = s } label: {
                            Text("\(s)")
                                .font(.system(size: 18, weight: .bold))
                                .foregroundStyle(stripes == s ? Theme.gold : Theme.gray400)
                                .frame(width: 44, height: 44)
                                .background(stripes == s ? Theme.card : Theme.navyLight)
                                .clipShape(Circle())
                                .overlay(Circle().stroke(stripes == s ? Theme.gold : Theme.cardBorder, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .padding(16)
        .cardBackground(radius: 16)
    }

    private func editField(_ text: Binding<String>, autocap: Bool) -> some View {
        TextField("", text: text)
            .foregroundStyle(Theme.offWhite).font(.system(size: 15))
            .textInputAutocapitalization(autocap ? .words : .never)
            .autocorrectionDisabled(!autocap)
            .padding(12)
            .background(Theme.navyLight).clipShape(.rect(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.cardBorder, lineWidth: 1))
    }

    // MARK: - Notifications
    private var notificationsSection: some View {
        VStack(alignment: .leading, spacing: 14) {
            sectionHeader("bell.fill", "Notifications")
            toggleRow("Push Notifications", "Enable all notifications", Binding(
                get: { store.user.notificationsEnabled },
                set: { v in store.updateUser { $0.notificationsEnabled = v }; Haptics.light() }
            ))
            toggleRow("Daily Drill Reminder", "Technique of the day each morning", $dailyReminder)
            toggleRow("Weekly Review Prompt", "Sunday review session reminder", $weeklyReview)
            toggleRow("Challenge Updates", "Friend challenge activity", $challengeUpdates)
        }
    }

    // MARK: - Privacy
    private var privacySection: some View {
        VStack(alignment: .leading, spacing: 14) {
            sectionHeader("shield.fill", "Privacy")
            toggleRow(
                "Public Profile",
                store.user.isPublic ? "Anyone can see your profile" : "Only friends can see your profile",
                Binding(
                    get: { store.user.isPublic },
                    set: { v in store.updateUser { $0.isPublic = v }; Haptics.light() }
                )
            )
        }
    }

    // MARK: - Data
    private var dataSection: some View {
        VStack(alignment: .leading, spacing: 14) {
            sectionHeader("square.and.arrow.down", "Data")
            Button { exportDialog = true } label: {
                actionRow("square.and.arrow.down", Theme.info, Theme.infoBg, "Export Data", "Download your sessions as PDF or CSV", destructive: false)
            }
            .buttonStyle(.plain)
        }
    }

    // MARK: - Account
    private var accountSection: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Account").font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
            Button { logoutAlert = true } label: {
                actionRow("rectangle.portrait.and.arrow.right", Theme.warning, Theme.drawBg, "Log Out", nil, destructive: false)
            }
            .buttonStyle(.plain)
            Button { deleteAlert = true } label: {
                actionRow("trash", Theme.error, Theme.lossBg, "Delete Account", nil, destructive: true)
            }
            .buttonStyle(.plain)
        }
    }

    private var footer: some View {
        VStack(spacing: 4) {
            Text("MATIQ").font(.system(size: 20, weight: .black)).tracking(3).foregroundStyle(Theme.gold)
            Text("Intelligence Developed Through Drilling").font(.system(size: 12)).foregroundStyle(Theme.gray400)
            Text("Version 1.0.0 · by Frameworks").font(.system(size: 11)).foregroundStyle(Theme.gray500).padding(.top, 4)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 32)
    }

    // MARK: - Helpers
    private func sectionHeader(_ icon: String, _ title: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: icon).foregroundStyle(Theme.gold).font(.system(size: 18))
            Text(title).font(.system(size: 18, weight: .bold)).foregroundStyle(Theme.offWhite)
        }
    }

    private func toggleRow(_ title: String, _ desc: String, _ binding: Binding<Bool>) -> some View {
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 15, weight: .semibold)).foregroundStyle(Theme.offWhite)
                Text(desc).font(.system(size: 12)).foregroundStyle(Theme.gray400)
            }
            Spacer()
            Toggle("", isOn: binding).labelsHidden().tint(Theme.gold)
        }
        .padding(14)
        .cardBackground(radius: 12)
    }

    private func actionRow(_ icon: String, _ iconColor: Color, _ iconBg: Color, _ title: String, _ desc: String?, destructive: Bool) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon).foregroundStyle(iconColor).font(.system(size: 18))
                .frame(width: 38, height: 38).background(iconBg).clipShape(.rect(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 15, weight: .semibold)).foregroundStyle(destructive ? Theme.error : Theme.offWhite)
                if let desc { Text(desc).font(.system(size: 12)).foregroundStyle(Theme.gray400) }
            }
            Spacer()
            Image(systemName: "chevron.right").foregroundStyle(Theme.gray400)
        }
        .padding(14)
        .cardBackground(radius: 12)
    }

    private func saveProfile() {
        store.updateUser {
            $0.username = username.trimmingCharacters(in: .whitespaces)
            $0.bio = bio.trimmingCharacters(in: .whitespaces)
            $0.gym = gym.trimmingCharacters(in: .whitespaces)
            $0.belt = belt
            $0.stripes = stripes
        }
        Haptics.success()
        editingProfile = false
    }
}

#Preview {
    NavigationStack { SettingsView() }
        .environment(AppStore())
        .preferredColorScheme(.dark)
}
