import type { AutoModerationActionType } from "../../base/enums/AutoModerationActionType"
import type { AutoModerationRuleEventType } from "../../base/enums/AutoModerationRuleEventType"
import type { AutoModerationRuleTriggerType } from "../../base/enums/AutoModerationRuleTriggerType"
import type { AutoModerationAction } from "../../base/types/AutoModerationAction"
import type { AutoModerationTriggerMetadata } from "../../base/types/AutoModerationTriggerMetadata"
import type { IAutoModerationRuleWriteOptions } from "../interfaces/IAutoModerationRuleWriteOptions"

/**
 * @summary Options for creating an Auto Moderation rule.
 * @description The trigger selects the required event, permitted actions, and applicable metadata. Discord defaults omitted enabled to false.
 */
type AutoModerationRuleCreateOptions = IAutoModerationRuleWriteOptions & {
    /**
     * @summary Initial rule name.
     * @description Supplies the display name required by Discord.
     */
    readonly name: string
} & {
        [Trigger in AutoModerationRuleTriggerType]: {
            /**
             * @summary New rule trigger.
             * @description Selects the metadata and actions accepted on create.
             */
            readonly triggerType: Trigger
            /**
             * @summary Rule event.
             * @description Uses the member update event for profile rules and the message event for other rules.
             */
            readonly eventType: Trigger extends AutoModerationRuleTriggerType.MemberProfile
                ? AutoModerationRuleEventType.MemberUpdate
                : AutoModerationRuleEventType.MessageSend
            /**
             * @summary Initial actions.
             * @description Lists actions supported by the selected trigger.
             */
            readonly actions: readonly Extract<
                AutoModerationAction,
                {
                    readonly type: Trigger extends AutoModerationRuleTriggerType.MemberProfile
                        ? AutoModerationActionType.BlockMemberInteraction
                        : | AutoModerationActionType.BlockMessage
                          | AutoModerationActionType.SendAlertMessage
                          | (Trigger extends
                                | AutoModerationRuleTriggerType.Keyword
                                | AutoModerationRuleTriggerType.MentionSpam
                                ? AutoModerationActionType.Timeout
                                : never)
                }
            >[]
        } & (Trigger extends AutoModerationRuleTriggerType.Spam
            ? { readonly triggerMetadata?: never }
            : { readonly triggerMetadata: AutoModerationTriggerMetadata<Trigger> })
    }[AutoModerationRuleTriggerType]

export type { AutoModerationRuleCreateOptions }
