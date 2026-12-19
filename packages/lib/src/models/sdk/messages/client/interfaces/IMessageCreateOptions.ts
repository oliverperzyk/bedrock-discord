import type { Poll } from "../../../../../sdk/builders/message/polls/Poll"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IMessageEditOptions } from "./IMessageEditOptions"

/**
 * @summary Channel message creation input.
 * @description Accepts message builders alongside raw embed and component data.
 */
interface IMessageCreateOptions {
    /**
     * @summary Message text.
     * @description Discord can redact response content based on message content access.
     */
    readonly content?: string
    /**
     * @summary Rich embeds.
     * @description Contains message embed data in Discord field names.
     */
    readonly embeds?: NonNullable<IMessageEditOptions["embeds"]>
    /**
     * @summary Message components.
     * @description Layouts and controls in their display order.
     */
    readonly components?: NonNullable<IMessageEditOptions["components"]>
    /**
     * @summary Mention parsing policy.
     * @description Applies when Discord parses message content or component text.
     */
    readonly allowedMentions?: NonNullable<IMessageEditOptions["allowedMentions"]>
    /**
     * @summary Attachment metadata.
     * @description Supplies the attachment descriptors for this message.
     */
    readonly attachments?: NonNullable<IMessageEditOptions["attachments"]>
    /**
     * @summary Files to upload.
     * @description Includes the original bytes and each file’s multipart metadata.
     */
    readonly files?: IMessageEditOptions["files"]
    /**
     * @summary Message flags.
     * @description Bitfield combining Discord message flags.
     */
    readonly flags?: number
    /**
     * @summary Sticker IDs.
     * @description Selects stickers on creation or clears them when converting an edit to Components V2.
     */
    readonly stickerIds?: readonly Snowflake[]
    /**
     * @summary Poll data.
     * @description Contains information about the message poll when present.
     */
    readonly poll?: Poll | Readonly<Record<string, unknown>>
    /**
     * @summary Text to speech.
     * @description Requests text-to-speech delivery if permitted.
     */
    readonly tts?: boolean
    /**
     * @summary Message nonce.
     * @description Client-selected value for identifying a send.
     */
    readonly nonce?: string | number
    /**
     * @summary Nonce deduplication.
     * @description Asks Discord to deduplicate recent sends with the same nonce.
     */
    readonly enforceNonce?: boolean
}

export type { IMessageCreateOptions }
