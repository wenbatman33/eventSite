// 用 macOS 內建的 Vision 主體擷取，把照片裡的人物去背成透明 PNG。
// 只做遮罩，不重畫、不修改人物像素，適合處理已取得授權的實拍素材。
// 用法：swift scripts/cutout_subject.swift <輸入圖> <輸出 PNG>
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else {
	print("用法：swift cutout_subject.swift <輸入圖> <輸出 PNG>")
	exit(2)
}
let inputURL = URL(fileURLWithPath: args[1])
let outputURL = URL(fileURLWithPath: args[2])

guard let image = CIImage(contentsOf: inputURL) else {
	print("讀不到圖片：\(args[1])")
	exit(1)
}

let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: image)
do {
	try handler.perform([request])
	guard let result = request.results?.first else {
		print("找不到主體")
		exit(1)
	}
	// 所有主體合成一張，已套用遮罩、維持原圖尺寸
	let buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: false)
	let output = CIImage(cvPixelBuffer: buffer)
	let context = CIContext()
	guard let space = CGColorSpace(name: CGColorSpace.sRGB) else { exit(1) }
	try context.writePNGRepresentation(of: output, to: outputURL, format: .RGBA8, colorSpace: space)
	print("主體數量 \(result.allInstances.count)，已輸出 \(args[2])")
} catch {
	print("去背失敗：\(error)")
	exit(1)
}
