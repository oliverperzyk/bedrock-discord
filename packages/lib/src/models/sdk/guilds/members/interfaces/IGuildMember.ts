import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"

/**
 * @summary GuildMember.
 * @description Typed Discord guild resource data or request parameters.
 */
interface IGuildMember {
    /**
     * @summary Discord user when included.
     * @description Carries the embedded public user payload when Discord supplies it.
     */
    readonly user?: IPartialUserResponse

    /**
     * @summary Guild nickname.
     * @description Value for nick in this contract.
     */
    readonly nick?: string | null

    /**
     * @summary Guild avatar hash.
     * @description Value for avatar in this contract.
     */
    readonly avatar?: string | null

    /**
     * @summary Guild banner hash.
     * @description Value for banner in this contract.
     */
    readonly banner?: string | null

    /**
     * @summary Assigned role IDs.
     * @description Value for roles in this contract.
     */
    readonly roles: readonly Snowflake[]

    /**
     * @summary Join timestamp.
     * @description Value for joined_at in this contract.
     */
    readonly joined_at: string | null

    /**
     * @summary Boost start time.
     * @description Value for premium_since in this contract.
     */
    readonly premium_since?: string | null

    /**
     * @summary Server deafened state.
     * @description Value for deaf in this contract.
     */
    readonly deaf: boolean

    /**
     * @summary Server muted state.
     * @description Value for mute in this contract.
     */
    readonly mute: boolean

    /**
     * @summary Guild member flags.
     * @description Value for flags in this contract.
     */
    readonly flags: number

    /**
     * @summary Membership screening state.
     * @description Value for pending in this contract.
     */
    readonly pending?: boolean

    /**
     * @summary Context-specific permissions.
     * @description Value for permissions in this contract.
     */
    readonly permissions?: string

    /**
     * @summary Timeout expiry.
     * @description Value for communication_disabled_until in this contract.
     */
    readonly communication_disabled_until?: string | null
}
export type { IGuildMember }
