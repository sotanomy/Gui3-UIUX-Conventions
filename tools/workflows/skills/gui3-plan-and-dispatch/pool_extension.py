"""Append published tasks to an active schema-2 queue without replacing existing work."""


def check_append(previous, proposed):
    if previous["schema"] != 2:
        raise ValueError("Only an active schema 2 pool can be extended.")
    fixed = {key: value for key, value in previous.items() if key not in ("cards", "dependencies")}
    new_fixed = {key: value for key, value in proposed.items() if key not in ("cards", "dependencies")}
    if fixed != new_fixed:
        raise ValueError("Keep the existing queue configuration, workers, reviewers and native Project when appending tasks.")
    old_cards, new_cards = previous["cards"], proposed["cards"]
    if new_cards[:len(old_cards)] != old_cards or len(new_cards) <= len(old_cards):
        raise ValueError("Append at least one new card after the unchanged existing cards, in their original order.")
    old_edges, new_edges = previous.get("dependencies", {}), proposed.get("dependencies", {})
    for card in old_cards:
        key = card["key"]
        if set(old_edges.get(key, [])) != set(new_edges.get(key, [])):
            raise ValueError(f"Keep the existing prerequisites for {key} when extending the queue.")


def extend_pool(pool, pin, issues):
    """Return the queue commit for an additive extension, including an idempotent replay."""
    if pool.manifest["schema"] != 2:
        raise ValueError("Only an active schema 2 pool can be extended.")
    pool.validate_issues(pin, issues, partial=True)
    pool.check_manifest(pin)
    if pool.api(f"compare/{pin}...main")["merge_base_commit"]["sha"] != pin:
        raise ValueError("The proposed manifest revision must already be on main.")

    starting_pin = previous = original_issues = requested = None
    for _ in range(6):
        try:
            head = pool.head()
            blob, text = pool.contents(pool.board_path, head)
        except RuntimeError as error:
            if getattr(error, "status", None) == 404:
                raise ValueError("Extend requires an initialized queue branch and board.") from error
            raise
        current_pin = pool.board_pin(text)
        if starting_pin is not None and current_pin not in (starting_pin, pin):
            raise ValueError("Another extension changed the queue pin. Read the new manifest and Issue bindings before retrying.")
        if current_pin == pin:
            _, rows = pool.parse_rows(text)
            current = {key: row.issue for key, row in rows.items()}
            if any(current[key] != number for key, number in issues.items()) or (requested and current != requested):
                raise ValueError("The queue already uses this pin with different Issue bindings.")
            if requested is None:
                for key, number in current.items():
                    pool.card_issue(key, number)
            return head

        if previous is None:
            prior_manifest = pool.manifest_at(current_pin)
            previous = type(pool)(pool.folder, prior_manifest, pool.api)
            check_append(prior_manifest, pool.manifest)
            if pool.api(f"compare/{current_pin}...{pin}")["merge_base_commit"]["sha"] != current_pin:
                raise ValueError("The proposed manifest must descend from the queue’s current planning revision.")
            starting_pin = current_pin
        _, rows = previous.parse_rows(text)
        current = {key: row.issue for key, row in rows.items()}
        if original_issues is None:
            if any(issues[key] != number for key, number in current.items() if key in issues):
                raise ValueError("Preserve the original Issue number for every existing task.")
            original_issues = current
            requested = {**current, **issues}
            pool.validate_issues(pin, requested)
            for key, number in requested.items():
                pool.card_issue(key, number)
        elif original_issues != current:
            raise ValueError("Existing Issue bindings changed during the extension. Inspect the queue before retrying.")

        for key in pool.cards:
            if key not in rows:
                rows[key] = pool.initial_card(key, requested[key], rows)
        try:
            commit = pool.put(pin, rows, f"Extend the {pool.folder} task pool", expected=blob)
        except RuntimeError as error:
            if getattr(error, "status", None) not in (409, 422):
                raise
            continue
        _, saved = pool.contents(pool.board_path, commit)
        if pool.parse_rows(saved) != (pin, rows):
            raise ValueError("The extension commit differs from its requested queue state. Inspect the saved board.")
        return commit
    raise ValueError("Concurrent queue writes kept changing the board. Retry extend with the same pin and Issue map.")
