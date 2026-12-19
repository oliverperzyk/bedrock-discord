import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Mention parsing options.
 * @description Lets callers select automatic mention parsing or explicitly allow accounts and roles.
 */
interface IAllowedMentions {
    readonly parse?: readonly ("roles" | "users" | "everyone")[]
    readonly roles?: readonly Snowflake[]
    readonly users?: readonly Snowflake[]
    readonly repliedUser?: boolean
}

export type { IAllowedMentions }
