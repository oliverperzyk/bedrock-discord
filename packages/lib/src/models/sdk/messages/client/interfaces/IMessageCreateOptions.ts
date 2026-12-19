import type { Poll } from "../../../../../sdk/builders/message/polls/Poll"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IMessageEditOptions } from "./IMessageEditOptions"

/**
 * @summary Channel message creation input.
 * @description Accepts message builders alongside raw embed and component data.
 */
interface IMessageCreateOptions {
    readonly content?: string
    readonly embeds?: NonNullable<IMessageEditOptions["embeds"]>
    readonly components?: NonNullable<IMessageEditOptions["components"]>
    readonly allowedMentions?: NonNullable<IMessageEditOptions["allowedMentions"]>
    readonly attachments?: NonNullable<IMessageEditOptions["attachments"]>
    readonly files?: IMessageEditOptions["files"]
    readonly flags?: number
    readonly stickerIds?: readonly Snowflake[]
    readonly poll?: Poll | Readonly<Record<string, unknown>>
    readonly tts?: boolean
    readonly nonce?: string | number
    readonly enforceNonce?: boolean
}

export type { IMessageCreateOptions }
