import fs from "node:fs"
import path from "node:path"

const extensionRoot = path.join(import.meta.dirname, "..")
const indexPath = path.join(extensionRoot, "dist", "actuarial-index.json")
const ragServicePath = path.join(extensionRoot, "src", "aria", "rag", "RagService.ts")
const HEADER_BYTES = 512

function fail(message) {
	console.error(`${message}\nGenerate it with: python rag/export_index.py --rebuild --quantize`)
	process.exit(1)
}

function readExpectedModel() {
	const source = fs.readFileSync(ragServicePath, "utf8")
	const model = source.match(/GEMINI_EMBEDDING_MODEL\s*=\s*"([^"]+)"/)?.[1]
	if (!model) {
		throw new Error(`Could not read GEMINI_EMBEDDING_MODEL from ${ragServicePath}.`)
	}
	return model
}

function readIndexModel() {
	const buffer = Buffer.alloc(HEADER_BYTES)
	const fd = fs.openSync(indexPath, "r")
	try {
		const bytesRead = fs.readSync(fd, buffer, 0, HEADER_BYTES, 0)
		return buffer.toString("utf8", 0, bytesRead).match(/"embedding_model"\s*:\s*"(?:models\/)?([^"]+)"/)?.[1]
	} finally {
		fs.closeSync(fd)
	}
}

if (process.env.SKIP_ACTUARIAL_INDEX_CHECK !== "true") {
	if (!fs.existsSync(indexPath)) {
		fail(`Missing RAG index at ${indexPath}.`)
	}
	const expectedModel = readExpectedModel()
	const indexModel = readIndexModel()
	if (indexModel !== expectedModel) {
		fail(`RAG index at ${indexPath} uses ${indexModel ?? "an unknown model"}, expected ${expectedModel}.`)
	}
}
