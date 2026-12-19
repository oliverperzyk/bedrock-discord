import type { BaseComponent } from "../../../../../sdk/builders/components/base/BaseComponent"
import type { IUploadFile } from "../../../client/interfaces/IUploadFile"
import type { IAllowedMentions } from "./IAllowedMentions"

/**
 * @summary Channel message edit input.
 * @description Omission preserves fields. Explicit empty collections clear editable collections.
 */
interface IMessageEditOptions {
    readonly content?: string | null
    readonly embeds?: readonly Readonly<Record<string, unknown>>[] | null
    readonly components?: readonly (BaseComponent | Readonly<Record<string, unknown>>)[] | null
    readonly flags?: number | null
    readonly allowedMentions?: IAllowedMentions | null
    readonly attachments?: readonly Readonly<Record<string, unknown>>[] | null
    readonly stickerIds?: readonly []
    readonly poll?: null
    readonly files?: readonly IUploadFile[]
}

export type { IMessageEditOptions }
