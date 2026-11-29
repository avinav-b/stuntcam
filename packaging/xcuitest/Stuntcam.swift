// SPDX-License-Identifier: Apache-2.0
// Stuntcam.swift: switch stuntcam's camera picture from inside a UI test, the way `stuntcam source` does. Copy this
// file into your UI-test target. Apps that are already running pick up the change within about 250 ms.
//
//     try Stuntcam.source("qr:https://example.com/pay?id=42")
//     try Stuntcam.source("image:" + Bundle(for: Self.self).path(forResource: "receipt", ofType: "jpg")!)
//     try Stuntcam.source("scene")
//     try Stuntcam.orient("landscapeLeft")
//
// Sources: scene, image:PATH, video:PATH and qr:TEXT, as in `stuntcam source`. PATH is absolute and must be readable
// from the simulator: a file in the test bundle works. Unlike `stuntcam source`, nothing is copied, so a file in a
// privacy-protected folder (~/Documents, ~/Desktop, ~/Downloads, iCloud Drive) can't be used. The webcam source needs
// `stuntcam source webcam` on the Mac (switching away from it here leaves the camera helper to quit on its own, after
// 10 minutes unused). Orientations: portrait, upsideDown, landscapeLeft, landscapeRight, auto.
//
// How: an armed simulator gives every process SIMCAM_CONTROL, the path of a file on the Mac that the camera polls.
// This writes its source= or orientation= line, keeps the other lines, and takes the same lock as the stuntcam command.
import Foundation

enum Stuntcam {
    enum Failure: Error, CustomStringConvertible {
        case notArmed
        case badArgument(String)
        case io(String)

        var description: String {
            switch self {
            case .notArmed:
                return "stuntcam: this simulator isn't armed (no SIMCAM_CONTROL in the test runner, or `stuntcam down` "
                    + "since). Arm it with `stuntcam up` and run the tests with `stuntcam exec -- xcodebuild test …`"
            case .badArgument(let what):
                return "stuntcam: \(what)"
            case .io(let what):
                return "stuntcam: \(what)"
            }
        }
    }

    /// Shows `spec` in every app on this simulator, now and at later launches.
    static func source(_ spec: String) throws {
        if spec == "scene" {
            return try set("source", spec)
        }
        if spec.hasPrefix("image:") || spec.hasPrefix("video:") {
            let path = String(spec.dropFirst(6))
            var isDirectory: ObjCBool = false
            guard path.hasPrefix("/"), FileManager.default.fileExists(atPath: path, isDirectory: &isDirectory),
                  !isDirectory.boolValue, let file = FileHandle(forReadingAtPath: path) else {
                throw Failure.badArgument("\(spec): the simulator can't read that file (give an absolute path, "
                    + "not in ~/Documents, ~/Desktop, ~/Downloads or iCloud Drive)")
            }
            try? file.close()
            return try set("source", spec)
        }
        guard spec.hasPrefix("qr:") else {
            throw Failure.badArgument("\(spec): the source must be scene, image:PATH, video:PATH or qr:TEXT")
        }

        let text = Array(spec.dropFirst(3).utf8)
        guard !text.isEmpty, text.count <= 2331 else {
            throw Failure.badArgument("the qr: text is \(text.count) bytes; a QR code holds 1 to 2331")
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

    /// Sets the virtual device orientation (UIDevice names, any case), or `auto`.
    static func orient(_ orientation: String) throws {
        let names = ["portrait": "portrait", "upsidedown": "upsideDown", "portraitupsidedown": "upsideDown",
                     "landscapeleft": "landscapeLeft", "landscaperight": "landscapeRight", "auto": "auto"]
        guard let name = names[orientation.lowercased()] else {
            throw Failure.badArgument("\(orientation): use portrait, upsideDown, landscapeLeft, landscapeRight or auto")
        }
        try set("orientation", name)
    }

    private static func set(_ key: String, _ value: String) throws {
        // `stuntcam down` removes `current` next to the control file, and apps launched after it get no camera
        guard let path = ProcessInfo.processInfo.environment["SIMCAM_CONTROL"], !path.isEmpty,
              FileManager.default.fileExists(atPath: (path as NSString).deletingLastPathComponent + "/current") else {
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
