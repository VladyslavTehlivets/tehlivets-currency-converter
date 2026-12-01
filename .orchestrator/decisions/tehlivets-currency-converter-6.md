# Decisions: tehlivets-currency-converter-6

The implementer role made these decisions on 2026-12-01.

1. Reuse: the change extends the existing compose file, its descriptor test and ADR 0007. The reuse registry search found no store persistence entry to port.
2. No archetype or domain model applies. The change is environment configuration.
3. ADR 0007 holds the amendment, as the plan states. ADR number 010 stays free.
4. Verification ran in the isolated compose project `currency-converter-item6`. It left the dev project unchanged and removed its own containers, volume and image.
5. Dev stays down until the merge. The restore steps in the plan start it from the main clone.
6. The run did not request `E2E_TEST_PASSWORD`. This item signs in to no environment, and the compose file seeds no test member.

The polisher role made these decisions on 2026-12-01, after the merge of pull request #9.

7. The fix branch closes four review notes: the TCP store check, the volume test, the web export mode and the running store.
8. A separate test database stays open. ADR 0007 names the shared store as a known limit, and the split needs a plan.
9. Hashed session ids and a purge of expired rows stay open. They change sign-in code that this item does not own.
10. The committed probe evidence stays unchanged. It holds no credential, and the git history already keeps it.
11. CI keeps its own `pg_isready` service check. No note and no red run points at it.
12. CI run 46569517956 on merge commit `6577f2d` is green. The `ci-passed` step needs no code change.
13. The factory keeps that step waiting. Its push sweep records the deploy head only for a project with an `accepted` item.
14. This item stays `in-progress`, so the polisher blocks it and asks for a factory fix. This stops the repeat runs.
15. Run 46586014489 failed on the fix branch. A cold `docker compose` start took 6.2 seconds inside a 5-second test limit.
16. The descriptor test now reads the compose project once, outside that limit. A 60-second limit bounds the command.
