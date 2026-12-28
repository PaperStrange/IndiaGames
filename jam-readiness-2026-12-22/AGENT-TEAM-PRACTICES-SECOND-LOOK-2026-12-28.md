# The second look at the reading of 28 December 2026

Four readers, each with one group of the eight sources, fetched every page again on 28 December 2026, read all of it and checked the 65 findings of the first report (`AGENT-TEAM-PRACTICES-2026-12-28.txt`) against the pages. They were asked to find what does not hold.

Result: every source was read in full. All 65 quoted passages stand on their pages word for word. 57 findings state what their page says, 8 state it in part, and none is untrue. Evidence class: sources read in full by agents.

## What each page limits

| Source | Its limits |
|---|---|
| "How we built our multi-agent research system" | June 2025. One product, for research across the web and connected services. It says of coding: "most coding tasks involve fewer truly parallelizable tasks than research". Its figures come from "our data" and from an internal evaluation without a stated size. The advice on outside memory, fresh subagents and light references stands in an appendix of "additional miscellaneous tips". |
| "Effective context engineering for AI agents" | September 2025. The decline of recall is "a performance gradient rather than a hard cliff"; the page names no threshold. |
| Documentation of agent teams | An experimental feature that is off by default. One lead starts the teammates. The page gives no number for separate standing chats and sets no rule on when a teammate is closed. |
| Documentation of subagents | Helpers inside one session. |
| "Why Do Multi-Agent LLM Systems Fail?" | 1,642 runs of seven agent systems, annotated mostly by a language model. Each percentage is a share of all failure marks, and the 14 shares add up to about 100%. The failure rates of 41% to 86.7% are shown for six systems, each on its own benchmark, so they cannot be compared. The standard form of message is proposed and was not tested. |
| "Don't Build Multi-Agents" | June 2025. An argument from the author's experience, without measurements. It calls a lead with parallel helpers fragile as well, unless each action knows the decisions of the others. |
| "MetaGPT" | 2023, in its version of November 2024. Two of its results rest on two and on seven tasks. |
| "Building effective agents" | December 2024. Routing by difficulty works where the kinds can be told apart. |

## The rules, with what the sources support

1. One lead chat, three standing sessions with separate files, and a fourth only while a separate product has a package. The number is the team's own choice. From the sources: the guide for agent teams says "Start with 3-5 teammates for most workflows" and "Break the work so each teammate owns a different set of files"; in a second source one central model breaks a task down, delegates the parts and joins the results.
2. Everything else is a run session with its end written into its brief, archived by the lead on the day its report is processed. That the lead closes it is the team's own choice. From the sources: "unaware of termination conditions" makes up 12.4% of all failure marks; a task often ends at its completion, and a stopping condition such as a maximum number of rounds is common.
3. A brief holds six parts: why, the files it owns, the exit test, the form of the report, the level, and when it ends. From the sources: "Each subagent needs an objective, an output format, guidance on the tools and sources to use, and clear task boundaries"; a new teammate loads the project's instruction file, its servers and skills and the lead's prompt, and the lead's conversation does not carry over. The files, the test, the level and the end are the team's own additions.
4. No state lives in a chat alone: a note on a branch after each finished step, every commit pushed at once. From the source: an agent "regularly writes notes persisted to memory outside of the context window" and reads them back later. A note after every step is the team's own frequency.
5. A standing session is replaced by a fresh one from its note before its context passes 400,000 tokens. The figure and the replacement of the whole chat are the team's own choice. From the sources: "as the number of tokens in the context window increases, the model's ability to accurately recall information from that context decreases"; "When context limits approach, agents can spawn fresh subagents with clean contexts while maintaining continuity through careful handoffs."
6. Orders and merges go through the lead; two standing sessions write to each other only to settle a border between their files. This is the team's own choice. From the sources: one author holds that agents working in collaboration give fragile systems, because decisions are dispersed and context is not shared enough; in one framework each role hands over documents in a set format; the failure study proposes a standard form of message and warns that the form alone is often insufficient.
7. Who did the work does not check it. That another session does the checking is the team's own choice. From the source: task verification makes up 23.5% of all failure marks (6.2% ending too early, 8.2% no or incomplete checking, 9.1% incorrect checking), and many verifiers check only the surface.
8. A report to the lead is ten lines with the rest in a file. Ten lines is the team's own figure. From the sources: a subagent "returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)"; for results such as code and reports, "Subagents call tools to store their work in external systems, then pass lightweight references back to the coordinator"; "In our data, agents typically use about 4× more tokens than chat interactions, and multi-agent systems use about 15× more tokens than chats."
9. The lead cleans after every run and at each weekly reset, and the board lists what stays. The team's own rule, without a source.
10. The level follows the work. Which work counts as judgement is the team's own choice. From the sources: easy or common questions go to smaller models and hard or unusual ones to more capable models, where the kinds can be told apart; one research system ran a stronger model as lead with lighter models as helpers.
11. One study of a new primary source at each weekly reset, at most five cards, each new method tried once on a practice day before it enters a routine. The team's own rule.

One lead in one chat for a jam day, the team's rule since 27 December, has a source as well: the author of "Don't Build Multi-Agents" calls a single agent that works in one line, with continuous context, the simplest way to keep his two principles, and warns that its context can overflow on very large tasks.
