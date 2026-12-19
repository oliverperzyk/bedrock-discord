import type { IMessageCreateOptions } from "../../../messages/client/interfaces/IMessageCreateOptions"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Webhook execution payload.
 * @description Supports identity overrides and optional creation of a forum or media thread.
 */
interface IExecuteWebhookMessagePayload extends Omit<IMessageCreateOptions, "stickerIds" | "nonce" | "enforceNonce"> {
    readonly username?: string
    readonly avatarUrl?: string
    readonly threadName?: string
    readonly appliedTags?: readonly Snowflake[]
}

export type { IExecuteWebhookMessagePayload }
