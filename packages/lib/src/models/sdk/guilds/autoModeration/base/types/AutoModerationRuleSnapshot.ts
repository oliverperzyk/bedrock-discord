import type { Snowflake } from "../../../../data/snowflakes/types/Snowflake"
import type { AutoModerationRuleEventType } from "../enums/AutoModerationRuleEventType"
import type { AutoModerationRuleTriggerType } from "../enums/AutoModerationRuleTriggerType"
import type { AutoModerationAction } from "./AutoModerationAction"
import type { AutoModerationTriggerMetadata } from "./AutoModerationTriggerMetadata"

/**
 * @summary Mapped Auto Moderation rule data.
 * @description Represents one Discord response in SDK field names. Narrowing triggerType also narrows triggerMetadata.
 */
type AutoModerationRuleSnapshot = {
    /**
     * @summary Rule ID.
     * @description Identifies the rule returned by Discord.
     */
    readonly id: Snowflake
    /**
     * @summary Owning guild ID.
     * @description Scopes item operations to the guild that owns this rule.
     */
    readonly guildId: Snowflake
    /**
     * @summary Creator ID.
     * @description Identifies the user who created the rule.
     */
    readonly creatorId: Snowflake
    /**
     * @summary Rule name.
     * @description Displays the label assigned to the rule in Discord.
     */
    readonly name: string
    /**
     * @summary Rule event.
     * @description Indicates when Discord evaluates the rule.
     */
    readonly eventType: AutoModerationRuleEventType
    /**
     * @summary Configured actions.
     * @description Lists the actions Discord performs on a match.
     */
    readonly actions: readonly AutoModerationAction[]
    /**
     * @summary Rule state.
     * @description Reports whether the rule is active.
     */
    readonly enabled: boolean
    /**
     * @summary Exempt role IDs.
     * @description Identifies roles excluded from the rule.
     */
    readonly exemptRoles: readonly Snowflake[]
    /**
     * @summary Exempt channel IDs.
     * @description Identifies channels excluded from the rule.
     */
    readonly exemptChannels: readonly Snowflake[]
} & {
    [Trigger in AutoModerationRuleTriggerType]: {
        /**
         * @summary Rule trigger.
         * @description Selects the kind of content the rule evaluates.
         */
        readonly triggerType: Trigger
        /**
         * @summary Trigger metadata.
         * @description Exposes the criteria supported by this trigger.
         */
        readonly triggerMetadata: AutoModerationTriggerMetadata<Trigger>
    }
}[AutoModerationRuleTriggerType]

export type { AutoModerationRuleSnapshot }
