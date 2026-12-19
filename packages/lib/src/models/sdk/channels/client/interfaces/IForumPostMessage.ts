import type { IMessageCreateOptions } from "../../../messages/client/interfaces/IMessageCreateOptions"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Starter message for a forum or media post.
 * @description Nested Discord create-message data uses wire field names for message payload interoperability.
 */
interface IForumPostMessage extends Pick<IMessageCreateOptions, "allowedMentions" | "stickerIds"> {
    /**
     * @summary Message contents.
     * @description Initial text of the thread.
     */
    readonly content?: string

    /**
     * @summary Message embeds.
     * @description Rich embeds attached to the starter message.
     */
    readonly embeds?: readonly Readonly<Record<string, unknown>>[]

    /**
     * @summary Allowed mentions.
     * @description Controls which mentions Discord can parse in the starter message.
     */
    readonly allowed_mentions?: Readonly<Record<string, unknown>>

    /**
     * @summary Message components.
     * @description Serialized components attached to the starter message.
     */
    readonly components?: IMessageCreateOptions["components"]

    /**
     * @summary Stickers.
     * @description IDs of guild stickers to send with the message.
     */
    readonly sticker_ids?: readonly Snowflake[]

    /**
     * @summary Attachment metadata.
     * @description Can include IDs and descriptions corresponding to uploaded files.
     */
    readonly attachments?: readonly Readonly<Record<string, unknown>>[]

    /**
     * @summary Message flags.
     * @description Flags supported by Discord's forum or media starter message.
     */
    readonly flags?: number
}

export type { IForumPostMessage }
