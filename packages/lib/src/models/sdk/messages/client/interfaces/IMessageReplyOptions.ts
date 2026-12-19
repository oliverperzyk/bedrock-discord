import type { IMessageCreateOptions } from "./IMessageCreateOptions"

/**
 * @summary MessageReply options.
 * @description Controls the reply reference and whether to notify the original author.
 */
interface IMessageReplyOptions extends IMessageCreateOptions {
    readonly failIfNotExists?: boolean
    readonly mentionAuthor?: boolean
}

export type { IMessageReplyOptions }
