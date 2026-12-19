import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"

/**
 * @summary Discord message response.
 * @description Carries Discord field names and preserves optional fields on reduced responses.
 */
interface IMessageResponse extends Readonly<Record<string, unknown>> {
    readonly id: Snowflake
    readonly channel_id: Snowflake
    readonly author: IPartialUserResponse
    readonly webhook_id?: Snowflake
    /** @summary Mentioned profiles. @description May include guild member data alongside the user wire fields. */
    readonly mentions?: readonly (IPartialUserResponse & { readonly member?: Readonly<Record<string, unknown>> })[]
    readonly content?: string
    readonly attachments?: readonly Readonly<Record<string, unknown>>[]
    readonly embeds?: readonly Readonly<Record<string, unknown>>[]
    readonly components?: readonly Readonly<Record<string, unknown>>[]
    readonly poll?: Readonly<Record<string, unknown>>
    readonly flags?: number
    readonly pinned?: boolean
    readonly timestamp?: string
    readonly edited_timestamp?: string | null
    readonly message_reference?: Readonly<Record<string, unknown>>
    readonly referenced_message?: IMessageResponse | null
    readonly mention_roles?: readonly Snowflake[]
    readonly mention_everyone?: boolean
    readonly reactions?: readonly Readonly<Record<string, unknown>>[]
    readonly message_snapshots?: readonly Readonly<{ readonly message: Readonly<Record<string, unknown>> }>[]
}

export type { IMessageResponse }
