import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary ReactionUserList options.
 * @description Pages through normal or burst reaction users.
 */
interface IReactionUserListOptions {
    readonly limit?: number
    readonly after?: Snowflake
    readonly type?: 0 | 1
}

export type { IReactionUserListOptions }
