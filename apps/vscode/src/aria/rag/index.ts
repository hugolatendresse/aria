/**
 * Aria RAG (Retrieval-Augmented Generation) service for actuarial documents.
 *
 * Ported to the monorepo/SDK architecture (Stage 2). The old vscode-coupled
 * `tool.ts` wrapper is intentionally dropped — tool registration and per-request
 * context injection now live in the `aria-actuarial` AgentExtension plugin.
 */
export { RagService } from "./RagService"
export { formatRagContext, mightBenefitFromActuarialContext } from "./ragFormatter"
export type {
	RagChildChunk,
	RagIndex,
	RagParentChunk,
	RagQuantizationParams,
	RagSearchResult,
	RagServiceConfig,
} from "./types"
export {
	cosineSimilarity,
	cosineSimilarityQuantized,
	dotProduct,
	euclideanDistance,
	normalize,
	quantizeVector,
} from "./vectorMath"
