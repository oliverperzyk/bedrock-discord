import type { AutoModerationRuleEventType } from "../../base/enums/AutoModerationRuleEventType"
import type { AutoModerationAction } from "../../base/types/AutoModerationAction"
import type { AutoModerationTriggerMetadata } from "../../base/types/AutoModerationTriggerMetadata"
import type { IAutoModerationRuleWriteOptions } from "../interfaces/IAutoModerationRuleWriteOptions"

/**
 * @summary Options for editing an Auto Moderation rule.
 * @description Only supplied fields are sent to Discord. Event, actions, and metadata must be compatible with the rule's existing trigger.
 */
type AutoModerationRuleEditOptions = IAutoModerationRuleWriteOptions & {
    /**
     * @summary Fixed trigger type.
     * @description Discord assigns the trigger during creation and the edit body omits it.
     */
    readonly triggerType?: never
    /**
     * @summary Rule event.
     * @description Replaces the event with one compatible with the existing trigger.
     */
    readonly eventType?: AutoModerationRuleEventType
    /**
     * @summary Trigger changes.
     * @description Sends only supplied metadata fields for the existing trigger.
     */
    readonly triggerMetadata?: AutoModerationTriggerMetadata
    /**
     * @summary Rule actions.
     * @description Replaces the complete list of actions when supplied.
     */
    readonly actions?: readonly AutoModerationAction[]
}

export type { AutoModerationRuleEditOptions }
