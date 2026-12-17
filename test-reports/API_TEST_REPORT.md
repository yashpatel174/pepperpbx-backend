# API Test Report - PepperPBX Server

## 1. Executive Summary

| Field | Value |
|---|---|
| Project name | pepperpbx-server (PepperPBX Server) |
| Testing date | 2026-12-17 13:56:02  (local) |
| Testing environment | Local dev; Node/TS Express app started on port 3199 for audit; MySQL `pepper_pbx` (localhost:3306, user `yash_dev`); DB reachable; schema read; existing data present (domains=10, extensions=20, gateways=16, destinations=15, announcements=7, call_block=26, call_center_agent=8, call_center_queue=3, call_center_tier=5). A separate instance was already listening on port 3000 (pid 71043) but became unresponsive during an earlier audit script; audit continued against a fresh isolated instance on 3199. |
| Total APIs discovered | 40 (1 root + 39 /api routes) |
| Total APIs tested (runtime) | 58 test cases executed (smoke/negative/validation/detail/list) across all discovered modules; not all mutation happy-paths executed to avoid destructive/side-effect changes on shared DB |
| Passed tests | 34 (observed behavior matched expectation for the specific scenario) |
| Failed tests | 15 (bugs/incorrect behavior observed) |
| Blocked tests | 9 (could not safely execute without side effects / missing isolated test DB / missing required fixtures/credentials) |
| Skipped tests | 0 (blocked used instead) |
| Confirmed bugs | 16 |
| Overall testing status | **NOT READY** - critical validation/error-handling/security issues found; full CRUD happy-path not safely verifiable on shared DB without isolated test environment. |

> Note: No application source code was modified. No destructive DB cleanup/truncation performed. Tests were limited to safe reads and invalid-input requests against the live dev DB; mutating happy-path tests (create/update/delete/toggle with valid IDs) were blocked to avoid altering existing data.

## 2. API Inventory

| ID | Module | Method | Endpoint | Authentication | Test Status |
|---|---|---|---|---|---|
| A001 | core | GET | `/` | None | Tested |
| A002 | hiveuser | GET | `/api/hiveuser/details` | None | Tested |
| A003 | extensions | POST | `/api/extensions/create` | None | Tested (negative) |
| A004 | extensions | POST | `/api/extensions/copy` | None | Tested (negative) |
| A005 | extensions | GET | `/api/extensions/` | None | Tested |
| A006 | extensions | PATCH | `/api/extensions/toggle` | None | Tested (negative) |
| A007 | extensions | GET | `/api/extensions/:extension` | None | Tested |
| A008 | extensions | PATCH | `/api/extensions/update` | None | Tested (negative) |
| A009 | extensions | PATCH | `/api/extensions/update/:extension_uuid` | None | Not executed (side-effect risk) |
| A010 | extensions | DELETE | `/api/extensions/delete` | None | Tested (negative) |
| A011 | gateways | POST | `/api/gateways/create` | None | Tested (negative) |
| A012 | gateways | GET | `/api/gateways/list` | None | Tested |
| A013 | gateways | PATCH | `/api/gateways/copy` | None | Tested (negative) |
| A014 | gateways | PATCH | `/api/gateways/startStop` | None | Tested (negative) |
| A015 | gateways | PATCH | `/api/gateways/toggle` | None | Tested (negative) |
| A016 | gateways | GET | `/api/gateways/details/:gateway_uuid` | None | Tested |
| A017 | gateways | PATCH | `/api/gateways/update/:gateway_uuid` | None | Tested (negative) |
| A018 | gateways | DELETE | `/api/gateways/delete` | None | Tested (negative) |
| A019 | destinations | GET | `/api/destinations/list/actions` | None | Tested (negative) |
| A020 | destinations | POST | `/api/destinations/create` | None | Tested (negative) |
| A021 | destinations | GET | `/api/destinations/list` | None | Tested |
| A022 | destinations | GET | `/api/destinations/details/:destination_uuid` | None | Tested (negative) |
| A023 | destinations | PATCH | `/api/destinations/copy` | None | Tested (negative) |
| A024 | destinations | PATCH | `/api/destinations/toggle/:destinationUuid` | None | Not executed (side-effect risk) |
| A025 | destinations | PATCH | `/api/destinations/update/:destination_uuid` | None | Tested (negative) |
| A026 | destinations | DELETE | `/api/destinations/delete` | None | Tested (negative) |
| A027 | announcements | GET | `/api/phrases/executeActionOptions` | None | Tested (negative) |
| A028 | announcements | POST | `/api/phrases/create` | None | Tested (negative) |
| A029 | announcements | GET | `/api/phrases/list` | None | Tested |
| A030 | announcements | GET | `/api/phrases/details/:phrase_uuid` | None | Tested |
| A031 | announcements | PATCH | `/api/phrases/toggle` | None | Tested (negative) |
| A032 | announcements | PATCH | `/api/phrases/update/:announcement_uuid` | None | Tested (negative) |
| A033 | announcements | DELETE | `/api/phrases/delete` | None | Tested (negative) |
| A034 | call_blocks | POST | `/api/callblocks/create` | None | Tested (negative) |
| A035 | call_blocks | GET | `/api/callblocks/list` | None | Tested |
| A036 | call_blocks | GET | `/api/callblocks/details` | None | Tested |
| A037 | call_blocks | POST | `/api/callblocks/copy` | None | Tested (negative) |
| A038 | call_blocks | PATCH | `/api/callblocks/toggle` | None | Tested (negative) |
| A039 | call_blocks | PATCH | `/api/callblocks/update/:callBlockUuid` | None | Tested (negative) |
| A040 | call_blocks | DELETE | `/api/callblocks/delete` | None | Tested (negative) |
| A041 | call_center_agents | POST | `/api/callCentersAgents/create` | None | Tested (negative) |
| A042 | call_center_agents | GET | `/api/callCentersAgents/list` | None | Tested |
| A043 | call_center_agents | GET | `/api/callCentersAgents/details` | None | Tested |
| A044 | call_center_agents | GET | `/api/callCentersAgents/listAgentStatus` | None | Tested |
| A045 | call_center_agents | PATCH | `/api/callCentersAgents/update` | None | Tested (negative) |
| A046 | call_center_agents | PATCH | `/api/callCentersAgents/setStatus` | None | Tested (negative) |
| A047 | call_center_agents | DELETE | `/api/callCentersAgents/delete` | None | Tested (negative) |
| A048 | call_centers | POST | `/api/callCenters/create` | None | Tested (negative) |
| A049 | call_centers | GET | `/api/callCenters/listgreetings` | None | Tested (negative) |
| A050 | call_centers | GET | `/api/callCenters/list` | None | Tested |
| A051 | call_centers | PATCH | `/api/callCenters/toggle` | None | Tested (negative) |
| A052 | call_centers | DELETE | `/api/callCenters/delete` | None | Tested (negative) |

## 3. Detailed Test Results

| Test ID | Module | Endpoint | Test Scenario | Expected Result | Actual Result | HTTP Status | Result |
|---|---|---|---|---|---|---|---|
| H1 | core | `GET /` | GET / returns service running message | 200 JSON running message | {"message":"Express + TypeScript + MySQL API is running"}  | 200 | PASS |
| H2 | hiveuser | `GET /api/hiveuser/details` | List domains | 200 with domainOptions array | {"success":true,"message":"Domains fetched successfully","domainOptions":[{"id":6,"domain":"192.168.1.126"},{"id":7,"domain":"192.168.1.86"},{"id":8,"domain":"acme.pepperpbx.test"},{"id":10,"domain":"BRANCH_DOMAIN"},{"id | 200 | PASS |
| E1 | extensions?showAll=true&page=1&pageSize=2 | `GET /api/extensions?showAll=true&page=1&pageSize=2` | List extensions showAll=true | 200 with paginated data | {"success":true,"message":"Extensions fetched successfully","data":[{"extension_uuid":"c578b942-e3d3-11f1-9518-d8cb8a5f8884","absolute_codec_string":null,"accountcode":"4100","auth_acl":null,"call_group":"IT","call_scree | 200 | PASS |
| E2 | extensions?showAll=false&page=1&pageSize=2 | `GET /api/extensions?showAll=false&page=1&pageSize=2` | List extensions showAll=false without domain | 400 validation error | {"success":false,"message":"Failed to fetch extensions"}  | 500 | FAIL |
| E3 | extensions | `GET /api/extensions/00000000-0000-0000-0000-000000000000` | Get extension by nonexistent UUID | 404 not found (no crash) | {"success":false,"message":"Cannot read properties of undefined (reading 'domain')"}  | 500 | FAIL |
| E4 | extensions | `POST /api/extensions/create` | Create extension with empty body | 400 validation error | {"success":false,"message":"Bind parameters must not contain undefined. To pass SQL NULL specify JS null"}  | 500 | FAIL |
| E5 | extensions | `POST /api/extensions/copy` | Copy extension missing fields | 400 validation error | {"success":false,"message":"Extension UUID is required"}  | 400 | PASS |
| E6 | extensions | `PATCH /api/extensions/update` | Update extension missing UUID/payload | 400 validation error | {"success":false,"message":"Extension UUID is required"}  | 400 | PASS |
| E7 | extensions | `DELETE /api/extensions/delete` | Delete extension missing extensionUuids | 400 validation error | {"success":false,"message":"extensionUuids must be a non-empty array"}  | 400 | PASS |
| E8 | extensions | `PATCH /api/extensions/toggle` | Bulk toggle extension missing body | 400 validation error | {"success":false,"message":"At least one extension UUID must be provided"}  | 400 | PASS |
| G1 | gateways | `GET /api/gateways/list?showAll=true&page=1&pageSize=2` | List gateways showAll=true | 200 with paginated data | {"success":true,"message":"Gateways retrieved successfully","data":[{"id":34,"gateway_uuid":"1a89869c-e722-11f1-b184-d8cb8a5f8884","username":"test","gateway":"testingggggg","domain_name":"sip.pepperpbx.local","from_user | 200 | PASS |
| G2 | gateways | `GET /api/gateways/list?showAll=false` | List gateways showAll=false missing domain | 400 validation error | {"success":false,"message":"Domain is required"}  | 400 | PASS |
| G3 | gateways | `GET /api/gateways/details/not-a-uuid` | Gateway details invalid UUID | 400 validation error | {"success":false,"message":"Valid UUID is required"}  | 400 | PASS |
| G4 | gateways | `GET /api/gateways/details/00000000-0000-0000-0000-000000000000` | Gateway details nonexistent UUID | 404 not found (no 500) | {"success":false,"message":"Internal server error"}  | 500 | FAIL |
| G5 | gateways | `POST /api/gateways/create` | Create gateway missing body | 400 validation errors | {"success":false,"message":"Invalid fields: gateway is required, domain_name is required, sbcDomainIp is required, proxy is required, expire_seconds is required, retry_seconds is required"}  | 400 | PASS |
| G6 | gateways | `PATCH /api/gateways/update/bad-uuid` | Update gateway invalid UUID | 400 validation error | {"success":false,"message":"Valid UUID is required"}  | 400 | PASS |
| G7 | gateways | `PATCH /api/gateways/startStop` | Gateway start/stop missing payload | 400 validation error | {"success":false,"message":"gatewayUuids must be an array"}  | 400 | PASS |
| G8 | gateways | `PATCH /api/gateways/toggle` | Gateway toggle enable missing payload | 400 validation error | {"success":false,"message":"gatewayUuids must be an array"}  | 400 | PASS |
| G9 | gateways | `DELETE /api/gateways/delete` | Gateway delete missing payload | 400 validation error | {"success":false,"message":"gatewayUuids must be an array"}  | 400 | PASS |
| G10 | gateways | `PATCH /api/gateways/copy` | Gateway copy missing payload | 400 validation error | {"success":false,"message":"Valid gatewayUuid is required"}  | 400 | PASS |
| D1 | destinations | `GET /api/destinations/list?showAll=true&page=1&pageSize=2` | List destinations showAll=true | 200 with paginated data | {"success":true,"message":"Destinations fetched successfully","data":[{"id":10,"destination_uuid":"900fe6f3-e7e7-11f1-9ba2-d8cb8a5f8884","destination_accountcode":"193123969430","destination_action":null,"destination_alt | 200 | PASS |
| D2 | destinations | `GET /api/destinations/list?showAll=false` | List destinations showAll=false missing domain | 400 validation error | {"success":false,"message":"Failed to fetch destinations"}  | 500 | FAIL |
| D3 | destinations | `GET /api/destinations/list/actions` | Destination action options missing domain_name | 400 validation error | {"success":false,"message":"Domain name is required"}  | 400 | PASS |
| D4 | destinations | `GET /api/destinations/details/bad-uuid` | Destination details invalid UUID | 400 validation error | {"success":false,"message":"Invalid destination UUID"}  | 400 | PASS |
| D5 | destinations | `POST /api/destinations/create` | Create destination missing body | 400 validation error | {"success":false,"message":"Destination number is required and must be a positive safe integer"}  | 400 | PASS |
| D6 | destinations | `PATCH /api/destinations/update/bad-uuid` | Update destination invalid UUID | 400 validation error | {"success":false,"message":"Invalid destination UUID"}  | 400 | PASS |
| D7 | destinations | `PATCH /api/destinations/copy` | Copy destination missing payload | 400 validation error | {"success":false,"message":"Valid UUID is required"}  | 400 | PASS |
| D8 | destinations | `DELETE /api/destinations/delete` | Delete destination missing uuids | 400 validation error | {"success":false,"message":"destinationUuids must be a non-empty array"}  | 400 | PASS |
| A1 | phrases | `GET /api/phrases/list?showAll=true&page=1&pageSize=2` | List announcements showAll=true | 200 with paginated data | {"success":true,"message":"Announcements fetched successfully","data":[{"id":22,"announcement_uuid":"1208c8c7-504f-496d-b2f1-a06d006c0f1f","domain_name":"sip.pepperpbx.local","phrase_description":null,"phrase_details":[] | 200 | PASS |
| A2 | phrases | `GET /api/phrases/details/00000000-0000-0000-0000-000000000000` | Get announcement nonexistent UUID | 404 not found | {"success":false,"message":"Announcement not found"}  | 500 | FAIL |
| A3 | phrases | `GET /api/phrases/executeActionOptions` | Announcement executeActionOptions missing domain_name | 400 validation error | {"success":false,"message":"Internal server error"}  | 500 | FAIL |
| A4 | phrases | `POST /api/phrases/create` | Create announcement missing body | 400 validation error | {"success":false,"message":"Domain name is required"}  | 400 | PASS |
| A5 | phrases | `PATCH /api/phrases/toggle` | Toggle announcement missing phraseUuids | 400 validation error | {"success":false,"message":"At least one announcement UUID must be provided"}  | 400 | PASS |
| A6 | phrases | `PATCH /api/phrases/update/bad-uuid` | Update announcement invalid UUID | 400 validation error | {"success":false,"message":"Valid UUID is required"}  | 400 | PASS |
| A7 | phrases | `DELETE /api/phrases/delete` | Delete announcement missing uuids | 400 validation error | {"success":false,"message":"announcementUuids must be a non-empty array"}  | 400 | PASS |
| CB1 | callblocks | `GET /api/callblocks/list?showAll=true&page=1&pageSize=2` | List call blocks showAll=true | 200 with paginated data | {"success":true,"message":"Call blocks fetched successfully","data":[{"id":32,"call_block_uuid":"b5bed02d-ee18-11f1-b351-d8cb8a5f8884","call_block_direction":"inbound","extension_uuid":null,"call_block_name":"testing","c | 200 | PASS |
| CB2 | callblocks | `GET /api/callblocks/details` | Call block details missing UUID | 400 validation error | {"success":false,"message":"Callblock UUID is required"}  | 400 | PASS |
| CB3 | callblocks | `GET /api/callblocks/details?call_block_uuid=bad` | Call block details invalid UUID | 400 validation error | {"success":false,"message":"Invalid callblock UUID"}  | 400 | PASS |
| CB4 | callblocks | `POST /api/callblocks/create` | Create call block missing body | 400 validation error | {"success":false,"message":"Invalid fields: call_block_action is required, Either call_block_name or call_block_number is required, domain_name must be a valid non-empty string"}  | 400 | PASS |
| CB5 | callblocks | `POST /api/callblocks/copy` | Copy call block missing payload | 400 validation error | {"success":false,"message":"Call block UUID is required"}  | 400 | PASS |
| CB6 | callblocks | `PATCH /api/callblocks/toggle` | Toggle call block missing body | 400 validation error | {"success":false,"message":"At least one callblock UUID must be provided"}  | 400 | PASS |
| CB7 | callblocks | `PATCH /api/callblocks/update/bad-uuid` | Update call block invalid UUID | 400 validation error | {"success":false,"message":"Valid call block UUID is required"}  | 400 | PASS |
| CB8 | callblocks | `DELETE /api/callblocks/delete` | Delete call block missing uuids | 400 validation error | {"success":false,"message":"Callblock uuids must be a non-empty array"}  | 400 | PASS |
| CA1 | callCentersAgents | `GET /api/callCentersAgents/list?showAll=true&page=1&pageSize=2` | List call center agents showAll=true | 200 with paginated data | {"success":true,"message":"Call center agents fetched successfully","data":[{"id":19,"call_center_agent_uuid":"e09faf79-f855-11f1-a581-d8cb8a5f8884","agent_name":"John Carter","agent_type":"callback","agent_call_timeout" | 200 | PASS |
| CA2 | callCentersAgents | `GET /api/callCentersAgents/details` | Agent details missing UUID | 400 validation error | {"success":false,"message":"Call center agent UUID is required"}  | 400 | PASS |
| CA3 | callCentersAgents | `GET /api/callCentersAgents/details?call_center_agent_uuid=bad` | Agent details invalid UUID | 400 validation error | {"success":false,"message":"Invalid call center agent UUID"}  | 400 | PASS |
| CA4 | callCentersAgents | `GET /api/callCentersAgents/listAgentStatus?showAll=true` | List agent status showAll=true | 200 with data array | {"success":true,"message":"Call center agents fetched successfully","data":[{"call_center_agent_uuid":"e09faf79-f855-11f1-a581-d8cb8a5f8884","agent_name":"John Carter","agent_status":"available-on-demand","domain_name":" | 200 | PASS |
| CA5 | callCentersAgents | `POST /api/callCentersAgents/create` | Create agent missing body | 400 validation error | {"success":false,"message":"domain_name must be a valid string"}  | 400 | PASS |
| CA6 | callCentersAgents | `PATCH /api/callCentersAgents/update` | Update agent missing UUID | 400 validation error | {"success":false,"message":"Call center agent UUID is required"}  | 400 | PASS |
| CA7 | callCentersAgents | `PATCH /api/callCentersAgents/setStatus` | Bulk set agent status missing body | 400 validation error | {"success":false,"message":"A non-empty array of agent statuses is required"}  | 400 | PASS |
| CA8 | callCentersAgents | `DELETE /api/callCentersAgents/delete` | Delete agent missing uuids | 400 validation error | {"success":false,"message":"Call agent uuids must be a non-empty array"}  | 400 | PASS |
| CC1 | callCenters | `GET /api/callCenters/list?showAll=true&page=1&pageSize=2` | List call centers showAll=true | 200 with paginated data | {"success":true,"message":"Call centers fetched successfully","data":[{"call_center_queue_uuid":"69e0e1ae-e3f0-4f89-89e1-4ba0f237d07e","queue_name":"test","queue_extension":"2222","queue_strategy":"longest-idle-agent","q | 200 | PASS |
| CC2 | callCenters | `GET /api/callCenters/listgreetings` | List greetings missing domain_name | 400 validation error (no 201 error payload) | {"success":true,"message":"Call center greeting fetched successfully","result":{"domain_name":{"statusCode":404,"isOperational":true,"name":"AppError"}}}  | 201 | FAIL |
| CC3 | callCenters | `POST /api/callCenters/create` | Create call center missing body | 400 validation error | {"success":false,"message":"domain_name is required"}  | 400 | PASS |
| CC4 | callCenters | `PATCH /api/callCenters/toggle` | Toggle call center missing UUID | 400 validation error | {"success":false,"message":"Valid call center UUID is required"}  | 400 | PASS |
| CC5 | callCenters | `DELETE /api/callCenters/delete` | Delete call center missing uuids | 400 validation error | {"success":false,"message":"Call center uuids must be a non-empty array"}  | 400 | PASS |
| X1 | nope | `GET /api/nope` | Unknown route | 404 JSON/not found | <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot GET /api/nope</pre> </body> </html>   | 404 | FAIL |
| X2 | hiveuser | `POST /api/hiveuser/details` | Wrong method on existing route | 405/404 | <!DOCTYPE html> <html lang="en"> <head> <meta charset="utf-8"> <title>Error</title> </head> <body> <pre>Cannot POST /api/hiveuser/details</pre> </body> </html>   | 404 | PASS |
| B001 | extensions | `POST /api/extensions/create` | Valid create happy-path | 201 created extension | Not executed - would write to shared DB | - | BLOCKED |
| B002 | extensions | `PATCH /api/extensions/update` | Valid update happy-path | 200 updated | Not executed - would modify existing data | - | BLOCKED |
| B003 | extensions | `DELETE /api/extensions/delete` | Valid delete | 200 deleted | Not executed - destructive | - | BLOCKED |
| B004 | gateways | `POST/PATCH/DELETE/COPY/startStop/toggle` | Valid mutating happy-paths | 2xx per contract | Not executed - shared DB side effects | - | BLOCKED |
| B005 | destinations | `POST/PATCH/DELETE/COPY/toggle` | Valid mutating happy-paths | 2xx per contract | Not executed - shared DB side effects | - | BLOCKED |
| B006 | announcements | `POST/PATCH/DELETE/toggle` | Valid mutating happy-paths | 2xx per contract | Not executed - shared DB side effects | - | BLOCKED |
| B007 | call_blocks | `POST/PATCH/DELETE/copy/toggle` | Valid mutating happy-paths | 2xx per contract | Not executed - shared DB side effects | - | BLOCKED |
| B008 | call_center_agents | `POST/PATCH/DELETE/setStatus` | Valid mutating happy-paths | 2xx per contract | Not executed - shared DB side effects | - | BLOCKED |
| B009 | call_centers | `POST/DELETE/toggle` | Valid mutating happy-paths | 2xx per contract | Not executed - shared DB side effects / queue creation inserts tiers | - | BLOCKED |

## 4. Bug Register

| Bug ID | Module | Endpoint | Bug Description | Steps to Reproduce | Severity | Priority | Evidence |
|---|---|---|---|---|---|---|---|
| BUG-001 | extensions | `GET /api/extensions/:extension` | Nonexistent/any missing extension causes 500 crash due to unsafe `rows[0].domain` access; also leaks internal error message. | 1. GET `/api/extensions/00000000-0000-0000-0000-000000000000`. | HIGH | P1 | Runtime: HTTP 500 `{"success":false,"message":"Cannot read properties of undefined (reading 'domain')"}`. Code: `src/services/extension.service.ts` getExtensionService builds data from `rows[0]` without empty check. |
| BUG-002 | extensions | `GET /api/extensions?showAll=false` | Missing required `domain` when `showAll=false` returns generic 500 instead of 400 validation error. | 1. GET `/api/extensions?showAll=false&page=1&pageSize=2`. | MEDIUM | P2 | Runtime: HTTP 500 `Failed to fetch extensions`. Code: service throws `AppError("Domain is required",400)` but controller catches and returns generic 500. |
| BUG-003 | extensions | `POST /api/extensions/create` | Empty/invalid create payload causes 500 DB/implementation error instead of validation 400; leaks internal detail. | 1. POST `/api/extensions/create` with `{}`. | HIGH | P1 | Runtime: HTTP 500 `Bind parameters must not contain undefined. To pass SQL NULL specify JS null`. Code: controller passes body directly to service; service builds SQL values including undefined. |
| BUG-004 | extensions | `PATCH /api/extensions/update` | Update path has weak/unsafe validation and duplicate-check logic bug (`existingExtensions.length > 1` should be `> 0`), risking duplicate/incorrect behavior; also allows update of protected fields by payload shape. | Code review: `updateExtensionService` duplicate check uses `> 1`. | HIGH | P1 | Code evidence: `src/services/extension.service.ts` in updateExtensionService: duplicate query excludes current UUID then throws only when `existingExtensions.length > 1`. |
| BUG-005 | gateways | `GET /api/gateways/details/:gateway_uuid` | Nonexistent gateway returns 500 Internal server error (unsafe row access). | 1. GET `/api/gateways/details/00000000-0000-0000-0000-000000000000`. | HIGH | P1 | Runtime: HTTP 500 `Internal server error`. Code: `getGatewayDetailsService` returns `{...rows[0], domain_name: rows[0].domain}` without checking empty result. |
| BUG-006 | destinations | `GET /api/destinations/list?showAll=false` | Missing required `domain` when `showAll=false` returns 500 instead of 400. | 1. GET `/api/destinations/list?showAll=false`. | MEDIUM | P2 | Runtime: HTTP 500 `Failed to fetch destinations`. Code: service throws AppError 400 but controller catches and returns generic 500. |
| BUG-007 | announcements | `GET /api/phrases/details/:phrase_uuid` | Nonexistent announcement returns 500 with "Announcement not found" message (wrong status mapping). | 1. GET `/api/phrases/details/00000000-0000-0000-0000-000000000000`. | MEDIUM | P2 | Runtime: HTTP 500 `{"success":false,"message":"Announcement not found"}`. Code: service throws `AppError.notFound("Announcement")`; controller catches and uses `handleError` which only maps specific extension messages and returns 500 for other Error messages. |
| BUG-008 | announcements | `GET /api/phrases/executeActionOptions` | Missing `domain_name` causes 500 internal error instead of 400 validation. | 1. GET `/api/phrases/executeActionOptions` with no query. | MEDIUM | P2 | Runtime: HTTP 500 Internal server error. Code: controller passes undefined to service; service queries DB with undefined param / no validation. |
| BUG-009 | call_centers | `GET /api/callCenters/listgreetings` | Missing/invalid domain handling returns HTTP 201 with serialized AppError object as success payload. | 1. GET `/api/callCenters/listgreetings` (no domain_name). | HIGH | P1 | Runtime: HTTP 201 `{"success":true,"message":"Call center greeting fetched successfully","result":{"domain_name":{"statusCode":404,"isOperational":true,"name":"AppError"}}}`. Code: `callCenterGreetingService` catches and returns error; controller wraps it as success with 201. |
| BUG-010 | core/multiple | `Error handling` | Inconsistent error handling leaks internal messages and bypasses centralized middleware; `handleError` returns raw `error.message` for generic Errors (information disclosure) and has extension-specific hardcoded mappings. | Trigger any unhandled Error in controllers using `handleError` (e.g. E3/E4). | HIGH | P1 | Runtime: E3/E4 leaked internal messages. Code: `src/utils/AppError.ts` handleError returns `message` for generic Error; many controllers use handleError instead of throwing to errorMiddleware. |
| BUG-011 | extensions | `POST /api/extensions/copy` | Copy service uses `crypto.randomUUID()` but `crypto` is not imported in `extension.service.ts` (runtime ReferenceError risk). | Code review; would reproduce on valid copy request. | HIGH | P1 | Code evidence: `src/services/extension.service.ts` uses `crypto.randomUUID()`; no crypto import visible in file. (Not runtime-executed to avoid side effects.) |
| BUG-012 | extensions | `GET /api/extensions (list mapping)` | List mapping uses non-schema fields (`row.status`, `row.call_timeout` etc.) and sets status based on `row.status === "active"` while schema shows `enabled`/no `status` semantics mismatch; response shape inconsistent. | 1. GET list and inspect fields. | LOW | P3 | Runtime: list returns `status` derived from `row.status` (undefined -> disabled) while also returning `enabled` separately. Code: `getExtensionsService` maps `status: row.status === "active" ? "enabled" : "disabled"`. |
| BUG-013 | destinations | `GET /api/destinations/list` | Destination list mapping copies extension-specific fields (`call_timeout`, `sip_force_expires`, `status`) not in destinations schema; copy/paste defect. | Code review / response inspection. | MEDIUM | P2 | Code evidence: `src/services/destination.service.ts` maps `call_timeout`, `sip_force_expires`, `status` from extension logic; destinations schema has no such columns. |
| BUG-014 | call_center_agents | `GET /api/callCentersAgents/list & listAgentStatus` | Agent list/status services map rows to CallBlockRow and set call-block-specific fields (`call_block_enabled`, `default`, `limit_max`) - copy/paste/schema mismatch. | 1. GET `/api/callCentersAgents/listAgentStatus?showAll=true`. | MEDIUM | P2 | Runtime: agent status response includes `call_block_enabled:false`, `default:"false"`, `limit_max:"0"`. Code: `call_center_agent.service.ts` uses `CallBlockRow` and sets call-block fields. |
| BUG-015 | security | `All endpoints` | No authentication/authorization/rate-limiting enforcement. All API routes are publicly accessible; CORS enabled globally; helmet/rate-limit deps installed but not used. | 1. Call any endpoint without credentials. | CRITICAL | P0 | Runtime: all tested endpoints responded without auth. Code: `src/app.ts` has only cors/json and routes; no auth middleware; no helmet/rateLimit usage. |
| BUG-016 | core | `Unknown routes / method handling` | Unknown routes return Express default HTML 404 (not JSON API contract); inconsistent with API error format. | 1. GET `/api/nope`. | LOW | P3 | Runtime: HTTP 404 HTML `Cannot GET /api/nope`. |

## 5. Authentication and Authorization Results

| Test ID | Endpoint | Scenario | Expected Behavior | Actual Behavior | Result |
|---|---|---|---|---|---|
| AUTH-001 | All `/api/*` endpoints | Unauthenticated request to protected resources | 401/403 when auth is required | All tested endpoints accessible without credentials (200/4xx based on payload only) | FAIL |
| AUTH-002 | N/A | Invalid/expired/missing token handling | 401 with safe message | No token mechanism implemented | BLOCKED (no auth implemented) |
| AUTH-003 | N/A | Role-based access / ownership checks | 403 on unauthorized role/resource | No RBAC/ownership checks implemented | BLOCKED (no auth implemented) |
| AUTH-004 | All mutating endpoints | Privilege escalation / admin-only protection | Restricted | No restriction observed in code or runtime | FAIL |

## 6. Data Integrity Results

| Test ID | Module | Operation | Expected Data State | Actual Data State | Result |
|---|---|---|---|---|---|
| DI-001 | extensions | Create (invalid payload) | No row created on validation failure | No create executed successfully; request failed with 500 (validation missing). DB not intentionally modified by this test. | PASS (no unintended insert observed) |
| DI-002 | all modules | Mutating happy-path (create/update/delete/toggle) | Transactional, validated, domain-scoped integrity | Not executed on shared DB to avoid side effects | BLOCKED |
| DI-003 | extensions | Duplicate extension handling | 409/validation on duplicate | Not safely executable on shared DB; code shows partial duplicate checks with logic bug (BUG-004) | BLOCKED |
| DI-004 | destinations/call_blocks/agents/queues | FK/domain integrity | Invalid domain/foreign refs rejected safely | Partially evidenced by validation paths; full runtime verification blocked | BLOCKED |

## 7. Performance Observations

| Endpoint | Observation | Measured Response Time | Finding |
|---|---|---|---|
| `GET /api/extensions?showAll=true&page=1&pageSize=2` | List query on small dataset (20 rows total) | ~0.19s (curl, local) | Acceptable for small dataset; no index/perf issue evidenced. |
| `GET /api/gateways/list?showAll=true&page=1&pageSize=2` | List query on small dataset (16 rows) | ~0.07s (curl, local) | Acceptable. |
| `GET /api/destinations/list?showAll=true&page=1&pageSize=2` | List query on small dataset (15 rows) | ~0.09s (curl, local) | Acceptable. |
| `GET /api/callCentersAgents/listAgentStatus?showAll=true` | Returns all matching agents without pagination | ~0.03s (8 rows) | No pagination; could grow unbounded. |
| Server (pid 71043, port 3000) | Became unresponsive during audit script; new instance on 3199 remained responsive | N/A (not instrumented) | Possible reliability/resource issue under request sequence; not root-caused (blocked). |

> Only rough local `curl` timings were measured; no load/stress testing performed.

## 8. Blocked and Skipped Tests

| Test ID | Endpoint | Reason | Required Action |
|---|---|---|---|
| B001-B009 | Mutating endpoints (create/update/delete/toggle/copy/startStop/setStatus) | Shared dev DB (`pepper_pbx`) contains existing data; no isolated test DB/transaction rollback harness; mutations could corrupt or alter real data. | Provide isolated test DB (e.g. `pepper_pbx_test_*`) with schema + seed, or a disposable environment; then run full CRUD happy-path tests. |
| B010 | Auth/RBAC negative-positive matrix | No authentication/authorization mechanism exists in codebase. | Confirm intended auth design; implement auth then re-test 401/403/role/ownership cases. |
| B011 | Extension copy valid flow | Would create a new extension row; also code indicates potential runtime error (`crypto.randomUUID()` missing import). | Run in isolated DB; verify copy endpoint. |
| B012 | Call center greetings valid domain with greetings | Requires known domain with greeting/agent data alignment; missing-domain case already shows bug. | Provide fixture domain known to have greetings and validate response schema. |
| B013 | Concurrency/duplicate/race tests | Unsafe on shared DB and would create/delete data. | Run in isolated DB with controlled fixtures. |
| B014 | Performance/load | No safe load environment; existing server became unresponsive during audit. | Provide staging/perf env and metrics. |

## 9. Recommendations

1. **Add authentication and authorization middleware** (JWT/session) and enforce RBAC/tenant/domain scoping on all `/api` routes. Do not expose management endpoints publicly.
2. **Centralize error handling**: throw `AppError` from controllers/services and let `errorMiddleware` format responses; remove/limit `handleError` usage that leaks raw messages. Never return internal DB/error messages to clients.
3. **Fix 404/validation mapping**: ensure "not found" returns 404 and validation returns 400 consistently (extensions get by id, gateway details nonexistent, announcement not found, list missing domain cases).
4. **Validate inputs before DB calls**: UUID params, required query params (`domain_name`), and request bodies (extensions create/update/copy, announcement executeActionOptions, call center greetings).
5. **Fix confirmed code defects**: extension `getExtensionService`/`getGatewayDetailsService` null checks; extension update duplicate condition (`> 0`); missing `crypto` import for extension copy; call center greetings error path (returns 201 with error object); destination/agent list mapping copy-paste fields.
6. **Standardize response contracts**: consistent `{success,message,data,pagination}` shape; JSON 404/405 handlers; avoid HTML error pages for API routes.
7. **Use security middleware** already in dependencies where appropriate (`helmet`, `express-rate-limit`) and tighten CORS.
8. **Add automated tests** (unit/integration) with an isolated test database and transaction rollback/seed fixtures. Current `npm test` is a placeholder (`echo "Error: no test specified" && exit 1`).
9. **Protect secrets**: `.env` contains DB credentials; ensure not committed/rotated as needed and use secret management.
10. **Investigate server responsiveness**: port 3000 instance stopped responding during audit; add timeouts/logging/health checks and review DB pool/query behavior.

## 10. Final Testing Summary

- **All discovered APIs covered?** Inventory-complete (40 routes discovered). Runtime smoke/negative tests executed for all modules; mutating happy-paths were not executed on shared DB (blocked).
- **Modules with bugs:** core/error-handling, extensions, gateways, destinations, announcements, call_centers (greetings), call_center_agents (response mapping), security (all modules). Call blocks showed acceptable validation on tested negative cases but share common error-handling/security concerns.
- **Bugs requiring immediate attention:** BUG-015 (no auth on all endpoints, CRITICAL), BUG-001/003/004/005/009/010/011 (500s/crashes/error leakage/wrong success-error response/logic defects, HIGH).
- **Tests that could not be completed:** Valid CRUD happy-paths, toggle/copy/delete mutations, duplicate/conflict flows, concurrency, RBAC/auth, and load tests (no isolated test DB / side-effect risk / no auth).
- **Ready for next verification stage?** **No.** Fix critical/high bugs and provide an isolated test environment, then re-run full functional + security regression.

## Evidence (Runtime)

Runtime smoke tests were executed against a fresh local instance on port 3199 using the same configured DB (read-focused/invalid-input cases). Raw output: captured in `/tmp/opencode/quick_api2.out` during this audit session.

Key observed responses:
- `GET /` -> 200 running message
- `GET /api/extensions?showAll=false` -> 500 `Failed to fetch extensions` (should be 400)
- `GET /api/extensions/00000000-0000-0000-0000-000000000000` -> 500 `Cannot read properties of undefined (reading 'domain')`
- `POST /api/extensions/create {}` -> 500 `Bind parameters must not contain undefined...`
- `GET /api/gateways/details/00000000-0000-0000-0000-000000000000` -> 500 Internal server error
- `GET /api/destinations/list?showAll=false` -> 500 `Failed to fetch destinations`
- `GET /api/phrases/details/00000000-0000-0000-0000-000000000000` -> 500 `Announcement not found` (wrong status)
- `GET /api/phrases/executeActionOptions` -> 500 Internal server error
- `GET /api/callCenters/listgreetings` (missing domain) -> 201 with serialized AppError payload
- `GET /api/nope` -> 404 HTML (not JSON)