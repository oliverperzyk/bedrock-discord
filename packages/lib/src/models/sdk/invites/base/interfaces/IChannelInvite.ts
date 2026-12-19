import type { IChannelInviteChannel } from "./IChannelInviteChannel"
import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"

/**
 * @summary Channel invite response.
 * @description Discord returns invite metadata on channel invite listing and can return it on creation.
 */
interface IChannelInvite {
    /**
     * @summary Invite type.
     * @description Distinguishes guild and group DM invites.
     */
    readonly type: number

    /**
     * @summary Invite code.
     * @description Identifies the invite when it is redeemed.
     */
    readonly code: string

    /**
     * @summary Destination channel.
     * @description Discord returns a reduced channel payload.
     */
    readonly channel: IChannelInviteChannel | null

    /**
     * @summary Destination guild.
     * @description Raw partial guild payload when this is a guild invite.
     */
    readonly guild?: Readonly<Record<string, unknown>>

    /**
     * @summary Inviter.
     * @description Raw user payload for the creator when available.
     */
    readonly inviter?: IPartialUserResponse

    /**
     * @summary Expiration.
     * @description ISO 8601 timestamp or null for a non-expiring invite.
     */
    readonly expires_at?: string | null

    /**
     * @summary Use count.
     * @description Number of times the invite has been redeemed.
     */
    readonly uses?: number

    /**
     * @summary Use limit.
     * @description Zero for unlimited uses.
     */
    readonly max_uses?: number

    /**
     * @summary Maximum age.
     * @description Seconds the invite remains valid, or zero for no expiration.
     */
    readonly max_age?: number

    /**
     * @summary Temporary membership.
     * @description Specifies whether the invite grants temporary guild membership.
     */
    readonly temporary?: boolean

    /**
     * @summary Creation time.
     * @description ISO 8601 timestamp included with invite metadata.
     */
    readonly created_at?: string

    /**
     * @summary Voice invite target.
     * @description Indicates a stream or embedded application.
     */
    readonly target_type?: number

    /**
     * @summary Stream participant.
     * @description Raw user payload for a stream invitation.
     */
    readonly target_user?: IPartialUserResponse

    /**
     * @summary Embedded application.
     * @description Raw partial application payload for an activity invitation.
     */
    readonly target_application?: Readonly<Record<string, unknown>>
}

export type { IChannelInvite }
