import type { Message } from "../../../../../sdk/messages/Message"

/**
 * @summary MessagePin page.
 * @description Contains hydrated messages, pin timestamps, and Discord’s pagination state.
 */
interface IMessagePinPage {
    readonly items: readonly { readonly pinnedAt: string; readonly message: Message }[]
    readonly hasMore: boolean
}

export type { IMessagePinPage }
