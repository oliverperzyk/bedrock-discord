import type { AutoModerationRuleEventType } from "../../base/enums/AutoModerationRuleEventType"
import type { AutoModerationRuleTriggerType } from "../../base/enums/AutoModerationRuleTriggerType"
import type { AutoModerationActionBody } from "./AutoModerationActionBody"
import type { AutoModerationRuleEditBody } from "./AutoModerationRuleEditBody"

/**
 * @summary JSON body for creating an Auto Moderation rule.
 * @description Requires the rule name, event, trigger, and actions in addition to the optional write fields.
 */
type AutoModerationRuleCreateBody = AutoModerationRuleEditBody & {
    /**
     * @summary Rule name.
     * @description Sets the label required when creating a rule.
     */
    readonly name: string
    /**
     * @summary Rule event.
     * @description Determines when Discord evaluates the rule.
     */
    readonly event_type: AutoModerationRuleEventType
    /**
     * @summary Rule trigger.
     * @description Sets the trigger that is fixed after creation.
     */
    readonly trigger_type: AutoModerationRuleTriggerType
    /**
     * @summary Rule actions.
     * @description Lists the actions configured on creation.
     */
    readonly actions: readonly AutoModerationActionBody[]
}

export type { AutoModerationRuleCreateBody }
