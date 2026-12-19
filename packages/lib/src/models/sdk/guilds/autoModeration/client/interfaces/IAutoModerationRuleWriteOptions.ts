import type { Snowflake } from "../../../../data/snowflakes/types/Snowflake"

/**
 * @summary Fields shared by Auto Moderation writes.
 * @description Omit a field to let Discord apply the endpoint's default behavior.
 */
interface IAutoModerationRuleWriteOptions {
    /**
     * @summary Rule name.
     * @description Sets the display name for the rule.
     */
    readonly name?: string

    /**
     * @summary Rule state.
     * @description Sends an explicit enabled or disabled state when present.
     */
    readonly enabled?: boolean

    /**
     * @summary Exempt role IDs.
     * @description Replaces the role exemptions with up to 20 IDs. An empty array clears them.
     */
    readonly exemptRoles?: readonly Snowflake[]

    /**
     * @summary Exempt channel IDs.
     * @description Replaces the channel exemptions with up to 50 IDs. An empty array clears them.
     */
    readonly exemptChannels?: readonly Snowflake[]

    /**
     * @summary Audit-log reason.
     * @description Passes a plain-text reason to the REST client for header encoding.
     */
    readonly reason?: string
}

export type { IAutoModerationRuleWriteOptions }
