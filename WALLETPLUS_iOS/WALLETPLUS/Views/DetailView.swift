// File: walletplus/Views/DetailView.swift

import SwiftUI
import SafariServices

// SafariView 래퍼
struct SafariView: UIViewControllerRepresentable {
    let url: URL

    func makeUIViewController(context: Context) -> SFSafariViewController {
        SFSafariViewController(url: url)
    }

    func updateUIViewController(_ uiViewController: SFSafariViewController, context: Context) {}
}

struct DetailView: View {
    @State private var showPrivacy = false

    var body: some View {
        NavigationView {
            Form {
                // ── 앱 정보 섹션
                Section(header: Text("앱 정보")) {
                    if let info = Bundle.main.infoDictionary {
                        let version = info["CFBundleShortVersionString"] as? String ?? "-"
                        let build   = info["CFBundleVersion"] as? String ?? "-"
                        HStack {
                            Text("앱 버전")
                            Spacer()
                            Text(version)
                                .foregroundColor(.secondary)
                        }
                        HStack {
                            Text("빌드 넘버")
                            Spacer()
                            Text(build)
                                .foregroundColor(.secondary)
                        }
                    } else {
                        Text("버전 정보를 불러올 수 없습니다")
                            .foregroundColor(.secondary)
                    }
                }

                // ── 정책 & 피드백 섹션
                Section(header: Text("지원")) {
                    // 인스타그램 (외부 Safari)
                    if let url = URL(string: "http://instagram.com/walletplus.official") {
                            Link(destination: url) {
                                HStack {
                                    Text("인스타그램")
                                        .foregroundColor(.primary)
                                    Spacer()
                                    Text("walletplus.official")
                                        .foregroundColor(.secondary)
                                    Image(systemName: "arrow.up.right")
                                        .foregroundColor(.secondary)
                                }
                            }
                        }

                    // 개인정보처리방침 (앱 내 Safari)
                    Button {
                        showPrivacy = true
                    } label: {
                        HStack {
                            Text("개인정보처리방침")
                                .foregroundColor(.primary)
                            Spacer()
                            Image(systemName: "arrow.up.right")
                                .foregroundColor(.secondary)
                        }
                    }
                    .sheet(isPresented: $showPrivacy) {
                        if let url = URL(string: "http://gbnam453.dothome.co.kr/policy/privacy/walletplus.html") {
                            SafariView(url: url)
                        }
                    }

                    // 의견 보내기 (메일)
                    if let mailto = URL(string: "mailto:gbnam453@gmail.com") {
                        Link(destination: mailto) {
                            HStack {
                                Text("의견 보내기")
                                    .foregroundColor(.primary)
                                Spacer()
                                Image(systemName: "arrow.up.right")
                                    .foregroundColor(.secondary)
                            }
                        }
                    }
                }

                // ── “gbnam” 이니셜
                Section {
                    HStack {
                        Spacer()
                        Text("gbnam")
                            .font(.footnote)
                            .foregroundColor(.secondary)
                        Spacer()
                    }
                }
                .listRowBackground(Color(.systemGroupedBackground))
            }
            .background(Color(.systemGroupedBackground).ignoresSafeArea())
            .navigationTitle("설정")
            .navigationBarTitleDisplayMode(.large)
        }
    }
}
