import SwiftUI
import WebKit

@main
struct AKHSSPracticeApp: App {
    var body: some Scene { WindowGroup { TestLibrary() } }
}

struct TestLibrary: View {
    var body: some View {
        NavigationStack {
            List {
                Section {
                    VStack(alignment: .leading, spacing: 10) {
                        Image(systemName: "graduationcap.fill").font(.largeTitle).foregroundStyle(.cyan)
                        Text("Build confidence, one test at a time.").font(.title2.bold())
                        Text("Choose a practice day to begin. Keep this screen open during your test; leaving a test resets the attempt.").foregroundStyle(.secondary)
                    }.padding(.vertical, 12)
                }
                Section("Your practice tests") {
                    ForEach(1...10, id: \.self) { day in
                        NavigationLink {
                            TestScreen(day: day)
                        } label: {
                            HStack(spacing: 16) {
                                Text(String(format: "%02d", day)).font(.title3.monospacedDigit().bold()).foregroundStyle(.teal)
                                VStack(alignment: .leading, spacing: 3) {
                                    Text("Day \(day)").font(.headline)
                                    Text("AKHSS mock test").font(.subheadline).foregroundStyle(.secondary)
                                }.padding(.vertical, 5)
                            }
                        }
                    }
                }
                Section {
                    Text("Internet is required for the original tests’ styling and fonts. Test content is included in the app. Day numbers follow your filenames.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("AKHSS Practice")
        }.tint(.teal)
    }
}

final class TestScreenState: ObservableObject {
    @Published var showLeave = false
}

struct TestScreen: View {
    let day: Int
    @Environment(\.dismiss) private var dismiss
    @StateObject private var screenState = TestScreenState()
    var body: some View {
        TestWebView(day: day)
            .navigationTitle("Day \(day)")
            .navigationBarTitleDisplayMode(.inline)
            .navigationBarBackButtonHidden()
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button { screenState.showLeave = true } label: { Label("Tests", systemImage: "chevron.left") }
                }
            }
            .confirmationDialog("Leave this test? Your current attempt will be reset.", isPresented: $screenState.showLeave, titleVisibility: .visible) {
                Button("Leave test", role: .destructive) { dismiss() }
                Button("Keep practicing", role: .cancel) { }
            }
    }
}

struct TestWebView: UIViewControllerRepresentable {
    let day: Int
    func makeUIViewController(context: Context) -> TestController { TestController(day: day) }
    func updateUIViewController(_ controller: TestController, context: Context) { }
}

final class TestController: UIViewController, WKUIDelegate, WKScriptMessageHandler {
    private let day: Int
    private var webView: WKWebView!
    init(day: Int) { self.day = day; super.init(nibName: nil, bundle: nil) }
    required init?(coder: NSCoder) { fatalError("init(coder:) is not supported") }

    override func loadView() {
        let config = WKWebViewConfiguration()
        // The page owns its test logic. Route its PDF buttons to iOS printing.
        let bridge = """
        window.print = function() { window.webkit.messageHandlers.printTest.postMessage('print'); };
        window.downloadAsPDF = window.print;
        window.exportToPDF = window.print;
        """
        config.userContentController.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        config.userContentController.add(WeakMessageHandler(self), name: "printTest")
        webView = WKWebView(frame: .zero, configuration: config)
        webView.uiDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = .systemBackground
        view = webView
        if let url = Bundle.main.url(forResource: "day-\(day)", withExtension: "html", subdirectory: "Tests") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        } else {
            webView.loadHTMLString("<h1>Test unavailable</h1><p>Return to the library and choose another day.</p>", baseURL: nil)
        }
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "printTest", presentedViewController == nil else { return }
        let printer = UIPrintInteractionController.shared
        let info = UIPrintInfo(dictionary: nil)
        info.jobName = "AKHSS Day \(day)"
        info.outputType = .general
        printer.printInfo = info
        printer.printFormatter = webView.viewPrintFormatter()
        printer.present(animated: true, completionHandler: nil)
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: "AKHSS Practice", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: "AKHSS Practice", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "Continue", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}

final class WeakMessageHandler: NSObject, WKScriptMessageHandler {
    weak var delegate: WKScriptMessageHandler?
    init(_ delegate: WKScriptMessageHandler) { self.delegate = delegate }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(userContentController, didReceive: message)
    }
}
