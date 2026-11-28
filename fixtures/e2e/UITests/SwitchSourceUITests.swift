// SPDX-License-Identifier: Apache-2.0
// Switches the camera mid-test with packaging/xcuitest/Stuntcam.swift: a qr: source set before launch, one switched
// live (spaces and non-ASCII text, percent-encoded on the way), and an image from this test bundle (qr.png, a QR code
// of "from the test bundle", made by tools/mkqr.swift before the build). The app must read each one back.
import XCTest

final class SwitchSourceUITests: XCTestCase {
    func testSwitchSourceMidTest() throws {
        let env = ProcessInfo.processInfo.environment
        print("e2e runner SIMCAM_CONTROL=\(env["SIMCAM_CONTROL"] ?? "-") SIMULATOR_UDID=\(env["SIMULATOR_UDID"] ?? "-")")
        defer { try? Stuntcam.source("scene") }

        try Stuntcam.source("qr:before launch")
        let app = XCUIApplication()
        app.launch()
        allowCameraIfAsked()
        expectPayload(app, "qr before launch")

        try Stuntcam.source("qr:switched live: ✓ 100%")
        expectPayload(app, "qr switched live: ✓ 100%")

        let image = try XCTUnwrap(Bundle(for: Self.self).path(forResource: "qr", ofType: "png"))
        try Stuntcam.source("image:" + image)
        expectPayload(app, "qr from the test bundle")
    }

    // the grant before the run normally answers this; if the alert shows anyway, allow it
    private func allowCameraIfAsked() {
        let alert = XCUIApplication(bundleIdentifier: "com.apple.springboard").alerts.firstMatch
        guard alert.waitForExistence(timeout: 3) else {
            return
        }
        print("e2e camera alert shown: \(alert.label)")
        for name in ["Allow", "OK"] where alert.buttons[name].exists {
            return alert.buttons[name].tap()
        }
    }

    private func expectPayload(_ app: XCUIApplication, _ text: String, file: StaticString = #filePath,
                               line: UInt = #line) {
        let label = app.staticTexts["payload"]
        let shown = XCTNSPredicateExpectation(predicate: NSPredicate(format: "label == %@", text), object: label)
        let ok = XCTWaiter().wait(for: [shown], timeout: 15) == .completed
        print("e2e payload want=\(text) got=\(label.exists ? label.label : "-")")
        XCTAssertTrue(ok, "the app shows \(label.exists ? label.label : "nothing"), not \(text)", file: file, line: line)
    }
}
