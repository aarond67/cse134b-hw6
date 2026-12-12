# Code review for HW6 Question 5

**Excerpt:** Copy `readCommit()` from the top of `src/scripts/repo-update.js`.

**Assignment prompt:** Review this code from my portfolio for maintainability. Suppose another developer needs to change or extend it next month. Identify one thing that already makes it easy to maintain and suggest one specific improvement. Explain the benefit, one tradeoff, and how I could verify that the behavior still works. Base your review on the code I shared, and tell me if you need more context.

## Review

I would keep `readCommit()` separate. It turns GitHub's nested response into four values the interface needs: the subject, date, short SHA, and link. If the response changes, there is one place to look instead of checking each DOM update.

`Date.parse()` will accept some strings that aren't timestamps in GitHub's expected format. Check the expected format as well as whether it parses. That would make the API assumption explicit and reject bad values before display. The tradeoff is that the check needs to change if GitHub starts returning another valid format. Test it with a live response, a date-only string, and a malformed value. I'd need the caller to verify whether the invalid response reaches the retry state and keeps any existing commit on screen.
