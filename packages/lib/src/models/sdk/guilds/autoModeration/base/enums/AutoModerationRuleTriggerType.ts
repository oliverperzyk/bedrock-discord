/**
 * @summary AutoModerationRuleTriggerType.
 * @description Discord trigger discriminators and their supported metadata.
 */
enum AutoModerationRuleTriggerType {
    /**
     * @summary Keyword filter.
     * @description Checks message content against configured keywords and regex patterns.
     */
    Keyword = 1,

    /**
     * @summary Spam filter.
     * @description Uses Discord's generic spam detection.
     */
    Spam = 3,

    /**
     * @summary Keyword preset filter.
     * @description Checks message content against Discord's built-in word sets.
     */
    KeywordPreset = 4,

    /**
     * @summary Mention spam filter.
     * @description Checks unique user and role mentions and can detect mention raids.
     */
    MentionSpam = 5,

    /**
     * @summary Member profile filter.
     * @description Checks member profiles against configured keywords and regex patterns.
     */
    MemberProfile = 6,
}

export { AutoModerationRuleTriggerType }
