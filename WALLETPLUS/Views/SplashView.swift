// File: walletplus/Views/SplashView.swift
import SwiftUI

struct SplashView: View {
    @State private var showHome = false

    var body: some View {
        ZStack {
            if showHome {
                // 2초 후, 페이드 전환으로 홈뷰를 보여줍니다
                HomeView()
                    .transition(.opacity.animation(.easeInOut(duration: 0.3)))
            } else {
                // 스플래시 배경
                Color("#0097ff")
                    .ignoresSafeArea()

                // 중앙에 고정된 아이콘
                Image("AppIcon_Splash")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 200, height: 200)
            }
        }
        .onAppear {
            // 2초 뒤 홈 화면으로 페이드 전환
            DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                withAnimation {
                    showHome = true
                }
            }
        }
    }
}
