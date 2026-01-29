---
name: run-jenkins
description: Build and run the Jenkins development server. Use when the user asks to build Jenkins, run a dev server, start Jenkins locally, or work on the Jenkins codebase.
---

# Running Jenkins

## Prerequisites

- JDK 21 or 25 (Eclipse Temurin or OpenJDK recommended)
- Apache Maven 3.9.6+
- Node.js 24+ (or use bundled version after initial build)

## Quick Start

### Build WAR (fast, no tests)

```bash
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true
```

Output: `war/target/jenkins.war`

> **Note:** Avoid using `-Pquick-build` as it can cause race conditions with the bridge-method-injector plugin, resulting in missing class files during JAR assembly.

### Run Development Server

After building:

```bash
MAVEN_OPTS='--add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED' mvn -pl war jetty:run
```

Access at: http://localhost:8080/jenkins/

## Common Operations

### Rebuild and Run

```bash
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true && \
MAVEN_OPTS='--add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED' mvn -pl war jetty:run
```

### Incremental Rebuild (after code changes)

For faster rebuilds when only source files changed:

```bash
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true
```

Then restart the Jetty server (Ctrl+C and re-run `jetty:run`).

### Run WAR Directly (no Maven)

```bash
java -jar war/target/jenkins.war
```

For debugging, add remote debug flags:

```bash
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005 -jar war/target/jenkins.war
```

### Fix Code Style Issues

```bash
mvn spotless:apply
```

## Project Structure

| Module | Description |
|--------|-------------|
| `core/` | Main Jenkins code (~1200 Java files) |
| `war/` | Web application packaging |
| `cli/` | Command-line interface |
| `test/` | Functional tests |
| `websocket/` | WebSocket support |

## Troubleshooting

### Build fails with "No such file or directory" for class files

The `-Pquick-build` profile can cause race conditions where class files are deleted before the JAR plugin can package them. Use the recommended build command instead:

```bash
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true
```

### SpotBugs fails on pre-existing issues

The codebase may have pre-existing SpotBugs warnings that fail the build. Skip SpotBugs with `-Dspotbugs.skip=true`.

### Jenkins fails to start with extension injection errors

If you see errors like "Unable to inject class" or "ExtensionList.get returns null", this usually indicates:
- Code changes broke the extension initialization order
- Try reverting recent changes and rebuilding

## Notes

- **Avoid `-Pquick-build`** - causes intermittent build failures due to plugin race conditions
- Default port is 8080 with context path `/jenkins/`
- Maven plugins won't work in `jetty:run` mode due to class loading conflicts
- Always use `-DskipTests -Dspotbugs.skip=true` for faster dev builds
