# The Official datekincaid.com Referral Program

Status: draft spec. Nothing here is live.

## The idea

Anyone can nominate a friend to date Kincaid. If Kincaid and that friend are still together six months later, the person who nominated them gets $500. The offer is real and legally binding.

The program is meant to fix two things:

1. **People who are interested but never apply.** Applying to a stranger's dating site means risking rejection under your own name. When a friend nominates you, the friend took that risk, and you can say "my friend did this" if it goes nowhere.
2. **Few people click the buttons.** Most visitors never click "Date?" or the referral button. A $500 offer gives them a reason to.

The bounty only pays when it works, so it also pushes nominators to be realistic. A friend who knows your type and wants $500 will think about who you'd actually be attracted to. A friend doing a favor sends whoever is single.

## Measurement

Analytics numbers stay out of this public repo. The baseline lives in PostHog and in the working doc.

Applications go to Tally, not PostHog. Part of this feature: open both Tally forms with Tally's JavaScript popup API instead of `data-tally-open` attributes. Its submit callback lets us capture `application_submitted` and `nomination_submitted` in PostHog, and it can pass the `ref` code into the form as a hidden field.

### What success looks like

- Nominations per month (new, so anything above zero)
- Refer button click rate (`bounty_button_clicked`)
- Shares per visitor (`referral_shared`, which fires only once a share or copy succeeds)
- Applications per visitor, from Tally. Compare before and after launch: this is the guardrail for whether the $500 button puts off women who'd otherwise apply.

The real outcome, whether a nominee replied and whether a date happened, lives in Kincaid's DMs. Keep a private tally of nominations contacted, replies, and dates.

## How it works

### Entry points

The referral button now reads "Set up a friend" and alternates with "Get $500", since both don't fit on the 9rem button. "$500" is set in the same sans-serif as the rest of the label, with no shine, glow or wiggle, so it doesn't compete with "Date?". Tapping it opens `/bounty` instead of sharing right away. Sharing moves to a button in the modal.

`/bounty` shows the profile with a bounty modal open on top. The link is shareable, and closing the modal lands on the profile. This is one new route file plus a catch-all rewrite in `vercel.json`, which deep links need. Link previews stay the site's default for now. The modal contains:

- The heading "The official DATEKINCAID.COM referral program", with the domain in Leap and "DATE" in the Date button's gradient
- The pitch: "If you refer a friend and we date for six months, I'll pay you $500. This is a real, legally binding offer. Official Rules apply."
- **Nominate a friend**: opens a Tally form, like the Date button does
- **Or just copy and share the link**: shares the profile, for a friend who'd rather send it than fill out the form
- The Official Rules, in full, below the fold. Long-form copy goes in `src/copy/bounty-rules.mdx`, like the other copy.

### The nomination form

A new Tally form, separate from the application. Fields:

- About you: your name, and a way to reach you (phone, email, or Instagram).
- About your friend: their name, and their Instagram or phone number.
- Anything Kincaid should know. Optional.

Above the button: "By submitting, you confirm you and your friend are both 18+, and you agree to the Official Rules." The nominator agrees to the rules; they can't agree on their friend's behalf. No checkbox. Kincaid asks for payment details only if a payout is due.

### Contacting the nominee

The nominator is responsible for the nominee's consent. Most of the time the nominee will know, since the nominator had to hand over their contact info. Kincaid can message a nominee cold.

Before messaging anyone, Kincaid checks whether he knows and trusts the nominator, and what PostHog shows about them (each nomination carries their ref code). If a nomination looks like a prank or a stranger collecting handles, he skips it. The rules already let him stay silent.

The first message always names the nominator. A message that says who sent it reads as a friend's setup. One that doesn't reads as a stranger who found your Instagram. For that reason the form has no anonymous option.

The opener:

> Hey [name]! [Nominator] suggested I reach out to you :)

Send the site link only if they ask how this happened. Don't mention the bounty in the first message, or it becomes about money.

Channel: Instagram DM if there's a handle, text if there's only a number. One message. No reply means no follow-up.

### What the nominator is told

The confirmation screen says thanks. That's it.

## Decisions

### Who counts as a referrer

Anyone who submits a nomination, plus whoever sent an applicant the site. There's no new form field. The referral has to happen during the program: the nomination, or the applicant's Date-form submission.

The person Kincaid ends up with decides who introduced them, for every claim. That keeps credit with whoever actually made the introduction, and it stops "sniping": someone who sees Kincaid talking to a woman and nominates her that night gets nothing unless she credits them. If she can't say, the earliest nomination wins. A stranger, such as a professional matchmaker, only gets paid if she credits them.

We didn't use ref-link tracking for payout: ref codes live in `localStorage`, so they break when someone switches browsers, for example from Instagram's in-app browser to Safari. PostHog is supporting evidence, not a requirement.

### Open: the $500 on the main button

Reviewers worried that a woman deciding whether to apply sees a glowing "$500" next to "Date?" and reads it as transactional. Undecided. It ships as is, and applications per visitor before and after launch decide whether to tone it down or reframe it ("Set me up / $500 if it works").

### Still to fill in

- [ ] Set up Cloudflare email forwarding for hi@datekincaid.com
- [ ] Launch date, which fills `[start date]`, `[end date]`, and the signature `[date]` in the rules
- [ ] Close the Tally nomination form on the end date

## Precedents

Several people have offered public dating bounties. I found no documented payout from any of them.

| Who                           | Offer                                                                                                                     | What happened                                                                                                                                                                                                                                                                                                                                                                                                                        |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ren Lu You, DateRen.com, 2015 | $10,000 if he dates someone you introduce for 6+ months                                                                   | The closest precedent. He chose 6 months so a nominator and nominee couldn't split the money for a fake relationship. ~2,000 submissions in 3 weeks, ~24 dates, a couple of second dates. ~1 in 50 messages hostile. ([ABC](https://abcnews.com/Lifestyle/find-man-girlfriend-hell-pay-10k/story?id=32206489), [Poets&Quants](https://poetsandquants.com/2015/07/30/harvard-mba-offers-10000-love-bounty-gets-thousands-of-offers/)) |
| Bella Dai, Singapore, 2025    | $2,000 for a committed relationship lasting 6+ months                                                                     | 5 referrals, 2 serious. She argued people don't ghost a friend's friend. ([ANN](https://asianews.network/singapore-woman-offers-2000-bounty-to-find-life-partner/))                                                                                                                                                                                                                                                                  |
| Eve Tilley-Coulson, LA, 2023  | $5,000 for an introduction to her future husband                                                                          | 556k views, 20–25 introductions, no dates reported. ([Fox](https://foxnews.com/media/lawyer-goes-viral-offering-5000-referral-fee-find-husband.amp))                                                                                                                                                                                                                                                                                 |
| Aella, 2025                   | $100,000 if she marries a man you recommend. First recommender wins; excludes men she'd already "meaningfully considered" | No payout after a year. Press coverage mocked it. ([Substack](https://aella.substack.com/p/ill-pay-you-100k-to-get-me-married))                                                                                                                                                                                                                                                                                                      |
| "tolicodes" on HN, 2021       | $100,000 for a life partner, vesting over 4 years                                                                         | Commenters pointed out he'd profit from breaking up mid-vesting. ([HN](https://news.ycombinator.com/item?id=29547588))                                                                                                                                                                                                                                                                                                               |

What this tells us:

- Expect a burst of attention and few dates. Ren You's yield was about 1 date per 80 submissions.
- The money gets attention. Smaller, six-month offers read as practical. Big marriage bounties read as stunts.
- Most of these people screened nominees through an opt-in step. Aella's nominees fill out her survey and name the referrer. Tawkify's paid scouts send the person a link to sign up themselves ([Tawkify](https://scouting.tawkify.com/)). This program contacts nominees cold, which is a deliberate difference. Naming the nominator in the first message is what makes that work.

### How others define success

Keeper, a matchmaker, charges men a bounty of roughly $50,000 on marriage ([Keeper](https://www.keeper.ai/posts/the-keeper-master-plan)). A client published part of his contract ([Chris James](https://acceptable.substack.com/p/solving-the-dating-problem-2)). It counts any one of these as success: legal marriage, a romantic relationship of 18+ months, living together for 12+ continuous months (separations under 90 days don't reset it), having a child together, or presenting themselves as married. Payment is due in 14 days. It says nothing about verification, so Keeper relies on clients reporting it themselves.

Hinge's "We Met" asks each person separately, a few days after they swap numbers, whether they met ([TechCrunch](https://techcrunch.com/2018/10/16/hinge-is-first-dating-app-to-actually-measure-real-world-success)). Asking both people separately is the best model for verifying success here.

## Legal

This is research from primary sources (statutes, cases, the Restatement), not advice from a New York lawyer. Overall: the offer is enforceable if the Official Rules are written plainly and seriously, even though the page around them is a joke. No regulatory regime applies, as long as no one pays anything and Kincaid messages each nominee by hand.

### It's a real contract, if it reads as serious

A public reward offer is a unilateral contract. Anyone who does what it asks accepts it. _Leonard v. PepsiCo_ (S.D.N.Y. 1999) draws exactly this line, quoting _Carlill v. Carbolic Smoke Ball_, and also holds that "an obvious joke" creates no contract. In _Graves v. Northern N.Y. Pub. Co._ (1940), a $1,000 offer printed in a newspaper's joke column was unenforceable.

_Kolodziej v. Mason_ (11th Cir. 2014) lists what makes an offer read as serious. The offeror says it's serious. The terms are specific. The amount isn't hyperbole. There's a way to contact the offeror. In _Barnes v. Treece_ (Wash. App. 1976), the offeror said he was serious and that the money was in escrow, and the court enforced it.

So the jokes stay on `/bounty`, and the Official Rules on the same page get a plain tone, Kincaid's full name, a date, and a contact email. $500 is specific and believable.

### The referral is the referrer's entire job

Write the rules so that submitting a valid referral completes the referrer's side. The six-month relationship is a condition on Kincaid's duty to pay, not something the referrer has to make happen. A contract with that referrer then exists from the moment they submit.

This matters because New York may still follow _Petterson v. Pattberg_ (1928), which lets an offeror revoke a unilateral offer any time before performance is complete. I found no New York high-court case adopting Restatement (Second) §45, which protects people who have started performing. Making the referral the whole performance means the question never comes up.

Kincaid can end or change the program by updating the page (_Shuey v. United States_, 1875: revocation through the same channel as the offer works). Changes apply only to referrals submitted afterward.

### The condition can't be in Kincaid's sole control

Every New York contract carries an implied duty of good faith (_Dalton v. ETS_, 1995). Under the prevention doctrine, a party can't avoid paying by blocking the condition (_Kooleraire v. Board of Education_, 1971). Kincaid has no duty to date anyone. He can't delay calling it a relationship, misstate the start date, or hide the relationship to avoid paying. The rules say this outright.

### Marriage brokerage: low risk, but unsettled

New York still treats marriage brokerage contracts as void. In _Duval v. Wellman_ (1891), a widow who paid a "matrimonial bureau" to find her a husband got her money back. _Crawford v. Russell_ (1872) is the closest case to this one: a woman privately promised a non-professional $2,000 for helping her marry, and the court refused to enforce it. So the rule has reached one-off deals between individuals, but every case turned on marriage. No New York case applies it to dating, and none since 1976 relies on it.

_State v. Leifer_ (1976) is easy to misread. A dating business charged more than GBL §394-c allowed and added a fee if a marriage resulted. It argued the dating-service law didn't cover marriage brokers. The court's "no distinction whatsoever between… 'dating' and… 'marriage'" brought marriage brokers under §394-c; it didn't make dating introductions void. It struck only the marriage-contingent fee.

In every case, voidness lets the payer refuse or recover. Nothing penalizes the payer, so the risk sits with whoever claims the $500.

What this means for the rules:

- **Nothing depends on engagement or marriage.**
- **The rules say it isn't a matchmaking or social referral service, nobody pays to take part, and the referrer isn't Kincaid's client.** That keeps the offer clearly outside §394-c, which covers "any service for a fee providing matching of members… for the purpose of dating or general social contact."
- **Professional matchmakers can claim.** A court would be most likely to void their claim, which only hurts them. Since the partner decides who introduced them, a matchmaker only gets paid if she credits them.
- **Keep the partner and sex out of it.** The partner is never paid, and the condition is a relationship, not sexual conduct. That keeps the offer nowhere near the promoting-prostitution statutes (Penal Law Art. 230).

### What doesn't apply

| Rule                                                             | Why not                                                                                                                                                                                    |
| :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lottery (Penal Law §225.00), promotion registration (GBL §369-e) | Nobody pays anything. The outcome isn't chance. §369-e covers only prizes over $5,000 offered to promote a product. Don't call it a contest or sweepstakes.                                |
| Statute of frauds (GOL §5-701)                                   | Everything can happen within a year. A typed name on the page counts as a signature anyway (State Technology Law §304).                                                                    |
| 1099 reporting                                                   | Applies only to payments made in a trade or business. Even a business wouldn't have to report it, since the 2026 threshold is $2,000. The recipient owes income tax on the $500 (IRC §74). |
| SHIELD Act (GBL §899-aa/bb)                                      | Name, phone, and Instagram handle aren't "private information" under it. Don't collect SSNs, account numbers, or passwords.                                                                |
| TCPA                                                             | Covers autodialers and robocalls. One text typed by hand isn't covered. Never automate messages to nominees.                                                                               |
| CAN-SPAM                                                         | Covers only commercial messages.                                                                                                                                                           |

Two real limits:

- **Harassment law.** One polite message is fine. The risk starts with repeated contact after a no, so the rules promise one message.
- **Right of publicity (Civil Rights Law §50).** Don't post a nominee's or partner's name or photo, for example a "bounty paid!" announcement, without their written consent.

### Disputes

The offeror sets the terms of a reward. In _Chambers v. Ogle_ (Ark. 1915), the terms didn't say who won, and the court split the reward among several claimants. So the rules need a tiebreaker: the partner says who introduced them, then the earliest nomination, then Kincaid's good-faith decision.

The rules dropped "if it's unclear whether we qualify, I'll resolve the doubt in your favor." With two rival claimants, each could invoke it, and it conflicted with the tiebreaker. The promise not to delay, hide, or end a relationship to avoid paying stays, alongside an explicit statement that nobody owes anyone a relationship.

A $500 claim goes to NYC small claims court, which takes claims up to $10,000. A clause choosing New York law and Kings County courts is presumptively valid (_Brooke Group v. JCH Syndicate_, 1996). Skip arbitration.

### Age

Referrers and nominees must be 18+. A minor can void a contract, but the adult can't.

## Official Rules

The rules live in `src/copy/bounty-rules.mdx`, which the site renders. That file is the only copy, so the spec can't drift from what visitors see.
