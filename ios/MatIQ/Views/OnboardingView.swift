//
//  OnboardingView.swift
//  MatIQ
//
//  First-launch flow: username, belt, stripes, gym.
//

import SwiftUI

struct OnboardingView: View {
    @Environment(AppStore.self) private var store

    @State private var step = 0
    @State private var username = ""
    @State private var belt: BeltLevel = .white
    @State private var stripes = 0
    @State private var gym = ""

    private var canAdvance: Bool {
        step != 0 || !username.trimmingCharacters(in: .whitespaces).isEmpty
    }

    var body: some View {
        ZStack {
            Theme.navy.ignoresSafeArea()

            VStack(spacing: 0) {
                ScrollView {
                    VStack(spacing: 0) {
                        // progress
                        HStack(spacing: 8) {
                            ForEach(0..<4, id: \.self) { i in
                                Capsule()
                                    .fill(i <= step ? Theme.gold : Theme.navyLight)
                                    .frame(width: 32, height: 4)
                            }
                        }
                        .padding(.top, 24)
                        .padding(.bottom, 32)

                        if step == 0 {
                            VStack(spacing: 4) {
                                Text("MATIQ")
                                    .font(.system(size: 32, weight: .black))
                                    .foregroundStyle(Theme.gold)
                                    .tracking(4)
                                Text("Intelligence Developed Through Drilling")
                                    .font(.system(size: 16, weight: .medium))
                                    .foregroundStyle(Theme.offWhite)
                                Text("by Frameworks")
                                    .font(.system(size: 13))
                                    .foregroundStyle(Theme.gray400)
                            }
                            .padding(.bottom, 16)
                        }

                        stepContent
                            .id(step)
                            .transition(.asymmetric(
                                insertion: .move(edge: .trailing).combined(with: .opacity),
                                removal: .opacity
                            ))
                            .padding(.top, 32)
                    }
                    .padding(.horizontal, 24)
                }

                navRow
                    .padding(.horizontal, 24)
                    .padding(.vertical, 16)
            }
        }
        .animation(.easeInOut(duration: 0.35), value: step)
    }

    @ViewBuilder
    private var stepContent: some View {
        switch step {
        case 0: usernameStep
        case 1: beltStep
        case 2: stripeStep
        default: gymStep
        }
    }

    private var usernameStep: some View {
        VStack(spacing: 8) {
            Text("🥋").font(.system(size: 56)).padding(.bottom, 12)
            Text("What should we call you?")
                .font(.system(size: 26, weight: .bold))
                .foregroundStyle(Theme.offWhite)
                .multilineTextAlignment(.center)
            Text("Choose a unique username for your profile.")
                .font(.system(size: 15))
                .foregroundStyle(Theme.gray300)
                .multilineTextAlignment(.center)
                .padding(.bottom, 24)
            TextField("", text: $username, prompt: Text("Username").foregroundStyle(Theme.gray400))
                .font(.system(size: 18, weight: .semibold))
                .foregroundStyle(Theme.offWhite)
                .multilineTextAlignment(.center)
                .autocorrectionDisabled()
                .textInputAutocapitalization(.never)
                .padding(18)
                .background(Theme.card)
                .clipShape(.rect(cornerRadius: 16))
                .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.cardBorder, lineWidth: 2))
        }
        .frame(maxWidth: .infinity)
    }

    private var beltStep: some View {
        VStack(spacing: 8) {
            Text("🔰").font(.system(size: 56)).padding(.bottom, 12)
            Text("Select your belt")
                .font(.system(size: 26, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            Text("Where are you on your journey?")
                .font(.system(size: 15))
                .foregroundStyle(Theme.gray300)
                .padding(.bottom, 24)
            VStack(spacing: 12) {
                ForEach(BeltLevel.allCases) { b in
                    Button {
                        belt = b
                        Haptics.light()
                    } label: {
                        HStack(spacing: 16) {
                            RoundedRectangle(cornerRadius: 4)
                                .fill(Theme.beltColor(b))
                                .frame(width: 40, height: 16)
                            Text(b.label)
                                .font(.system(size: 17, weight: .semibold))
                                .foregroundStyle(belt == b ? Theme.offWhite : Theme.gray300)
                            Spacer()
                        }
                        .padding(16)
                        .background(Theme.card)
                        .clipShape(.rect(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(belt == b ? Theme.gold : Theme.cardBorder, lineWidth: 2))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .frame(maxWidth: .infinity)
    }

    private var stripeStep: some View {
        VStack(spacing: 8) {
            Text("⭐").font(.system(size: 56)).padding(.bottom, 12)
            Text("How many stripes?")
                .font(.system(size: 26, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            Text("Tap to set your stripe count (0-4).")
                .font(.system(size: 15))
                .foregroundStyle(Theme.gray300)
                .padding(.bottom, 24)
            HStack(spacing: 8) {
                ForEach(0..<5, id: \.self) { s in
                    Button {
                        stripes = s
                        Haptics.light()
                    } label: {
                        Text("\(s)")
                            .font(.system(size: 22, weight: .bold))
                            .foregroundStyle(stripes == s ? Theme.gold : Theme.gray400)
                            .frame(width: 48, height: 48)
                            .background(stripes == s ? Theme.navyLight : Theme.card)
                            .clipShape(Circle())
                            .overlay(Circle().stroke(stripes == s ? Theme.gold : Theme.cardBorder, lineWidth: 2))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.bottom, 28)

            BeltBar(belt: belt, stripes: stripes, width: 160, height: 24)
        }
        .frame(maxWidth: .infinity)
    }

    private var gymStep: some View {
        VStack(spacing: 8) {
            Text("🏛️").font(.system(size: 56)).padding(.bottom, 12)
            Text("Your academy")
                .font(.system(size: 26, weight: .bold))
                .foregroundStyle(Theme.offWhite)
            Text("Optional — you can add this later.")
                .font(.system(size: 15))
                .foregroundStyle(Theme.gray300)
                .padding(.bottom, 24)
            TextField("", text: $gym, prompt: Text("Gym / Academy name").foregroundStyle(Theme.gray400))
                .font(.system(size: 18, weight: .semibold))
                .foregroundStyle(Theme.offWhite)
                .multilineTextAlignment(.center)
                .padding(18)
                .background(Theme.card)
                .clipShape(.rect(cornerRadius: 16))
                .overlay(RoundedRectangle(cornerRadius: 16).stroke(Theme.cardBorder, lineWidth: 2))
        }
        .frame(maxWidth: .infinity)
    }

    private var navRow: some View {
        HStack {
            if step > 0 {
                Button {
                    step -= 1
                } label: {
                    Image(systemName: "chevron.left")
                        .font(.system(size: 20, weight: .semibold))
                        .foregroundStyle(Theme.gray300)
                        .frame(width: 48, height: 48)
                        .background(Theme.card)
                        .clipShape(Circle())
                }
                .buttonStyle(.plain)
            } else {
                Color.clear.frame(width: 48, height: 48)
            }

            Spacer()

            Button(action: goNext) {
                HStack(spacing: 8) {
                    Text(step == 3 ? "Get Started" : "Continue")
                        .font(.system(size: 16, weight: .bold))
                    Image(systemName: "chevron.right")
                        .font(.system(size: 16, weight: .semibold))
                }
                .foregroundStyle(Theme.navy)
                .padding(.horizontal, 28)
                .padding(.vertical, 16)
                .background(Theme.gold)
                .clipShape(Capsule())
                .opacity(canAdvance ? 1 : 0.4)
            }
            .buttonStyle(.plain)
            .disabled(!canAdvance)
        }
    }

    private func goNext() {
        if step == 0 && username.trimmingCharacters(in: .whitespaces).isEmpty { return }
        Haptics.medium()
        if step < 3 {
            step += 1
        } else {
            store.completeOnboarding(
                username: username.trimmingCharacters(in: .whitespaces),
                belt: belt,
                stripes: stripes,
                gym: gym.trimmingCharacters(in: .whitespaces)
            )
        }
    }
}

#Preview {
    OnboardingView()
        .environment(AppStore())
}
