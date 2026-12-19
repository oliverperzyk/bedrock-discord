import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Mention parsing options.
 * @description Lets callers select automatic mention parsing or explicitly allow accounts and roles.
 */
interface IAllowedMentions {
    /**
     * @summary Automatic mention kinds.
     * @description An empty list disables all automatic mention parsing.
     */
    readonly parse?: readonly ("roles" | "users" | "everyone")[]
    /**
     * @summary Allowed role IDs.
     * @description Allows explicit role mentions without enabling all role mentions.
     */
    readonly roles?: readonly Snowflake[]
    /**
     * @summary Allowed user IDs.
     * @description Allows explicit user mentions without enabling all user mentions.
     */
    readonly users?: readonly Snowflake[]
    /**
     * @summary Reply ping.
     * @description Controls whether a reply may notify its original author.
     */
    readonly repliedUser?: boolean
}

export type { IAllowedMentions }
