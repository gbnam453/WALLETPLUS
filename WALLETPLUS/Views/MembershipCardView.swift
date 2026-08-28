// File: walletplus/Views/MembershipCardView.swift
import SwiftUI

struct MembershipCardView: View {
    let brand: String
    let type: String
    let bgColor: Color
    let fgColor: Color

    var body: some View {
        VStack(spacing: 4) {
            HStack {
                Image("logo_\(type)")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 160, height: 50)
                Spacer()
                HStack(spacing: 4) {
                    Text("추가하기")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(fgColor)
                    Image(systemName: "chevron.right")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundColor(fgColor.opacity(0.8))
                }
            }
            .padding(.top, 4)
            .padding(.horizontal, 16)

            Image("strip_\(type)")
                .resizable()
                .scaledToFit()
                .frame(height: 100)
                .clipped()
                .padding(.horizontal, 16)
                .padding(.bottom, 16)   // ← 여기서 하단 여백을 늘림

            Spacer(minLength: 2)
        }
        .background(bgColor)
        .cornerRadius(12)
        .shadow(color: Color.black.opacity(0.1), radius: 4, x: 0, y: 2)
        .padding(.vertical, 2)
        .animation(nil, value: bgColor)
        .transaction { $0.disablesAnimations = true }
    }
}
