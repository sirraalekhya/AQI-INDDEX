class AirGuardError(Exception):
    """Base exception for AirGuard AI."""


class NotFoundError(AirGuardError):
    pass


class ValidationError(AirGuardError):
    pass


class UnauthorizedError(AirGuardError):
    pass
