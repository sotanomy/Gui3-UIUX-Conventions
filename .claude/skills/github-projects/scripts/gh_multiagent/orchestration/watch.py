"""Wait for eligible work on a caller's selected GitHub board."""
import math
import time

from ..integrations.github import APIError


def wait_for_work(select, seconds, *, interval=30, clock=time.monotonic, sleep=time.sleep):
    """Poll the same zero-argument selection, returning its complete result.

    A wait of zero selects once. Pass an event's wait method as sleep to stop
    during a delay and return the latest outcome. Keyboard interrupts propagate.
    """
    if not math.isfinite(seconds) or seconds < 0:
        raise ValueError("Wait duration must be a finite, nonnegative number of seconds.")
    if not math.isfinite(interval) or interval <= 0:
        raise ValueError("Polling interval must be a finite, positive number of seconds.")
    deadline = clock() + seconds

    def wait_for_next_poll():
        remaining = deadline - clock()
        return remaining > 0 and not sleep(min(interval, remaining))

    while True:
        try:
            result = select()
        except APIError as error:
            if error.status not in (502, 503, 504) or not wait_for_next_poll():
                raise
        else:
            if result["action"] not in ("wait", "no-work", "no-fit") or not wait_for_next_poll():
                return result
