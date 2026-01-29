---
name: rebuild-jenkins
description: Rebuild Jenkins after code changes during development. Use when the user has made changes and needs to see them in the running dev server.
---

# Rebuilding Jenkins

## What Needs Rebuilding?

| Change Type | Action Required |
|-------------|-----------------|
| Jelly views (`.jelly`) | Nothing - auto-reloads |
| Groovy scripts | Nothing - auto-reloads |
| Static resources (CSS, JS in resources) | Nothing - auto-reloads |
| Java code | Rebuild + restart Jetty |
| Frontend JS/SCSS (in `src/main/`) | Run webpack, then restart |

## Quick Rebuild Commands

### After Java Changes

```bash
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true
```

Then restart the Jetty server (Ctrl+C and re-run):

```bash
MAVEN_OPTS='--add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED' mvn -pl war jetty:run
```

### Rebuild Single Module (faster)

If changes are only in `core/`:

```bash
mvn -pl core install -DskipTests -Dspotbugs.skip=true
```

Then restart Jetty.

### Rebuild and Run (one command)

```bash
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true && \
MAVEN_OPTS='--add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED' mvn -pl war jetty:run
```

## Hot Reload Details

The dev server has these properties enabled for automatic reloading:

- `stapler.jelly.noCache=true` - Jelly views reload on each request
- `hudson.script.noCache=true` - Groovy scripts reload
- `stapler.resourcePath=../core/src/main/resources` - Resources loaded from source

### Manual Webapp Reload

While Jetty is running, press **Enter** in the terminal to trigger a webapp reload without full restart. This reloads web resources but not Java classes.

## Frontend Assets

For JavaScript/SCSS changes in `src/main/js` or `src/main/scss`:

```bash
# Build frontend assets
yarn build

# Or watch for changes (run in separate terminal)
yarn watch
```

## Fix Code Style Before Rebuild

If the build fails on style checks:

```bash
mvn spotless:apply
```

## Tips

- Use `mvn -pl core install` for faster iteration when only changing core Java code
- Keep a separate terminal for the Jetty server
- Jelly/Groovy changes are instant - just refresh the browser
- Check the Jetty terminal for startup errors after restart
