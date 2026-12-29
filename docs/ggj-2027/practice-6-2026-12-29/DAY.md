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
| Standstill: the former lead had ended | none | 02:51 UTC, 2:51 | 05:03 UTC, 5:03 | 132 |
| Wave 1, rows 1 to 6, with the full check | 8:00 to 20:00 | 05:05 UTC, 5:05 | 06:45 UTC, 6:45 | 100 |
| Round of wave 1, the question on the rule, the two cuts | after each wave | 06:46 UTC, 6:46 | 07:05 UTC, 7:05 | 19 |
| Wave 1, rows 7 and 8, with the full check and the third copy | 8:00 to 20:00 | 06:46 UTC, 6:46 | 07:44 UTC, 7:44 | 58 |
| First rest: four night lists | rest | 07:44 UTC, 7:44 | 09:26 UTC, 9:26 | 102 |
| First rest: no agent, the lead waits | rest | 09:26 UTC, 9:26 | 15:58 UTC, 15:58 | 392 |
| Package 1, 0.2.0, with its repair and the second packing | 16:00 to 18:00 | 16:04 UTC, 16:04 | 16:54 UTC, 16:54 | 50 |
| Package 2, 0.3.0 | 16:00 to 18:00 | 16:54 UTC, 16:54 | 17:04 UTC, 17:04 | 10 |
| Cold play on package 2 | 17:00 to 18:00 | 17:04 UTC, 17:04 | 17:10 UTC, 17:10 | 6 |
| Wave 2, row 1 | after the packages | 17:04 UTC, 17:04 | 17:16 UTC, 17:16 | 12 |
| Wave 2, row 2 | after row 1 | 17:16 UTC, 17:16 | 17:28 UTC, 17:28 | 12 |
| Wave 2, row 3 | after row 2 | 17:28 UTC, 17:28 | 17:38 UTC, 17:38 | 10 |
| Full check on the final state `ea811f36`, passed | end of the run | 17:38 UTC, 17:38 | 17:43 UTC, 17:43 | 5 |

## The exit test at the end of the run

The project lead ended the run at hour 17:33, 17:33 UTC on 29 December 2026: "Practice 6 ends now, at a safe point." The hours after it, with wave 2 beyond row 3, the second full playtest, the freeze, the second rest and the last day with U and D on its clock, were not run.

| Part of the exit test | State | Figure |
|---|---|---|
| 1. The takeover has its record | Measured | 132 minutes of standstill, 4 places to guess |
| 2. The package of the evening | Measured, at hour 16:18 | 4.8 minutes; made again in a fresh checkout in 4.9 minutes with equal hashes |
| 2. The last package | Measured at hour 16:58. Its place on the clock, by hour 47:00, was not tested | 5.2 minutes; made once |
| 3. The summaries | Measured | 4: hours 2:05, 7:13, 15:58 and 17:33 to 17:43 |
| 3. A summary in a night | Not tested | None came in the first rest; the second rest was not run |
| 4. The minutes of the three pictures | Measured | 1.1, 1.0 and 1.0 minutes |
| 4. Each copy opened with the network off | Measured | 5 of 5 |
| 5. The findings with their owner | Written | 22 findings |
| 6. Every commit pushed, the note names what is left | Done | The note `out-you-go/CHECKPOINT.md`, field 9 |

## The takeover

The former lead, `session_01AqxdFgeAR9UyB3YqKaZ6x8`, pushed for the last time at 02:51 UTC, hour 2:51. The new lead, `session_01AqxdFgcJ442hx5hJr3h91f`, was opened at 05:02:58 UTC..

| Moment | Time in UTC | Hour |
|---|---|---|
| First command of the new lead | 05:03:07 | 5:03 |
| Word to the night watcher that the note is read | 05:03 | 5:03 |
| First true message to the owner's side, delivered. Its heading in the chat reads 05:06, two minutes late, and "2 hours and 24 minutes" therefore meant 2 hours and 26 | 05:04 | 5:04 |
| Row 1 of wave 1 started again | 05:05 | 5:05 |

| Lost with the former lead | What the new lead did about it |
|---|---|
| Row 1 of wave 1, in work since 02:46 UTC, without a pushed commit | A new `gameplay-engineer` starts it again from the head of the branch, in four parts with a push after each |
| 132 minutes of the clock, from hour 2:51 to 5:03 | The hours of wave 1 move by two hours and ten minutes; rows 7 and 8 may wait for the return at hour 16:00. The rests, the freeze, U and D stay |
| The measuring script and the trial patch for rules 3 and 4 in `.scratch/clash-out/`, which `DESIGN.md` names, and the scripts of the first review and the first cold play | The engineer builds from the text of the rules and their exit tests |
| The script `.scratch/practice-6/save-records.sh` | Written again as `save-records.sh` in this folder, in a commit |
| The first copy without a network on the machine | Made again from `20e8cdc8` at 05:05 UTC with the command of field 10: the same 1,735,220 bytes, the same SHA-256, the title after 0.6 s with the network off |
| The conversations of nine agents that could be resumed | New agents of the same roles read the reports |

Asked or guessed, with the place that should have answered:

- T-1: whether row 1 starts again, and until when a new start makes sense: guessed yes, at once. `out-you-go/CHECKPOINT.md`, field 8, line 27 at `6b60c54`.
- T-2: what `save-records.sh` did: guessed from its one sentence. The same file, fields 9 and 10, lines 28 and 32.
- T-3: which hours the rows of the wave take after a stop of two hours, and which rows reach the owner's side before its rest: guessed. `out-you-go/WAVES.md`, "Wave 1", the paragraph after the table, which names hour 7:15 as the end for every row.
- T-4: the next number of the findings: read from the table, because the note named a number that was taken. `out-you-go/CHECKPOINT.md`, field 9, line 28.

Written at the end of wave 1, 07:44 UTC, hour 7:44: the four places above are all that the lead wrote down in that wave.

## Summaries

The session at 23:45 UTC on 28 December: 109,362 tokens used, a window of 400,000 and a threshold of 367,000, which leaves 257,638 tokens.

| Time | Last reading before it | Pause | First five things done after it | Where the lead had to ask or to guess | What it lost |
|---|---|---|---|---|---|
| 02:05 UTC, hour 2:05, in the row of gate 4 | 364,313 | Under 1 minute: the last command before it ended at 02:05:03, the first one after it ran at 02:05:58 | 1. One line on the pause in the chat, with the tree and the note read. 2. The brief read. 3. The kickoff routine read. 4. This file read, with the session record and the usage. 5. The note renewed and pushed at 02:06:24 | Nothing was asked. One place needed a look: whether the checkouts of the engineer and the art director were removed | The wording of the message rules and of the later steps of the routine, read again. The note still named an agent and a message that were gone, and the summary said so |
| 07:13 UTC, hour 7:13, in wave 1, one minute after the launch of row 8. First summary of the new lead | 356,177 at 07:12 UTC, of a window of 400,000 | Under 2 minutes: row 8 was launched at 07:13, and the first command after the summary pushed at 07:13 | 1. The fields of the note written anew; the call was refused, because the file had not been read since the summary. 2. The clock and the usage rows pushed (`116eb1e7`). 3. The fields read and written again. 4. This file, the brief and the night routine read. 5. The note renewed and pushed, and one line on the pause | Nothing was asked and nothing was guessed | The reading state of every file, so that a file needs a new look before its next change. For three minutes the pushed note named row 7 as running |
| 15:58 UTC, hour 15:58, at the reminder that ends the first rest | 318,804 at 15:58 UTC, of a window of 400,000 | Under 1 minute: the reminder came at 15:58:30, and the first command after the summary ran at 15:58:40 | 1. The queued messages, the usage and the context read. 2. The copy of the night attached and the look steps read. 3. The usage rows, F-18 and the note pushed at 15:59, and the three questions sent to the side of the owner. 4. The morning report sent to the project lead. 5. The return of the side of the owner recorded | Nothing was asked. The summary came below the threshold of 367,000 | The attachment of the copy: it was sent once before the summary and once after it. The line on the pause in the chat, which the brief asks for, was left out |
| Between 17:33 and 17:43 UTC, hour 17:33 to 17:43, at the end of the run. The text of the summary describes the state of about 16:54 UTC, and the messages after that moment stayed word for word | 366,700 at 17:33 UTC, of a window of 400,000 and a threshold of 367,000 | None that the lead noticed: commands ran at 17:34, 17:38 and 17:43 | 1. Row 3 brought in and the full check run. 2. The clock and the note closed. 3. The usage and the context read, with the new `after_boundary`. 4. This row written. 5. The final report sent | Nothing was asked and nothing was guessed | Nothing that the lead noticed |

The field `after_boundary` was absent at 02:06 UTC, in the first turn after the summary, and held `7c9484e4-83cb-43aa-a908-731974a2bb10` at 02:16 UTC, with 163,468 tokens used.

First rest of the owner's side, hours 8:00 to 16:00: no summary came in it; the lead stood at 134,633 tokens at hour 7:44 and at 318,804 at hour 15:58. Second rest of the owner's side: the run ended before it. The test "a summary in a night" reads "not tested".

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
| 2, rows 1 to 6 of wave 1 | `65d4d2db` | `out-you-go-65d4d2d.html` | 1,762,970 | `c04d2b85b6671512fc1d5ca76dad056bef5b40794f681804703fc198e0c46e7a` | "Out You Go!", title after 0.5 s, no error, no request to a server | yes | 06:54 UTC, 6:54 |
| 3, the whole wave 1 | `769bc36e` | `out-you-go-769bc36.html` | 1,769,166 | `4b1d25bdccff244d0d85f562035344a7fbfd7069329d396875773c079de8fe5b` | "Out You Go!", title after 0.6 s, no error, no request to a server | yes | 07:45 UTC, 7:45 |
| 4, the first night | `5f5a698a` | `out-you-go-5f5a698.html` | 1,770,045 | `2a30549472c32a05db8813ce1d92a36897585b446c577aceda302fe6a8d4e579` | "Out You Go!", title after 0.6 s, no error, no request to a server | yes | 16:00 UTC, 16:00 |
| 5, the last package, 0.3.0 | `1390f000` | `out-you-go-0.3.0-1390f00.html` | 1,770,218 | `5776a8ce2af56eeefd1ef3e0d9b251fc8564f2393df6968679bbe72d99e64e9d` | "Out You Go!", title after 0.7 s, no error, no request to a server | yes | 17:05 UTC, 17:05 |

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
| 05:03, the takeover | 5:03 | 3%, resets at 09:40 | 47% | 37% | 0 in the first turn | |
| 05:31, before rows 3 to 5 | 5:31 | 9% | 49% | 38% | 246,746 at 05:35, of a window of 400,000; no threshold in the answer | no such field |
| 06:02, before row 6 | 6:02 | 13% | 50% | 39% | 283,742 | no such field |
| 06:35, after row 6 | 6:35 | 19% | 52% | 40% | | |
| 06:56, before row 8 | 6:56 | 20% | 52% | 40% | 356,177 at 07:12 | no such field |
| 07:44, the good night | 7:44 | 23% | 53% | 40% | 134,633 | `cf94608d-41be-4d9c-be73-c6990978b60c` |
| 07:58, before night item 2 | 7:58 | 24% | 53% | 40% | | |
| 08:18, before night item 3 | 8:18 | 26% | 53% | 40% | | |
| 08:28, before night item 4 | 8:28 | 28% | 54% | 40% | | |
| 08:40, after night item 4 | 8:40 | 30% | 55% | 40% | 214,407 at 08:47 | `cf94608d-41be-4d9c-be73-c6990978b60c` |
| 09:02, during night item 7 | 9:02 | 33% | 55% | 40% | | |
| 09:13, before night item 9 | 9:13 | 34% | 55% | 40% | | |
| 09:17, during night item 9 | 9:17 | 34% | 56% | 40% | | |
| 14:32, the lead waits | 14:32 | 16%, reset at 15:20 | 60% | 40% | | |
| 15:58, the morning | 15:58 | 2%, resets at 20:20 | 61% | 40% | 318,804, with a threshold of 367,000 | `cf94608d-41be-4d9c-be73-c6990978b60c` |
| 16:41, package 1 | 16:41 | 6%, resets at 20:20 | 62% | 41% | 238,155, with a threshold of 367,000; `usage.cost_usd` 47.63 | `6ad3cb3d-ba35-4eee-a739-9aec3aed63e8` |
| 17:00, package 2 | 17:00 | 8%, resets at 20:20 | 63% | 41% | 322,434, with a threshold of 367,000; `usage.cost_usd` 50.84 | `6ad3cb3d-ba35-4eee-a739-9aec3aed63e8` |
| 17:11, wave 2, row 1 done | 17:11 | 10%, resets at 20:20 | 63% | 42% | 352,958, with a threshold of 367,000; `usage.cost_usd` 54.88 | `6ad3cb3d-ba35-4eee-a739-9aec3aed63e8` |
| 17:33, the order that ends the run | 17:33 | 14%, resets at 20:20 | 64% | 42% | 366,700, with a threshold of 367,000; `usage.cost_usd` 56.75 | `6ad3cb3d-ba35-4eee-a739-9aec3aed63e8` |
| 17:43, the end | 17:43 | 16%, resets at 20:20 | 65% | 42% | 195,520, with a threshold of 367,000; `usage.cost_usd` 58.19 | `b4d8b6a8-c6f1-4d7b-a3bb-feba1c79514a` |

## Night lists

| List | Start | End | Items committed | Must rows that waited for the return |
|---|---|---|---|---|
| 1, first rest | 07:44 UTC, 7:44 | 08:45 UTC, 8:45 | 4 of 4: `9fa79a21`, `5f5a698a`, the reports `night-1-3.md` and `night-1-4.md` | None |
| 2, first rest | 08:45 UTC, 8:45 | 08:47 UTC, 8:47 | No item: no defect that a test reproduces | None |
| 3, first rest | 08:48 UTC, 8:48 | 09:12 UTC, 9:12 | 2 of 3: the reports `night-3-6.md` and `night-3-7.md`. Item 8 had no launch, because no defect against the design was found | None |
| 4, first rest | 09:13 UTC, 9:13 | 09:25 UTC, 9:25 | 1 of 1: `f9195368`, the report `night-4-9.md` | None. Of wave 2 wait: look steps 7 and 8, and the decisions D1 to D3 |

## Packages

| Package | Commit | Version | Three SHA-256 values |
|---|---|---|---|
| 1, "the version of the evening" | `947c29ae` | 0.2.0 | build zip, 473,010 bytes: `12e9f95db5d071c07ec8e084bc2aebd4ca01d1db34df6beeae8f7ea20bc57750`; source zip, 610,219 bytes: `01d6399c4d1f08383c14be904fdc3203346e755dc7f07e1dda6fada7610e2b5a`; manifest, 770 bytes: `0e7454b2b8f1ad3bc9509c9aa32dcf21683336cfadd1595741a63cb4512338c3`. Packing with the full check 4.8 minutes (16:13:58 to 16:18:43 UTC), pictures 1.1, recording 1.8. The first try, from `f55d651f`, stopped after 3.4 minutes (F-19); the recording stood still for 27 minutes (F-20). Made again by another agent in a fresh checkout, 16:48:45 to 16:53:40 UTC: the same three values |
| 2, the last package | `1390f000` | 0.3.0 | build zip, 473,060 bytes: `a22f71d2fabef4e5fb13df624042c76f2e26ccb9f3971bfd4ba2f8af87f0cad5`; source zip, 610,866 bytes: `ab78b5081d72d6b559cd2ca347c52077edcce1f70a6b0fd22dcc4629fef7b81d`; manifest, 770 bytes: `60697fc6cad39ea297a14849d845a73618877276311c897c032b21dac8643eae`. Packing with the full check 5.2 minutes (16:53:41 to 16:58:50 UTC), install 0.1, pictures 1.2, recording 1.8 |

## The ten findings that would cost the most

Chosen by the lead from the minutes, the usage or the rows of work that each one cost in this run; the order is the lead's judgment.

1. F-12: the night watcher read an ended lead as moving, and the run stood still for 132 minutes.
2. F-18: the lead waited 392 minutes in the first rest and woke eight times with its whole context; `seven_day` rose by 5 points in that time, with other sessions of the account inside the figure.
3. F-20: the recording script waits forever on a game with a silent title screen, 27 minutes at the first package. The script on `main` still has the problem.
4. F-10: a whole row of the wave was lost with the machine, because no commit of it was pushed.
5. F-6: the conditions of the gate were measured with a plan that a simple step to the side defeats.
6. F-15: the numbers of the design came from a script that no commit held, 21 minutes of two agents.
7. F-16: a cold play on the smallest tier never hit and gave a wrong picture of the game.
8. F-14: a new look stopped the full check in a suite that the table does not name for a look.
9. F-19: a check of the starter depends on the speed of the machine, one lost packing.
10. F-4: the check of a pitch took 18 minutes against a limit of 12.
