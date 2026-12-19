import type { Message } from "../../../../../sdk/messages/Message"
import type { IChannel } from "../../../channels/base/interfaces/IChannel"
import type { IThreadMember } from "../../../channels/base/interfaces/IThreadMember"

/**
 * @summary Guild message search result.
 * @description Separates a populated response from a request waiting on Discord’s index.
 */
type MessageSearchResult =
    | { readonly status: "indexing"; readonly retryAfter: number; readonly documentsIndexed?: number }
    | {
          readonly status: "ready"
          readonly messages: readonly (readonly Message[])[]
          readonly totalResults: number
          readonly doingDeepHistoricalIndex: boolean
          readonly documentsIndexed?: number
          readonly threads?: readonly IChannel[]
          readonly members?: readonly IThreadMember[]
      }

export type { MessageSearchResult }
