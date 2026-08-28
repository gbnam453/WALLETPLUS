// File: walletplus/Views/HomeView.swift
import SwiftUI

struct MemberItem: Identifiable {
    let id = UUID()
    let brand: String
    let type: String
    let bgColor: Color
    let fgColor: Color
}

struct HomeView: View {
    @State private var showDetail = false   // 모달 제어용

    let members: [MemberItem] = [
        MemberItem(brand: "KT",         type: "kt",          bgColor: Color("#2cbbb6"),    fgColor: .white),
        MemberItem(brand: "SKT",        type: "skt",         bgColor: Color("#3617CE"),    fgColor: .white),
        MemberItem(brand: "LG U+",      type: "uplus",       bgColor: Color("#E9047C"),    fgColor: .white),
        MemberItem(brand: "GS25",       type: "gs25",        bgColor: Color("#007CFF"),    fgColor: .white),
        MemberItem(brand: "CU",         type: "cu",          bgColor: Color("#592681"),    fgColor: .white),
        MemberItem(brand: "세븐일레븐", type: "7eleven",     bgColor: Color("#168633"),    fgColor: .white),
        MemberItem(brand: "이마트24",   type: "emart24",     bgColor: Color("#4E5051"),    fgColor: .white),
        MemberItem(brand: "메가박스",   type: "megabox",     bgColor: Color("#342567"),    fgColor: .white),
        MemberItem(brand: "CGV",        type: "cgv",         bgColor: Color("#ED3124"),    fgColor: .white),
        MemberItem(brand: "롯데시네마", type: "lottecinema", bgColor: Color("#FFFFFF"),    fgColor: .black),
        MemberItem(brand: "빽다방",     type: "paik",        bgColor: Color("#001F60"),    fgColor: .white),
        MemberItem(brand: "메가MGC커피", type: "megacoffee",  bgColor: Color("#FED700"),    fgColor: .black),
        MemberItem(brand: "코스트코",   type: "costco",      bgColor: Color("#2A669F"),    fgColor: .white),
        MemberItem(brand: "L.POINT",    type: "lpoint",      bgColor: Color("#0091FF"),    fgColor: .white),
        MemberItem(brand: "해피포인트", type: "happypoint",  bgColor: Color("#0D0F85"),    fgColor: .white),
        MemberItem(brand: "CJ ONE",     type: "cjone",       bgColor: Color("#1C1825"),    fgColor: .white),
        MemberItem(brand: "OK캐쉬백",   type: "okcashbag",   bgColor: Color("#FFFFFF"),    fgColor: .black),
        MemberItem(brand: "월렛플러스", type: "customblue",  bgColor: Color("#0097FF"),    fgColor: .white),
        MemberItem(brand: "월렛플러스", type: "customwhite", bgColor: Color("#FFFFFF"),    fgColor: .black)
    ]

    var body: some View {
        NavigationView {
            ScrollView {
                LazyVStack(spacing: 16) {
                    ForEach(members) { item in
                        NavigationLink(destination: destinationView(for: item)) {
                            MembershipCardView(
                                brand: item.brand,
                                type: item.type,
                                bgColor: item.bgColor,
                                fgColor: item.fgColor
                            )
                        }
                        .buttonStyle(PlainButtonStyle())
                        .padding(.horizontal, 16)
                    }
                }
                .padding(.vertical, 16)
            }
            .background(Color(.systemGray6))
            .navigationBarTitle("월렛플러스", displayMode: .large)
            // 툴바에 버튼 추가
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button {
                        showDetail = true
                    } label: {
                        Image(systemName: "gearshape")
                            .font(.system(size: 18))
                            .foregroundColor(.blue)
                    }
                }
            }
            // DetailView를 모달로 겹쳐 띄우기
            .sheet(isPresented: $showDetail) {
                DetailView()
            }
        }
        .background(Color(.systemGray6))
        .edgesIgnoringSafeArea(.all)
    }

    @ViewBuilder
    private func destinationView(for item: MemberItem) -> some View {
        switch item.type {
        case "customblue", "customwhite":
            CustomMembershipAddView(type: item.type)
        default:
            MembershipAddView(type: item.type, brand: item.brand)
        }
    }
}

struct HomeView_Previews: PreviewProvider {
    static var previews: some View {
        HomeView()
    }
}
