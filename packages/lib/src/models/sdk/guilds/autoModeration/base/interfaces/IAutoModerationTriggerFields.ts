import type { AutoModerationRuleKeywordPresetType } from "../enums/AutoModerationRuleKeywordPresetType"

/**
 * @summary Auto Moderation trigger fields.
 * @description Defines the SDK field names shared by the trigger-specific metadata variants.
 */
interface IAutoModerationTriggerFields {
    /**
     * @summary Configured keywords.
     * @description Accepts up to 1000 keywords or phrases of up to 60 characters, including Discord wildcards.
     */
    readonly keywordFilter?: readonly string[]

    /**
     * @summary Configured regex patterns.
     * @description Accepts up to 10 Rust-flavored pattern strings of up to 260 characters, without JavaScript delimiters or flags.
     */
    readonly regexPatterns?: readonly string[]

    /**
     * @summary Keyword presets.
     * @description Selects Discord-maintained word sets for a keyword preset rule.
     */
    readonly presets?: readonly AutoModerationRuleKeywordPresetType[]

    /**
     * @summary Allowed phrases.
     * @description Exempts matching phrases of up to 60 characters. Keyword and profile rules allow 100 entries and preset rules allow 1000.
     */
    readonly allowList?: readonly string[]

    /**
     * @summary Mention limit.
     * @description Sets the maximum number of unique role and user mentions in a message, up to 50.
     */
    readonly mentionTotalLimit?: number

    /**
     * @summary Mention raid protection.
     * @description Enables or disables Discord's automatic mention raid detection.
     */
    readonly mentionRaidProtectionEnabled?: boolean
}

export type { IAutoModerationTriggerFields }
