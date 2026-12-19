import type { Snowflake } from "../../../../data/snowflakes/types/Snowflake"
import type { AutoModerationRuleEventType } from "../../base/enums/AutoModerationRuleEventType"
import type { IAutoModerationTriggerMetadataBody } from "../interfaces/IAutoModerationTriggerMetadataBody"
import type { AutoModerationActionBody } from "./AutoModerationActionBody"

/**
 * @summary JSON body for modifying an Auto Moderation rule.
 * @description Carries only mutable Discord fields. Audit reasons are sent separately as a header.
 */
type AutoModerationRuleEditBody = {
    /**
     * @summary Rule name.
     * @description Changes the rule's label if supplied.
     */
    readonly name?: string
    /**
     * @summary Rule event.
     * @description Selects when the existing trigger should be evaluated.
     */
    readonly event_type?: AutoModerationRuleEventType
    /**
     * @summary Trigger metadata.
     * @description Carries the supplied settings for the existing trigger.
     */
    readonly trigger_metadata?: IAutoModerationTriggerMetadataBody
    /**
     * @summary Rule actions.
     * @description Replaces the configured actions when present.
     */
    readonly actions?: readonly AutoModerationActionBody[]
    /**
     * @summary Rule state.
     * @description Sends an explicit on or off value when supplied.
     */
    readonly enabled?: boolean
    /**
     * @summary Exempt role IDs.
     * @description Sends a complete replacement array when present.
     */
    readonly exempt_roles?: readonly Snowflake[]
    /**
     * @summary Exempt channel IDs.
     * @description Sends a complete replacement array when present.
     */
    readonly exempt_channels?: readonly Snowflake[]
}

export type { AutoModerationRuleEditBody }
