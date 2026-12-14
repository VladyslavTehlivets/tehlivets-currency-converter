# Decisions · tehlivets-currency-converter-7

These are architect-role decisions under the standing directives. Vlad did not make them in this session.

| Date | Decision | Why |
|---|---|---|
| 2026-12-14 | "How it works" counts as an app section. The tab bar has three tabs: Convert, Rates, How it works. | It is a top-level destination in `PRIMARY_LINKS`. The portfolio rule needs at least three sections. |
| 2026-12-14 | No `More` tab. Sign-in stays a footer link. | No fourth destination exists. A tab with one item adds a tap and no value. |
| 2026-12-14 | A chip means "the rate names this currency". | Any wider meaning is conversion logic. It belongs behind the API. |
| 2026-12-14 | Chips show on phones only. | The item keeps desktop unchanged. |
| 2026-12-14 | Full-screen cards are the result receipt and the rate-add form. No swipe. | No screen holds an accept or reject decision. |
| 2026-12-14 | The phone boundary is 768px. The tablet range keeps the current header. | The item names 768px. The current header already switches at 768px. |
| 2026-12-14 | The branch starts from `origin/base-functionality`. | No remote item branch existed. It is the default branch. |
