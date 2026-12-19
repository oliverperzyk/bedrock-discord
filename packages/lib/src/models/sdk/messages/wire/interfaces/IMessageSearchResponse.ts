import type { IChannel } from "../../../channels/base/interfaces/IChannel"
import type { IThreadMember } from "../../../channels/base/interfaces/IThreadMember"
import type { IMessageResponse } from "./IMessageResponse"

/**
 * @summary Discord search response body.
 * @description Preserves grouped matches and indexing state.
 */
interface IMessageSearchResponse {
    readonly doing_deep_historical_index: boolean
    readonly documents_indexed?: number
    readonly total_results: number
    readonly messages: readonly (readonly IMessageResponse[])[]
    readonly threads?: readonly IChannel[]
    readonly members?: readonly IThreadMember[]
}

export type { IMessageSearchResponse }
