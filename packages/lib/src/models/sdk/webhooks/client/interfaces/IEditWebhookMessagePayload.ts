import type { IMessageEditOptions } from "../../../messages/client/interfaces/IMessageEditOptions"

/**
 * @summary JSON body for editing a webhook message.
 * @description Payload for `PATCH /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}`. Fields can be omitted. New files require an explicit list of retained attachments.
 */
interface IEditWebhookMessagePayload {
    /**
     * @summary Message text.
     * @description Up to 2000 characters, or `null` to clear when allowed.
     */
    readonly content?: string | null

    /**
     * @summary Embed objects.
     * @description Up to 10 rich embeds as plain JSON objects until an Embed builder exists.
     */
    readonly embeds?: ReadonlyArray<Record<string, unknown>> | null

    /**
     * @summary Message flags bitfield.
     * @description Discord allows `SUPPRESS_EMBEDS` and `IS_COMPONENTS_V2` on this endpoint.
     */
    readonly flags?: number | null

    /**
     * @summary Allowed mentions.
     * @description Plain allowed-mentions object until a dedicated builder exists.
     */
    readonly allowedMentions?: Record<string, unknown> | null

    /**
     * @summary Message components.
     * @description Component builders serialized with `toJSON()`, or `null` to clear when allowed.
     */
    readonly components?: IMessageEditOptions["components"]

    /**
     * @summary Attachment metadata.
     * @description Partial attachment objects listing files to keep after the edit. Does not upload new file bytes.
     */
    readonly attachments?: ReadonlyArray<Record<string, unknown>> | null

    /** @summary Files to upload. @description Sends named file parts alongside the JSON edit. */
    readonly files?: IMessageEditOptions["files"]

    /**
     * @summary Poll object.
     * @description Preserves the legacy nullable field. Discord only supports adding a poll on deferred interaction edits.
     * @deprecated Use a poll when executing the webhook.
     */
    readonly poll?: Record<string, unknown> | null
}

export type { IEditWebhookMessagePayload }
