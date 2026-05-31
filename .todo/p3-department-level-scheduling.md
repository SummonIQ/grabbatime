# Department-level scheduling

## Description:
Outcome:
- Departments have their own booking pages, availability pools, and routing rules.
- Reporting and permissions can be scoped per department within one organization.

Current state / gaps:
- Team concept exists but department taxonomy/permissions are undefined.
- No routing rules specific to a department.

Scope:
- Data model: `Department` tied to an organization/team; membership and roles per department.
- Booking pages: department-level URLs and branding; host pools per department.
- Routing: round-robin or load-balancing within a department’s members and hours.
- Reporting: dashboard filters by department; separate analytics exports.

Implementation outline:

## Acceptance Criteria:
- [ ] Departments can be created/edited with membership and roles, and meeting types/booking pages can be associated with a specific department.
- [ ] Booking creation uses the department pool and routing policy (round-robin/priority) to assign bookings to department members.
- [ ] Dashboard includes admin settings to manage departments and a department switcher/filters in analytics and exports.
- [ ] End-to-end: department admin creates a meeting type → guest books via the department page → booking routes to a department member → analytics show the booking under that department.
## Validation:
- [ ] Testing
- [ ] Unit tests for routing by department.
