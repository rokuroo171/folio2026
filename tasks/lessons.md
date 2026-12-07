
- 2026-12-08: during an approved deletion, the edit also swept in selectors adjacent to the target block because the oldString anchor spanned them. Rule: a deletion edit's oldString must contain only approved lines. Anchor the edit inside the approved block, never across its boundary. If a wider span was removed, restore before anything else and log the incident.
