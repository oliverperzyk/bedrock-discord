import type { IMessageCreateOptions } from "./IMessageCreateOptions"

/**
 * @summary MessageReply options.
 * @description Controls the reply reference and whether to notify the original author.
 */
interface IMessageReplyOptions extends IMessageCreateOptions {
    /**
     * @summary Missing target behavior.
     * @description Defaults to failing the send if the reply target is missing.
     */
    readonly failIfNotExists?: boolean
    /**
     * @summary Reply author notification.
     * @description Defaults to suppressing the reply ping.
     */
    readonly mentionAuthor?: boolean
}

export type { IMessageReplyOptions }
