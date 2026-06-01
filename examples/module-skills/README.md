# Example: Project-Specific Module Skills

## What Are Module Skills?

For large Angular projects, you can create module-specific skill files that give agents deeper knowledge about your project's architecture. These files describe:

- Component hierarchy within a module
- Service dependencies and data flow
- Routing structure
- Third-party integrations specific to that module
- Known technical debt or complexity

## When to Create Module Skills

Module skills are **optional** and most useful when:
- Your project has 50+ components
- Modules have complex internal dependencies
- Some modules have unique third-party integrations
- You want agents to understand business logic context

## Template

Create a file like `skills/modules/<module-name>.md`:

```markdown
---
name: module-<module-name>
description: >
  Architecture reference for the <Module Name> module.
  Components, services, routing, and third-party integrations.
---

# <Module Name> Module

## Components ({count})
- `ComponentA` — {description}
- `ComponentB` — {description}

## Services ({count})
- `ServiceA` — {description}, injected in: {list of components}
- `ServiceB` — {description}

## Routing
- `/{base-path}` → `ComponentA`
- `/{base-path}/detail/:id` → `ComponentB`

## Third-Party Dependencies
- `package-name` — used in `ServiceA` for {purpose}

## Known Issues / Tech Debt
- {description of any known issues}

## Upgrade Considerations
- {any special handling needed during upgrades}
```

## Examples

The files in this directory are real examples from a production Angular project.
They demonstrate the level of detail that helps agents make better decisions during upgrades.

**Note**: These files are project-specific and should NOT be copied directly into your project.
Create your own module skills tailored to your project's architecture.
