// File: walletplus/Views/CustomMembershipAddView.swift
import SwiftUI
import PassKit
import CoreImage.CIFilterBuiltins

// SwiftUI에서 PKAddPassButton을 쓰기 위한 래퍼
private struct PKAddPassButtonView: UIViewRepresentable {
    var enabled: Bool
    var action: () -> Void
    var style: PKAddPassButtonStyle = .black

    func makeUIView(context: Context) -> PKAddPassButton {
        let button = PKAddPassButton(addPassButtonStyle: style)
        button.addAction(UIAction { _ in
            action()
        }, for: .touchUpInside)
        return button
    }

    func updateUIView(_ uiView: PKAddPassButton, context: Context) {
        uiView.isEnabled = enabled
    }
}

struct CustomMembershipAddView: View {
    /// 예: "customblue", "customwhite"
    let type: String

    @State private var customBrand: String = ""        // ✅ 멤버십 이름(브랜드명)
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
    private let filterQR  = CIFilter.qrCodeGenerator()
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
        !customBrand.trimmingCharacters(in: .whitespaces).isEmpty &&
        !name.trimmingCharacters(in: .whitespaces).isEmpty &&
        !cardNumber.trimmingCharacters(in: .whitespaces).isEmpty
    }

    var body: some View {
        VStack(spacing: 0) {
            Form {
                Section(header: Text("정보 입력")) {
                    TextField("멤버십 이름", text: $customBrand)   // ✅ 추가된 필드
                        .submitLabel(.done)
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

            // ✅ 공식 PKAddPassButton 사용 (심사 안전)
            PKAddPassButtonView(enabled: isFormValid) {
                // 입력값 검증 실패 시 안내
                guard isFormValid else {
                    errorMessage = "정보를 모두 입력해주세요."
                    showErrorAlert = true
                    return
                }
                addPass()
            }
            .frame(height: 44)
            .padding(.horizontal, 16)
            .padding(.bottom, 16)
        }
        .navigationTitle("커스텀 멤버십")
        .navigationBarTitleDisplayMode(.inline)
        .alert("오류", isPresented: $showErrorAlert) {
            Button("확인", role: .cancel) { }
        } message: {
            Text(errorMessage)
        }
    }

    private func addPass() {
        // 이중 보호
        guard isFormValid else {
            errorMessage = "정보를 모두 입력해주세요."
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

        let viewQuery  = viewQRFormat.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        let brandQuery = customBrand.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""

        guard let url = URL(string:
            "http://gbnam453.iptime.org:21021/pass" +
            "?passtype=\(type)" +
            "&username=\(queryName)" +
            "&cardnumber=\(cardNumber)" +
            "&qrformat=\(format)" +
            "&viewqrformat=\(viewQuery)" +
            "&brandName=\(brandQuery)"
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
                    errorMessage = "서버와 연결할 수 없어요.\n(\(err.localizedDescription))"
                    showErrorAlert = true
                    return
                }

                if let http = response as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
                    errorMessage = "서버 오류가 발생했어요. (HTTP \(http.statusCode))"
                    showErrorAlert = true
                    return
                }

                guard let data = data, !data.isEmpty else {
                    errorMessage = "서버 응답이 비어있어요."
                    showErrorAlert = true
                    return
                }

                do {
                    let pass = try PKPass(data: data)
                    if let addVC = PKAddPassesViewController(pass: pass),
                       let root = UIApplication.shared.windows.first?.rootViewController {
                        root.present(addVC, animated: true)
                    } else {
                        errorMessage = "Pass를 여는 데 실패했어요."
                        showErrorAlert = true
                    }
                } catch {
                    // pkpass가 아닐 때 서버에서 에러 메시지를 준 경우 표시
                    let fallback = String(data: data, encoding: .utf8)
                    if let msg = fallback, msg.count < 800 {
                        errorMessage = "Pass 생성 실패: \(msg)"
                    } else {
                        errorMessage = "Pass 생성 실패: \(error.localizedDescription)"
                    }
                    showErrorAlert = true
                }
            }
        }.resume()
    }
}

struct CustomMembershipAddView_Previews: PreviewProvider {
    static var previews: some View {
        NavigationView {
            CustomMembershipAddView(type: "customblue")
        }
    }
}
