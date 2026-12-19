import type { Message } from "../../../../../sdk/messages/Message"

/**
 * @summary MessagePin page.
 * @description Contains hydrated messages, pin timestamps, and Discord’s pagination state.
 */
interface IMessagePinPage {
    /**
     * @summary Pin entries.
     * @description Includes each pin’s timestamp and hydrated message.
     */
    readonly items: readonly { readonly pinnedAt: string; readonly message: Message }[]
    /**
     * @summary More pins.
     * @description Discord indicates whether an older page is available.
     */
    readonly hasMore: boolean
}

export type { IMessagePinPage }
