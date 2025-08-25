import SwiftUI
import PassKit
import CoreImage.CIFilterBuiltins

struct MembershipAddView: View {
    let type: String
    let brand: String

    @State private var name: String = ""
    @State private var cardNumber: String = ""
    @State private var format: String = "code128"
    @State private var isLoading = false
    @State private var showErrorAlert = false
    @State private var errorMessage = ""

    @State private var displayFormatStyle = "group4"
    @State private var customDisplayCardNumber = ""

    private let ciContext = CIContext()
    private let filter128 = CIFilter.code128BarcodeGenerator()
    private let filterQR = CIFilter.qrCodeGenerator()
    private let filterPDF = CIFilter.pdf417BarcodeGenerator()
    private let filterAztec = CIFilter.aztecCodeGenerator()

    private var displayCardNumber: String {
        switch displayFormatStyle {
        case "plain":
            return cardNumber
        case "group8":
            return cardNumber.replacingOccurrences(
                of: "(.{8})(?!$)",
                with: "$1 ",
                options: .regularExpression
            )
        case "custom":
            return customDisplayCardNumber
        default:
            return cardNumber.replacingOccurrences(
                of: "(.{4})(?!$)",
                with: "$1 ",
                options: .regularExpression
            )
        }
    }

    private var barcodeCIImage: CIImage? {
        guard !cardNumber.isEmpty else { return nil }
        let data = cardNumber.data(using: .ascii) ?? Data()
        switch format {
        case "qr":
            filterQR.message = data
            return filterQR.outputImage
        case "pdf417":
            filterPDF.message = data
            return filterPDF.outputImage
        case "aztec":
            filterAztec.message = data
            return filterAztec.outputImage
        default:
            filter128.message = data
            return filter128.outputImage
        }
    }

    private func makeBarcodeImage() -> Image {
        guard
            let ciImage = barcodeCIImage,
            let cgImage = ciContext.createCGImage(ciImage, from: ciImage.extent)
        else {
            return Image(systemName: "xmark.octagon").resizable()
        }
        return Image(uiImage: UIImage(cgImage: cgImage)).resizable()
    }

    private var isFormValid: Bool {
        !name.trimmingCharacters(in: .whitespaces).isEmpty &&
        !cardNumber.trimmingCharacters(in: .whitespaces).isEmpty
    }

    var body: some View {
        VStack(spacing: 0) {
            Form {
                Section(header: Text("정보 입력")) {
                    TextField("이름", text: $name)
                        .submitLabel(.done)
                    TextField("카드번호", text: $cardNumber)
                        .keyboardType(.numberPad)
                        .submitLabel(.done)
                }

                Section(header: Text("바코드 설정")) {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("바코드 형식")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                        Picker("형식", selection: $format) {
                            Text("Code128").tag("code128")
                            Text("QR").tag("qr")
                            Text("PDF417").tag("pdf417")
                            Text("Aztec").tag("aztec")
                        }
                        .pickerStyle(.segmented)
                    }
                    .padding(.vertical, 4)

                    VStack(alignment: .leading, spacing: 12) {
                        Text("카드번호 표시 방식")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                        Picker("카드번호 표시 형식", selection: $displayFormatStyle) {
                            Text("4자리씩").tag("group4")
                            Text("8자리씩").tag("group8")
                            Text("붙여쓰기").tag("plain")
                            Text("사용자 정의").tag("custom")
                        }
                        .pickerStyle(.segmented)
                    }

                    if displayFormatStyle == "custom" {
                        TextField("표시용 카드번호 직접 입력", text: $customDisplayCardNumber)
                            .submitLabel(.done)
                    }

                    if !cardNumber.isEmpty {
                        VStack {
                            makeBarcodeImage()
                                .interpolation(.none)
                                .scaledToFit()
                                .frame(height: 120)
                            Text(displayCardNumber)
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                    }
                }
            }
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    Spacer()
                    Button("완료") {
                        UIApplication.shared.sendAction(
                            #selector(UIResponder.resignFirstResponder),
                            to: nil, from: nil, for: nil
                        )
                    }
                    .foregroundColor(.blue)
                }
            }

            Spacer()

            Text("월렛플러스에서 제공하는 \(brand) 멤버십은 \(brand)에서 공식적으로 제공하는 멤버십이 아니기 때문에 인식에 문제가 생기거나 이용에 제한이 있을 수 있어요")
                .font(.footnote)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 16)
                .padding(.bottom, 8)

            // ✅ PKAddPassButton 사용 (탭 시 유효성 체크 후 Alert)
            AddPassButtonView(
                isEnabled: true,               // 항상 터치 가능하게 두고
                action: addPass                // 내부에서 유효성 검사로 Alert 처리
            )
            .frame(height: 44)
            .padding(.horizontal, 16)
            .padding(.bottom, 16)
        }
        .navigationTitle("\(brand) 멤버십")
        .navigationBarTitleDisplayMode(.inline)
        .alert("오류", isPresented: $showErrorAlert) {
            Button("확인", role: .cancel) {}
        } message: {
            Text(errorMessage)
        }
    }

    private func addPass() {
        // ⛔️ 필수값 미입력 시 Alert
        if !isFormValid {
            errorMessage = "멤버십 정보를 모두 입력해주세요."
            showErrorAlert = true
            return
        }

        isLoading = true

        let queryName = name.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let viewQRFormat: String
        switch displayFormatStyle {
        case "group4": viewQRFormat = "group4"
        case "group8": viewQRFormat = "group8"
        case "plain":  viewQRFormat = "plain"
        case "custom": viewQRFormat = customDisplayCardNumber
        default:       viewQRFormat = "group4"
        }

        guard let url = URL(string:
            "http://gbnam453.iptime.org:21021/pass" +
            "?passtype=\(type)" +
            "&username=\(queryName)" +
            "&cardnumber=\(cardNumber)" +
            "&qrformat=\(format)" +
            "&viewqrformat=\(viewQRFormat.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")"
        ) else {
            errorMessage = "잘못된 URL입니다."
            showErrorAlert = true
            isLoading = false
            return
        }

        URLSession.shared.dataTask(with: url) { data, response, err in
            DispatchQueue.main.async {
                isLoading = false
                if let err = err {
                    errorMessage = "서버와 연결할 수 없어요.\n\(err.localizedDescription)"
                    showErrorAlert = true
                    return
                }
                if let http = response as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
                    errorMessage = "서버 오류 (\(http.statusCode))"
                    showErrorAlert = true
                    return
                }
                guard let data = data else {
                    errorMessage = "서버와 연결할 수 없어요. (빈 응답)"
                    showErrorAlert = true
                    return
                }
                do {
                    let pass = try PKPass(data: data)
                    if let addVC = PKAddPassesViewController(pass: pass),
                       let root = UIApplication.shared.windows.first?.rootViewController {
                        root.present(addVC, animated: true)
                    } else {
                        errorMessage = "패스를 열 수 없어요."
                        showErrorAlert = true
                    }
                } catch {
                    errorMessage = "패스 생성에 실패했어요.\n\(error.localizedDescription)"
                    showErrorAlert = true
                }
            }
        }.resume()
    }
}

// MARK: - PKAddPassButton SwiftUI 래퍼
private struct AddPassButtonView: UIViewRepresentable {
    let isEnabled: Bool
    let action: () -> Void

    func makeCoordinator() -> Coordinator {
        Coordinator(action: action)
    }

    func makeUIView(context: Context) -> PKAddPassButton {
        let button = PKAddPassButton(addPassButtonStyle: .black)
        // 고정 크기를 주어 레이아웃 이슈(Invalid frame dimension) 예방
        button.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            button.heightAnchor.constraint(greaterThanOrEqualToConstant: 44)
        ])
        // 탭 제스처로 SwiftUI 액션 연결
        let tap = UITapGestureRecognizer(target: context.coordinator, action: #selector(Coordinator.tapped))
        button.addGestureRecognizer(tap)
        // 항상 터치 가능하게 유지 (내부에서 유효성 체크/알림 처리)
        button.isEnabled = true
        return button
    }

    func updateUIView(_ uiView: PKAddPassButton, context: Context) {
        // 심사 권고 버튼 스타일만 유지, 비활성화는 내부 로직으로 처리
        uiView.isEnabled = true
    }

    final class Coordinator: NSObject {
        let action: () -> Void
        init(action: @escaping () -> Void) { self.action = action }
        @objc func tapped() { action() }
    }
}
