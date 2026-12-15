# tehlivets-currency-converter-8: base-functionality red on f04a30e4

## Symptom

The `ci` run on `base-functionality` at `f04a30e4` ended red.

## Failing run

- Run id: 49453214553. Workflow: `ci`.
- Job `java` failed. Job `web` passed.
- Failed step: `Run ./mvnw -B verify`.
- Log excerpt: `wget: Failed to fetch https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip`
- Exit code 1 came 0.2 seconds after the step started. No test ran.

## Cause

Class: genuine flake (network).
The Maven wrapper could not download the Maven distribution from Maven Central.
The failure is outside the repository code. No code defect exists.

## Fix

No code change is needed.
The failed jobs were re-run once on the same commit. Run 49453214553 then ended `success` (java and web green).
The implementer must not change product code for this item.
Hardening option for a later item: cache `~/.m2/wrapper` in the `ci` workflow, so a Central outage does not stop the build.
