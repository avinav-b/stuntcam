// SPDX-License-Identifier: Apache-2.0
// The e2e fixture's app: the back camera through AVCaptureMetadataOutput, and one label (accessibility id `payload`)
// that shows "qr <text>" for the last QR code it read, else what it is waiting for.
import AVFoundation
import SwiftUI

final class Scanner: NSObject, ObservableObject, AVCaptureMetadataOutputObjectsDelegate {
    @Published var payload = "waiting for camera access"
    private let session = AVCaptureSession()
    private let queue = DispatchQueue(label: "camera")

    func start() {
        AVCaptureDevice.requestAccess(for: .video) { granted in
            guard granted else {
                return self.show("no camera access")
            }
            self.queue.async { self.run() }
        }
    }

    private func run() {
        guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let input = try? AVCaptureDeviceInput(device: device), session.canAddInput(input) else {
            return show("no camera")
        }
        let output = AVCaptureMetadataOutput()
        session.beginConfiguration()
        session.addInput(input)
        guard session.canAddOutput(output) else {
            session.commitConfiguration()
            return show("no metadata output")
        }
        session.addOutput(output)
        output.setMetadataObjectsDelegate(self, queue: .main)
        output.metadataObjectTypes = [.qr]
        session.commitConfiguration()
        session.startRunning()
        show("no QR code yet")
    }

    private func show(_ text: String) {
        DispatchQueue.main.async {
            if !self.payload.hasPrefix("qr ") {
                self.payload = text
            }
        }
    }

    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput objects: [AVMetadataObject],
                        from connection: AVCaptureConnection) {
        for case let code as AVMetadataMachineReadableCodeObject in objects {
            if let text = code.stringValue {
                payload = "qr " + text
            }
        }
    }
}

@main
struct E2EApp: App {
    @StateObject private var scanner = Scanner()

    var body: some Scene {
        WindowGroup {
            Text(scanner.payload)
                .accessibilityIdentifier("payload")
                .padding()
                .onAppear { scanner.start() }
        }
    }
}
