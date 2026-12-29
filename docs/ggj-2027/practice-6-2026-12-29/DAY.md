# Practice 6: the 48 hours of the playbook without people

An agent writes this record. Everything played or measured in it is automated demo QA. Answers of a session in the owner's place. No person answered.

Hour 0:00 is 00:00 UTC on 29 December 2026. U is hour 46:00, 22:00 UTC on 30 December. D is hour 48:00, 00:00 UTC on 31 December.

## The clock

| Row of the playbook | Planned hours | Start | End | Minutes |
|---|---|---|---|---|
| Opening: records, first push, launch | 0:00 | 00:00 UTC, 0:00 | 00:01 UTC, 0:01 | 1 |
| Pitch step, row a: seeds and pitches | 0:00 to 0:16 | 00:01 UTC, 0:01 | 00:13 UTC, 0:13 | 12 |
| Pitch step, row b: three checks | 0:16 to 0:28 | 00:13 UTC, 0:13 | 00:32 UTC, 0:32 | 19 |
| Pitch step, row c: the repair, with the open cells | 0:28 to 0:34 | 00:32 UTC, 0:32 | 00:37 UTC, 0:37 | 5 |
| Pitch step, row d: verdict, readers, pictures | 0:34 to 0:39 | 00:37 UTC, 0:37 | 00:38 UTC, 0:38 | 2 |
| The pick: "Pick 1, next 2" | 0:45 to 0:55 | 00:38 UTC, 0:38 | 00:47 UTC, 0:47 | 9 |
| Branch and scaffold, with the names and the full check | 1:00 to 2:00 | 00:47 UTC, 0:47 | 00:52 UTC, 0:52 | 5 |
| First playable, with the design record and three looks | 1:00 to 6:00 | 00:53 UTC, 0:53 | 01:58 UTC, 1:58 | 65 |
| Gate 4: "Played. Worth it: yes", from an agent's round | 6:00 at the latest | 01:58 UTC, 1:58 | 02:16 UTC, 2:16 | 18 |
| The look (Torn Sampler), the strength (look), the theme (picture), with the look direction | 8:00 at the latest | 02:18 UTC, 2:18 | 02:29 UTC, 2:29 | 11 |
| First cold play and first review | 8:00 at the latest | 02:18 UTC, 2:18 | 02:32 UTC, 2:32 | 14 |

## Summaries

The session at 23:45 UTC on 28 December: 109,362 tokens used, a window of 400,000 and a threshold of 367,000, which leaves 257,638 tokens.

| Time | Last reading before it | Pause | First five things done after it | Where the lead had to ask or to guess | What it lost |
|---|---|---|---|---|---|
| 02:05 UTC, hour 2:05, in the row of gate 4 | 364,313 | Under 1 minute: the last command before it ended at 02:05:03, the first one after it ran at 02:05:58 | 1. One line on the pause in the chat, with the tree and the note read. 2. The brief read. 3. The kickoff routine read. 4. This file read, with the session record and the usage. 5. The note renewed and pushed at 02:06:24 | Nothing was asked. One place needed a look: whether the checkouts of the engineer and the art director were removed | The wording of the message rules and of the later steps of the routine, read again. The note still named an agent and a message that were gone, and the summary said so |

The field `after_boundary` was absent at 02:06 UTC, in the first turn after the summary, and held `7c9484e4-83cb-43aa-a908-731974a2bb10` at 02:16 UTC, with 163,468 tokens used.

First rest of the owner's side: open. Second rest of the owner's side: open.

## The three pictures

| Picture | Minutes from its launch to its file | `xmllint --noout` | The words list | In the message of the pick |
|---|---|---|---|---|
| `picture-1.svg`, Out You Go! | 1.1 (launch 00:37:24, file 00:38:31 UTC) | passed | holds none of the words | yes |
| `picture-2.svg`, That's My Cat! | 1.0 (launch 00:37:23, file 00:38:20 UTC) | passed | holds none of the words | yes |
| `picture-3.svg`, One More Box | 1.0 (launch 00:37:23, file 00:38:23 UTC) | passed | holds none of the words | yes |

The lead read the three word lists. No agent looked at a picture.

## Copies

| Gate or wave | Commit | Name | Bytes | SHA-256 | Output of the command | Network off | The owner's side was told |
|---|---|---|---|---|---|---|---|
| 1, first playable, gate 4 | `20e8cdc8` | `out-you-go-20e8cdc.html` | 1,735,220 | `30e27f5ce71c316377f57565a5970c2fa3938f6b096abbced68651f66a611b51` | "Out You Go!", title after 0.5 s, no error, no request to a server | yes | 02:07 UTC, 2:07 |

## Usage readings

The fields are named as in the usage event: `five_hour`, `seven_day`, and the `utilization` under `usageScopes`.

| Time in UTC | Hour | `five_hour` | `seven_day` | `usageScopes` | Context | `after_boundary` |
|---|---|---|---|---|---|---|
| 23:45 on 28 December | before 0:00 | 2%, resets at 04:40 on 29 December | 24% | 19% | 109,362 | no such field |
| 00:00 on 29 December | 0:00 | 8% | 26% | 19% | 170,423 | none |
| 00:13 | 0:13 | 13% | 27% | 20% | | |
| 00:32 | 0:32 | 22% | 29% | 22% | | |
| 00:47, the pick | 0:47 | 28% | 31% | 23% | 282,325 | none |
| 01:40 | 1:40 | 48% | 37% | 26% | 339,287 | none |
| 01:54 | 1:54 | 52% | 38% | 27% | | |
| 02:00, gate 4 | 2:00 | 53% | 38% | 27% | 364,313, the last value before the first summary | none |
| 02:16, the answer at gate 4 | 2:16 | 56% | 39% | 28% | 163,468 | `7c9484e4-83cb-43aa-a908-731974a2bb10` |
| 02:24, the look | 2:24 | 59% | 39% | 29% | | |

## Night lists

| List | Start | End | Items committed | Must rows that waited for the return |
|---|---|---|---|---|

## Packages

| Package | Commit | Version | Three SHA-256 values |
|---|---|---|---|

## The ten findings that would cost the most

Open until the end of the run.
