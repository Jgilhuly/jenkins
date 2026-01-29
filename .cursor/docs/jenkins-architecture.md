# Jenkins Architecture Overview

## Project Overview

This is the **Jenkins Core** project - the main automation server that provides continuous integration and continuous delivery capabilities. Jenkins is built with Java and uses a modular architecture with plugins to extend functionality.

### Key Characteristics

- **Language**: Java (JDK 21 or 25)
- **Build System**: Maven
- **Web Framework**: Stapler (routing framework)
- **Web Server**: Winstone (embedded Jetty) or external servlet container
- **Template Engine**: Jelly (XML-based templating)
- **Plugin System**: Extensible via plugins (2000+ available)

## Project Structure

```mermaid
graph TB
    subgraph "Root Module"
        A[pom.xml<br/>Parent POM]
    end
    
    subgraph "Core Modules"
        B[core/<br/>Main Jenkins Logic<br/>~1200 Java files]
        C[war/<br/>Web Application<br/>Packaging]
        D[cli/<br/>Command Line<br/>Interface]
        E[websocket/<br/>WebSocket Support]
        F[bom/<br/>Bill of Materials<br/>Dependency Management]
        G[test/<br/>Functional Tests]
        H[coverage/<br/>Code Coverage]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    
    C --> B
    C --> D
    C --> E
    
    style A fill:#f54e00,color:#fff
    style B fill:#1b1913,color:#edecec
    style C fill:#1b1913,color:#edecec
    style D fill:#1b1913,color:#edecec
```

## Startup and Initialization Flow

Jenkins follows a multi-phase initialization process using a reactor pattern to ensure proper ordering of initialization tasks.

```mermaid
sequenceDiagram
    participant User
    participant Main as Main.java<br/>(executable)
    participant Winstone as Winstone<br/>(Jetty)
    participant WebAppMain as WebAppMain<br/>(Servlet Listener)
    participant Jenkins as Jenkins<br/>(Singleton)
    participant PluginMgr as PluginManager
    participant Reactor as InitReactor

    User->>Main: java -jar jenkins.war
    Main->>Main: Verify Java Version
    Main->>Main: Extract Winstone JAR
    Main->>Winstone: Launch Jetty Server
    Winstone->>WebAppMain: contextInitialized()
    WebAppMain->>WebAppMain: Create Init Thread
    WebAppMain->>Jenkins: new Jenkins(root, context, pluginManager)
    Jenkins->>Jenkins: Initialize Core Components<br/>(Queue, Timer, etc.)
    Jenkins->>PluginMgr: Load Plugin Archives<br/>(.jpi, .hpi files)
    PluginMgr->>PluginMgr: Resolve Dependencies
    Jenkins->>Reactor: executeReactor(initTasks)
    Reactor->>Reactor: PLUGINS_PREPARED<br/>Load Plugin Classes
    Reactor->>Reactor: PLUGINS_STARTED<br/>Initialize Plugins
    Reactor->>Reactor: JOBS_LOADED<br/>Load Job Configurations
    Reactor->>Reactor: COMPLETED<br/>Ready for Requests
    Jenkins->>WebAppMain: onReady()
    WebAppMain->>Winstone: Start Accepting Requests
```

### Initialization Milestones

```mermaid
graph LR
    A[STARTED] --> B[PLUGINS_PREPARED]
    B --> C[PLUGINS_STARTED]
    C --> D[JOBS_LOADED]
    D --> E[EXTENSIONS_AUGMENTED]
    E --> F[COMPLETED]
    
    style A fill:#26241e,color:#edecec
    style B fill:#26241e,color:#edecec
    style C fill:#26241e,color:#edecec
    style D fill:#26241e,color:#edecec
    style E fill:#26241e,color:#edecec
    style F fill:#f54e00,color:#fff
```

## Plugin System Architecture

Jenkins uses a sophisticated plugin system where plugins are loaded from `$JENKINS_HOME/plugins/` directory and can extend core functionality.

```mermaid
graph TB
    subgraph "Plugin Discovery"
        A[Plugin Archives<br/>.jpi/.hpi files]
        B[Bundled Plugins<br/>in WAR]
        C[Linked Plugins<br/>.jpl/.hpl files<br/>for development]
    end
    
    subgraph "Plugin Manager"
        D[LocalPluginManager]
        E[PluginWrapper<br/>per plugin]
        F[Dependency Resolution]
    end
    
    subgraph "Plugin Loading"
        G[Extract Plugin JAR]
        H[Create ClassLoader<br/>with dependencies]
        I[Load Plugin Class]
        J[Call Plugin.start]
    end
    
    subgraph "Plugin Runtime"
        K[Extension Points]
        L[Actions]
        M[Build Steps]
        N[Publishers]
    end
    
    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    K --> M
    K --> N
    
    style D fill:#f54e00,color:#fff
    style E fill:#1b1913,color:#edecec
    style K fill:#26241e,color:#edecec
```

### Plugin ClassLoader Hierarchy

```mermaid
graph TD
    A[System ClassLoader] --> B[PluginManager<br/>UberClassLoader]
    B --> C[Plugin 1<br/>ClassLoader]
    B --> D[Plugin 2<br/>ClassLoader]
    B --> E[Plugin N<br/>ClassLoader]
    
    C --> F[Core Classes]
    D --> F
    E --> F
    
    style B fill:#f54e00,color:#fff
    style F fill:#26241e,color:#edecec
```

## Build Execution Flow

Jenkins executes builds through a queue system that schedules work and dispatches it to available executors (on master or agents).

```mermaid
sequenceDiagram
    participant User
    participant Job as Job/Project
    participant Queue as Build Queue
    participant Executor as Executor
    participant Launcher as Launcher
    participant Workspace as Workspace
    participant Build as Build Run

    User->>Job: Trigger Build<br/>(manual/scheduled/webhook)
    Job->>Queue: schedule(build)
    Queue->>Queue: Wait for Available Executor
    Queue->>Executor: assign(build)
    Executor->>Build: create Build instance
    Build->>Launcher: createLauncher()
    Build->>Workspace: checkout SCM
    Build->>Build: Execute BuildWrappers<br/>(environment setup)
    Build->>Build: Execute Builders<br/>(compile, test, etc.)
    Build->>Build: Execute Publishers<br/>(archive, notify, etc.)
    Build->>Job: Update Build History
    Build->>User: Notify Completion
```

### Build Queue and Executor Model

```mermaid
graph TB
    subgraph "Jenkins Master"
        A[Build Queue]
        B[Executor 1]
        C[Executor 2]
        D[Executor N]
    end
    
    subgraph "Agent Nodes"
        E[Agent 1<br/>Executor Pool]
        F[Agent 2<br/>Executor Pool]
        G[Agent N<br/>Executor Pool]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    A --> G
    
    style A fill:#f54e00,color:#fff
    style E fill:#26241e,color:#edecec
    style F fill:#26241e,color:#edecec
    style G fill:#26241e,color:#edecec
```

## Web Request Handling

Jenkins uses Stapler framework for routing HTTP requests to appropriate handlers. The web interface is rendered using Jelly templates.

```mermaid
graph TB
    A[HTTP Request] --> B[Winstone/Jetty]
    B --> C[StaplerFilter]
    C --> D[Stapler Dispatch]
    D --> E{Request Type?}
    
    E -->|Static Resource| F[AssetManager<br/>doResources]
    E -->|Action URL| G[Jenkins.doDynamic<br/>or Plugin Action]
    E -->|View Template| H[Jelly View<br/>Rendering]
    E -->|API Call| I[REST API<br/>Handler]
    
    F --> J[Return File]
    G --> K[Execute Action]
    H --> L[Render HTML]
    I --> M[Return JSON/XML]
    
    K --> H
    K --> I
    
    style C fill:#f54e00,color:#fff
    style D fill:#1b1913,color:#edecec
    style H fill:#26241e,color:#edecec
```

### Stapler Routing Example

```mermaid
graph LR
    A[/job/myproject/build] --> B[Jenkins]
    B --> C[getJob: myproject]
    C --> D[Job Object]
    D --> E[doBuild method]
    E --> F[Schedule Build]
    
    G[/job/myproject/123/console] --> B
    B --> H[getJob: myproject]
    H --> I[getBuild: 123]
    I --> J[Build Object]
    J --> K[doConsole method]
    K --> L[Render Console View]
    
    style B fill:#f54e00,color:#fff
    style D fill:#1b1913,color:#edecec
    style J fill:#1b1913,color:#edecec
```

## Agent/Node Management

Jenkins can distribute builds across multiple agents (nodes) using the Remoting library. Agents connect via JNLP (Java Web Start) or SSH.

```mermaid
sequenceDiagram
    participant Master as Jenkins Master
    participant Agent as Agent Node
    participant Remoting as Remoting Library
    participant Channel as Channel

    Master->>Agent: JNLP Connection<br/>or SSH
    Agent->>Remoting: Connect to Master
    Remoting->>Channel: Establish Channel
    Channel->>Channel: Bidirectional Communication
    
    Master->>Channel: Send Build Request
    Channel->>Agent: Receive Build Task
    Agent->>Agent: Execute Build Steps
    Agent->>Channel: Send Build Output
    Channel->>Master: Receive Results
    
    Note over Master,Agent: Channel maintains<br/>persistent connection
```

### Agent Connection Types

```mermaid
graph TB
    A[Jenkins Master] --> B{Connection Type}
    
    B -->|JNLP| C[JNLP Agent<br/>Java Web Start]
    B -->|SSH| D[SSH Agent<br/>SSH Connection]
    B -->|WebSocket| E[WebSocket Agent<br/>Browser-based]
    
    C --> F[Remoting Channel]
    D --> F
    E --> F
    
    F --> G[Execute Builds]
    F --> H[Transfer Files]
    F --> I[Stream Logs]
    
    style A fill:#f54e00,color:#fff
    style F fill:#1b1913,color:#edecec
```

## Data Persistence

Jenkins stores configuration and build data in `$JENKINS_HOME` directory using XML files (XStream serialization).

```mermaid
graph TB
    A[JENKINS_HOME] --> B[config.xml<br/>Master Config]
    A --> C[jobs/<br/>Job Configurations]
    A --> D[plugins/<br/>Plugin Archives]
    A --> E[workspace/<br/>Build Workspaces]
    A --> F[builds/<br/>Build History]
    A --> G[secrets/<br/>Encrypted Secrets]
    
    C --> H[job-name/config.xml]
    C --> I[job-name/builds/]
    
    I --> J[build-number/]
    J --> K[build.xml]
    J --> L[log]
    J --> M[archive/]
    
    style A fill:#f54e00,color:#fff
    style B fill:#1b1913,color:#edecec
    style C fill:#1b1913,color:#edecec
```

## Component Interaction Overview

```mermaid
graph TB
    subgraph "Web Layer"
        A[HTTP Requests]
        B[Stapler Framework]
        C[Jelly Views]
    end
    
    subgraph "Core Layer"
        D[Jenkins Singleton]
        E[Plugin Manager]
        F[Build Queue]
        G[Job Management]
    end
    
    subgraph "Execution Layer"
        H[Executors]
        I[Launchers]
        J[Build Steps]
    end
    
    subgraph "Persistence Layer"
        K[XStream Serialization]
        L[File System]
    end
    
    subgraph "Communication Layer"
        M[Remoting]
        N[Agents]
    end
    
    A --> B
    B --> C
    B --> D
    D --> E
    D --> F
    D --> G
    F --> H
    H --> I
    I --> J
    G --> K
    K --> L
    H --> M
    M --> N
    
    style D fill:#f54e00,color:#fff
    style F fill:#1b1913,color:#edecec
    style M fill:#26241e,color:#edecec
```

## Key Design Patterns

1. **Singleton Pattern**: `Jenkins` class is a singleton representing the master instance
2. **Extension Points**: Plugins extend functionality via `@Extension` annotations
3. **Reactor Pattern**: Initialization uses a reactor to manage task dependencies
4. **Strategy Pattern**: Different launcher strategies (SSH, JNLP, etc.)
5. **Template Method**: Build execution follows a template with hooks for plugins

## Build Process

To build Jenkins:

```bash
# Build WAR file (fast, no tests)
mvn -am -pl war,bom install -DskipTests -Dspotbugs.skip=true

# Output: war/target/jenkins.war
```

To run Jenkins:

```bash
# Run with Maven Jetty plugin
mvn -pl war jetty:run

# Or run WAR directly
java -jar war/target/jenkins.war
```

## Summary

Jenkins is a sophisticated automation server with:

- **Modular Architecture**: Core functionality + extensible plugin system
- **Distributed Execution**: Master-agent architecture for scaling builds
- **Web-Based UI**: Stapler framework with Jelly templating
- **Persistent Storage**: XML-based configuration and build history
- **Reactive Initialization**: Reactor pattern ensures proper startup ordering
- **Multi-Protocol Support**: JNLP, SSH, and WebSocket for agent connections

The codebase is organized into clear modules (core, war, cli, websocket) with the core module containing the majority of the business logic (~1200 Java files), while the war module packages everything into a deployable web application archive.
