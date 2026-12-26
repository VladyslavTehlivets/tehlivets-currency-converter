# Decisions · tehlivets-currency-converter-9

These are architect-role decisions under the standing directives. Vlad did not make them in this session.

| Date | Decision | Why |
|---|---|---|
| 2026-12-22 | The branch starts from `origin/base-functionality`. | No remote item branch existed. It is the default branch. |
| 2026-12-22 | The gutter becomes 16px and the island side 32px. | The skill test asserts a 358px header and a 32px side at 390px. 18px and 34px fail it. |
| 2026-12-22 | The island gets a 420px cap, centred. | The skill sets it. It binds only on a landscape phone. |
| 2026-12-22 | `tab-bar-room` uses 8px, not 18px. | The skill sets island plus float plus 8px. The footer test still guards it. |
| 2026-12-22 | The tab label stays 12px and the mark 20px. | 12px is the smallest product text token. The skill test does not check them. |
| 2026-12-22 | The product keeps its token names. | The skill allows a mapping. A rename adds churn and no user value. |
| 2026-12-22 | `E2E_BASE_URL` points the suite at a deployed host. | The item asks for the test on the live dev host. The local server must not start then. |
| 2026-12-22 | ADR 0011 amends ADR 0010. ADR 0010 stays as written. | An accepted ADR keeps its record. The new measures get their own ADR. |
