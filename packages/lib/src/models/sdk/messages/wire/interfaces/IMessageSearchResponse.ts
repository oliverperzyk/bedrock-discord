import type { IChannel } from "../../../channels/base/interfaces/IChannel"
import type { IThreadMember } from "../../../channels/base/interfaces/IThreadMember"
import type { IMessageResponse } from "./IMessageResponse"

/**
 * @summary Discord search response body.
 * @description Preserves grouped matches and indexing state.
 */
interface IMessageSearchResponse {
    /**
     * @summary Historical indexing.
     * @description Indicates whether Discord is indexing older messages.
     */
    readonly doing_deep_historical_index: boolean
    /**
     * @summary Indexed document count.
     * @description Progress reported by Discord when present.
     */
    readonly documents_indexed?: number
    /**
     * @summary Approximate result count.
     * @description Can change while messages are added or deleted.
     */
    readonly total_results: number
    /**
     * @summary Grouped matches.
     * @description Preserves Discord’s nested search result arrays.
     */
    readonly messages: readonly (readonly IMessageResponse[])[]
    /**
     * @summary Matching threads.
     * @description Includes thread metadata when Discord returns it.
     */
    readonly threads?: readonly IChannel[]
    /**
     * @summary Thread memberships.
     * @description Includes returned memberships for the requesting account.
     */
    readonly members?: readonly IThreadMember[]
}

export type { IMessageSearchResponse }
