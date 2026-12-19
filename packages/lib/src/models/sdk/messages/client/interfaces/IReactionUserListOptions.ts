import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary ReactionUserList options.
 * @description Pages through normal or burst reaction users.
 */
interface IReactionUserListOptions {
    /**
     * @summary Page size.
     * @description Caps the results returned in a single request.
     */
    readonly limit?: number
    /**
     * @summary Forward cursor.
     * @description Selects entries newer than the supplied cursor.
     */
    readonly after?: Snowflake
    /**
     * @summary Reaction type.
     * @description Selects normal reactions with 0 or burst reactions with 1.
     */
    readonly type?: 0 | 1
}

export type { IReactionUserListOptions }
