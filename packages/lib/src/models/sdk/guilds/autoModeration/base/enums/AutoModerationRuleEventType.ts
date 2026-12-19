/**
 * @summary AutoModerationRuleEventType.
 * @description Discord events that can cause an Auto Moderation rule to run.
 */
enum AutoModerationRuleEventType {
    /**
     * @summary Message send.
     * @description Checks a message when a member sends or edits it.
     */
    MessageSend = 1,

    /**
     * @summary Member update.
     * @description Checks a member profile when the member edits it.
     */
    MemberUpdate = 2,
}

export { AutoModerationRuleEventType }
