// ocr.swift — doc chu tren khung hinh bang Vision (VNRecognizeTextRequest).
// Dung: ocr <thu-muc-khung>   -> in JSON ra stdout.
import Foundation
import Vision
import AppKit

func lines(in url: URL) -> [[String: Any]] {
    guard let img = NSImage(contentsOf: url),
          let tiff = img.tiffRepresentation,
          let bmp = NSBitmapImageRep(data: tiff),
          let cg = bmp.cgImage else { return [] }
    let req = VNRecognizeTextRequest()
    req.recognitionLevel = .accurate
    req.usesLanguageCorrection = false
    req.recognitionLanguages = ["en-US", "vi-VN"]
    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    do { try handler.perform([req]) } catch { return [] }
    var out: [[String: Any]] = []
    for obs in (req.results ?? []) {
        guard let top = obs.topCandidates(1).first else { continue }
        let b = obs.boundingBox
        out.append([
            "text": top.string,
            "conf": Double(top.confidence),
            // doi sang toa do pixel, goc tren trai
            "x": Double(b.origin.x) * Double(cg.width),
            "y": (1.0 - Double(b.origin.y) - Double(b.height)) * Double(cg.height),
            "w": Double(b.width) * Double(cg.width),
            "h": Double(b.height) * Double(cg.height),
        ])
    }
    return out
}

let args = CommandLine.arguments
guard args.count > 1 else {
    FileHandle.standardError.write("dung: ocr <thu-muc-khung>\n".data(using: .utf8)!)
    exit(2)
}
let dir = URL(fileURLWithPath: args[1])
let files = (try? FileManager.default.contentsOfDirectory(atPath: args[1]))?
    .filter { $0.hasSuffix(".png") || $0.hasSuffix(".jpg") }.sorted() ?? []

var frames: [[String: Any]] = []
for f in files {
    frames.append(["file": f, "lines": lines(in: dir.appendingPathComponent(f))])
}
let payload: [String: Any] = ["dir": args[1], "frames": frames]
let data = try JSONSerialization.data(withJSONObject: payload, options: [])
FileHandle.standardOutput.write(data)
