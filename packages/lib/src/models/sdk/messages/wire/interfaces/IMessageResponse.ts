import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"

/**
 * @summary Discord message response.
 * @description Carries Discord field names and preserves optional fields on reduced responses.
 */
interface IMessageResponse extends Readonly<Record<string, unknown>> {
    /**
     * @summary Resource ID.
     * @description Snowflake supplied by Discord.
     */
    readonly id: Snowflake
    /**
     * @summary Containing channel.
     * @description Snowflake of the channel or thread that contains the message.
     */
    readonly channel_id: Snowflake
    /**
     * @summary Author wire data.
     * @description Can describe a webhook identity instead of an account.
     */
    readonly author: IPartialUserResponse
    /**
     * @summary Webhook ID.
     * @description Present when Discord identifies the message as webhook-generated.
     */
    readonly webhook_id?: Snowflake
    /** @summary Mentioned profiles. @description May include guild member data alongside the user wire fields. */
    readonly mentions?: readonly (IPartialUserResponse & { readonly member?: Readonly<Record<string, unknown>> })[]
    /**
     * @summary Message text.
     * @description Discord can redact response content based on message content access.
     */
    readonly content?: string
    /**
     * @summary Attachment metadata.
     * @description Supplies the attachment descriptors for this message.
     */
    readonly attachments?: readonly Readonly<Record<string, unknown>>[]
    /**
     * @summary Rich embeds.
     * @description Contains message embed data in Discord field names.
     */
    readonly embeds?: readonly Readonly<Record<string, unknown>>[]
    /**
     * @summary Message components.
     * @description Layouts and controls in their display order.
     */
    readonly components?: readonly Readonly<Record<string, unknown>>[]
    /**
     * @summary Poll data.
     * @description Contains information about the message poll when present.
     */
    readonly poll?: Readonly<Record<string, unknown>>
    /**
     * @summary Message flags.
     * @description Bitfield combining Discord message flags.
     */
    readonly flags?: number
    /**
     * @summary Pin state.
     * @description Indicates whether the message is pinned.
     */
    readonly pinned?: boolean
    /**
     * @summary Creation timestamp.
     * @description ISO 8601 timestamp supplied by Discord.
     */
    readonly timestamp?: string
    /**
     * @summary Edit timestamp.
     * @description Null when the message has never been edited.
     */
    readonly edited_timestamp?: string | null
    /**
     * @summary Message reference.
     * @description Identifies the source message or channel when Discord supplies a reference.
     */
    readonly message_reference?: Readonly<Record<string, unknown>>
    /**
     * @summary Referenced data.
     * @description Null means the target was deleted, while absence means Discord omitted the data.
     */
    readonly referenced_message?: IMessageResponse | null
    /**
     * @summary Mentioned role IDs.
     * @description Contains Discord snowflakes of mentioned roles.
     */
    readonly mention_roles?: readonly Snowflake[]
    /**
     * @summary Everyone mention.
     * @description Indicates whether the message includes an everyone mention.
     */
    readonly mention_everyone?: boolean
    /**
     * @summary Reaction summaries.
     * @description Includes counts and current-user state if Discord supplies them.
     */
    readonly reactions?: readonly Readonly<Record<string, unknown>>[]
    /**
     * @summary Forwarded messages.
     * @description Contains partial message snapshots without author identities.
     */
    readonly message_snapshots?: readonly Readonly<{ readonly message: Readonly<Record<string, unknown>> }>[]
}

export type { IMessageResponse }
