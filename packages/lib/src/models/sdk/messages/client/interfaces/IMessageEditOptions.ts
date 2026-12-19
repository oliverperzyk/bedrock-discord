import type { BaseComponent } from "../../../../../sdk/builders/components/base/BaseComponent"
import type { IUploadFile } from "../../../client/interfaces/IUploadFile"
import type { IAllowedMentions } from "./IAllowedMentions"

/**
 * @summary Channel message edit input.
 * @description Omission preserves fields. Explicit empty collections clear editable collections.
 */
interface IMessageEditOptions {
    /**
     * @summary Message text.
     * @description Discord can redact response content based on message content access.
     */
    readonly content?: string | null
    /**
     * @summary Rich embeds.
     * @description Contains message embed data in Discord field names.
     */
    readonly embeds?: readonly Readonly<Record<string, unknown>>[] | null
    /**
     * @summary Message components.
     * @description Layouts and controls in their display order.
     */
    readonly components?: readonly (BaseComponent | Readonly<Record<string, unknown>>)[] | null
    /**
     * @summary Message flags.
     * @description Bitfield combining Discord message flags.
     */
    readonly flags?: number | null
    /**
     * @summary Mention parsing policy.
     * @description Applies when Discord parses message content or component text.
     */
    readonly allowedMentions?: IAllowedMentions | null
    /**
     * @summary Attachment metadata.
     * @description Supplies the attachment descriptors for this message.
     */
    readonly attachments?: readonly Readonly<Record<string, unknown>>[] | null
    /**
     * @summary Sticker IDs.
     * @description Selects stickers on creation or clears them when converting an edit to Components V2.
     */
    readonly stickerIds?: readonly []
    /**
     * @summary Poll data.
     * @description Contains information about the message poll when present.
     */
    readonly poll?: null
    /**
     * @summary Files to upload.
     * @description Includes the original bytes and each file’s multipart metadata.
     */
    readonly files?: readonly IUploadFile[]
}

export type { IMessageEditOptions }
