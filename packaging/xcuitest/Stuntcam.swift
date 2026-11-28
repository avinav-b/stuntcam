// SPDX-License-Identifier: Apache-2.0
// Stuntcam.swift: switch stuntcam's camera picture from inside a UI test, the way `stuntcam source` does. Copy this
// file into your UI-test target. Apps that are already running pick up the change within about 250 ms.
//
//     try Stuntcam.source("qr:https://example.com/pay?id=42")
//     try Stuntcam.source("image:" + Bundle(for: Self.self).path(forResource: "receipt", ofType: "jpg")!)
//     try Stuntcam.source("scene")
//     try Stuntcam.orient("landscapeLeft")
//
// Sources: scene, image:PATH, video:PATH and qr:TEXT, as in `stuntcam source`. PATH is absolute; a file in the test
// bundle works. Orientations: portrait, upsideDown, landscapeLeft, landscapeRight, auto.
//
// How: an armed simulator gives every process SIMCAM_CONTROL, the path of a file on the Mac that the camera polls.
// This writes its source= or orientation= line, keeps the other lines, and takes the same lock as the stuntcam command.
import Foundation

enum Stuntcam {
    enum Failure: Error, CustomStringConvertible {
        case notArmed
        case qrTooLong(Int)
        case io(String)

        var description: String {
            switch self {
            case .notArmed:
                return "stuntcam: SIMCAM_CONTROL isn't set in this test runner. Arm the simulator with `stuntcam up` "
                    + "and run the tests with `stuntcam exec -- xcodebuild test …`"
            case .qrTooLong(let bytes):
                return "stuntcam: the qr: text is \(bytes) bytes; a QR code holds at most 2331"
            case .io(let what):
                return "stuntcam: \(what)"
            }
        }
    }

    /// Shows `spec` in every app on this simulator, now and at later launches.
    static func source(_ spec: String) throws {
        guard spec.hasPrefix("qr:") else {
            return try set("source", spec)
        }
        let text = Array(spec.dropFirst(3).utf8)
        guard text.count <= 2331 else {
            throw Failure.qrTooLong(text.count)
        }
        // the engine reads qr: text percent-encoded: '%', space, control bytes and bytes from 0x7f up as %XX
        var encoded = "qr:"
        for byte in text {
            if byte == UInt8(ascii: "%") || byte <= UInt8(ascii: " ") || byte >= 0x7f {
                encoded += String(format: "%%%02X", byte)
            } else {
                encoded.append(Character(Unicode.Scalar(byte)))
            }
        }
        try set("source", encoded)
    }

    /// Sets the virtual device orientation (UIDevice names), or `auto`.
    static func orient(_ orientation: String) throws {
        try set("orientation", orientation)
    }

    private static func set(_ key: String, _ value: String) throws {
        guard let path = ProcessInfo.processInfo.environment["SIMCAM_CONTROL"], !path.isEmpty else {
            throw Failure.notArmed
        }
        guard !value.contains(where: \.isNewline) else {
            throw Failure.io("\(key) can't contain a line break")
        }

        let lock = open(path + ".lock", O_CREAT | O_RDWR, 0o644)
        guard lock >= 0 else {
            throw Failure.io("can't open \(path).lock: \(String(cString: strerror(errno)))")
        }
        defer { close(lock) }
        guard flock(lock, LOCK_EX) == 0 else {
            throw Failure.io("can't lock \(path).lock: \(String(cString: strerror(errno)))")
        }
        defer { flock(lock, LOCK_UN) }

        let old = (try? String(contentsOfFile: path, encoding: .utf8)) ?? ""
        var lines = old.split(whereSeparator: \.isNewline)
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { line in
                guard let equals = line.firstIndex(of: "=") else { return false }
                return line[..<equals] != key
            }
        lines.append(key + "=" + value)
        do {
            // atomic: a write to a temporary file, then a rename, so the camera never reads half a file
            try (lines.joined(separator: "\n") + "\n").write(toFile: path, atomically: true, encoding: .utf8)
        } catch {
            throw Failure.io("can't write \(path): \(error.localizedDescription)")
        }
    }
}
