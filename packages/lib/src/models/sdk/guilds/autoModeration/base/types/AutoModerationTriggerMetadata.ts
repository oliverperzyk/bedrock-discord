import type { AutoModerationRuleTriggerType } from "../enums/AutoModerationRuleTriggerType"
import type { IAutoModerationTriggerFields } from "../interfaces/IAutoModerationTriggerFields"

import type { AutoModerationTriggerFieldsByType } from "./AutoModerationTriggerFieldsByType"

/**
 * @summary Metadata for an Auto Moderation trigger.
 * @description Selects the fields supported by a trigger and rules out fields from other trigger variants.
 * @typeParam T - Trigger type, or all supported triggers when omitted.
 */
type AutoModerationTriggerMetadata<T extends AutoModerationRuleTriggerType = AutoModerationRuleTriggerType> = {
    [Trigger in T]: Pick<IAutoModerationTriggerFields, AutoModerationTriggerFieldsByType[Trigger]> & {
        readonly [
            Field in Exclude<keyof IAutoModerationTriggerFields, AutoModerationTriggerFieldsByType[Trigger]>
        ]?: never
    }
}[T]

export type { AutoModerationTriggerMetadata }
