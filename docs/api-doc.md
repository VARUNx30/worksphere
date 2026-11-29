# API Documentation

## 1. Authentication APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Current user |

## 2. Workspace APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/workspaces` | Create workspace |
| GET | `/workspaces` | List user's workspaces |
| GET | `/workspaces/:id` | Workspace details |
| PATCH | `/workspaces/:id` | Update workspace |
| DELETE | `/workspaces/:id` | Delete workspace |

## 3. Member and Invitation APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces/:id/members` | List members |
| POST | `/workspaces/:id/invitations` | Invite member |
| GET | `/invitations/:token` | Validate invitation |
| POST | `/invitations/:token/accept` | Accept invitation |
| PATCH | `/workspaces/:id/members/:userId` | Change role |
| DELETE | `/workspaces/:id/members/:userId` | Remove member |

## 4. Project APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/workspaces/:id/projects` | Create project |
| GET | `/workspaces/:id/projects` | List projects |
| GET | `/projects/:id` | Project details |
| PATCH | `/projects/:id` | Update project |
| DELETE | `/projects/:id` | Delete/archive project |
| POST | `/projects/:id/members` | Add project member |
| DELETE | `/projects/:id/members/:userId` | Remove member |

## 5. Task APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/projects/:id/tasks` | Create task |
| GET | `/projects/:id/tasks` | Get project tasks |
| GET | `/tasks/:id` | Task details |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| PATCH | `/tasks/:id/status` | Update task status |
| PATCH | `/tasks/:id/assignee` | Assign task |
| GET | `/tasks/:id/activity` | Task activity |

## 6. Collaboration APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/tasks/:id/comments` | Add comment |
| PATCH | `/comments/:id` | Edit comment |
| DELETE | `/comments/:id` | Delete comment |
| POST | `/tasks/:id/attachments` | Upload attachment |
| DELETE | `/attachments/:id` | Remove attachment |
| GET | `/notifications` | List notifications |
| PATCH | `/notifications/:id/read` | Mark as read |
| PATCH | `/notifications/read-all` | Mark all as read |

## 7. Dashboard APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/dashboard/overview` | Dashboard overview |
| GET | `/api/v1/dashboard/task-stats` | Task statistics |
| GET | `/api/v1/dashboard/activity` | Recent activity |
| GET | `/api/v1/dashboard/productivity` | Productivity metrics |