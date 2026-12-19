import type { Snowflake } from "../../../../data/snowflakes/types/Snowflake"
import type { IAutoModerationTriggerMetadataBody } from "../interfaces/IAutoModerationTriggerMetadataBody"
import type { AutoModerationRuleCreateBody } from "./AutoModerationRuleCreateBody"

/**
 * @summary Discord's Auto Moderation rule response.
 * @description Adds resource identity and server-resolved fields to the shared wire rule shape.
 */
type AutoModerationRuleResponse = AutoModerationRuleCreateBody & {
    /**
     * @summary Rule ID.
     * @description Identifies the resource assigned by Discord.
     */
    readonly id: Snowflake
    /**
     * @summary Guild ID.
     * @description Identifies the owning guild for response validation.
     */
    readonly guild_id: Snowflake
    /**
     * @summary Creator ID.
     * @description Identifies the account that created the rule.
     */
    readonly creator_id: Snowflake
    /**
     * @summary Resolved trigger metadata.
     * @description Carries Discord's metadata for the active trigger.
     */
    readonly trigger_metadata: IAutoModerationTriggerMetadataBody
    /**
     * @summary Resolved enabled state.
     * @description Reflects the rule state returned by Discord.
     */
    readonly enabled: boolean
    /**
     * @summary Resolved role exemptions.
     * @description Returns all exempt role IDs, including an empty array.
     */
    readonly exempt_roles: readonly Snowflake[]
    /**
     * @summary Resolved channel exemptions.
     * @description Returns all exempt channel IDs, including an empty array.
     */
    readonly exempt_channels: readonly Snowflake[]
}

export type { AutoModerationRuleResponse }
